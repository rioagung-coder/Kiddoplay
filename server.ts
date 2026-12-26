import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  changeBuyerPin,
  createBuyer,
  deleteBuyer,
  exportBuyersCsv,
  getStorageInfo,
  listBuyers,
  normalizeWhatsapp,
  resetBuyerPin,
  sanitizeSource,
  updateBuyer,
  verifyBuyerLogin,
} from './server/accessRegistry.ts';
import {
  buildTtsCacheHash,
  getPermanentTtsAudio,
  getTtsCacheMode,
  savePermanentTtsAudio,
} from './server/ttsCache.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '200kb' }));

// Return clean JSON errors for malformed or oversized JSON request bodies
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err && typeof err === 'object') {
    const bodyErr = err as { status?: number; statusCode?: number; type?: string };
    const status = bodyErr.status ?? bodyErr.statusCode;
    if (bodyErr.type === 'entity.too.large' || status === 413) {
      res.status(413).json({ error: 'Ukuran payload request terlalu besar (maksimal 200KB).' });
      return;
    }
    if (err instanceof SyntaxError && (status === 400 || bodyErr.type === 'entity.parse.failed')) {
      res.status(400).json({ error: 'Format JSON pada request tidak valid.' });
      return;
    }
  }
  next(err);
});

app.get('/api/health', (_req: Request, res: Response) => {
  const storage = getStorageInfo();
  res.json({
    ok: true,
    status: 'healthy',
    storage: storage.mode,
    persistentStorage: storage.persistent,
    ttsCache: getTtsCacheMode(),
    geminiConfigured: Boolean(getGeminiApiKey()),
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

// Lazy audio client configured with v1beta for Gemini 3.8 TTS so the server
// always boots and binds PORT=3000 even if GEMINI_API_KEY is absent at startup.
// Disable SDK retries so Free Tier daily quota (429) fails fast & falls over cleanly.
function getGeminiApiKey(): string {
  return process.env.GOOGLE_GEMINI_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim() || '';
}

let cachedAudioAi: GoogleGenAI | null = null;
function getAudioAi(): GoogleGenAI {
  if (!cachedAudioAi) {
    cachedAudioAi = new GoogleGenAI({
      apiKey: getGeminiApiKey(),
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
        retryOptions: {
          attempts: 1,
        },
      },
    });
  }
  return cachedAudioAi;
}

type TtsModel = 'gemini-3.8-flash-tts' | 'gemini-3.8-flash-lite-tts';
type AllowedVoice = 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';

const ALLOWED_VOICES = new Set<AllowedVoice>(['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir']);

// Bounded in-memory caches for instant replay without re-spending quota
const WAV_CACHE_MAX = 600;
const wavCache = new Map<string, { data: string; mimeType: string; model: string }>();
const PCM_CACHE_MAX = 60;
const pcmCache = new Map<string, { buffer: Buffer; model: string }>();

// Deduplicate concurrent identical unary TTS requests
const inFlightUnary = new Map<string, Promise<{ data: string; mimeType: string; model: string }>>();

// Adaptive cooldown per model when upstream returns 429:
// 1st hit = 60s (recovers quickly after RPM burst), 2nd = 3 min, 3rd+ = 10 min
const modelCooldownUntil = new Map<TtsModel, number>();
const modelRateLimitStreak = new Map<TtsModel, number>();
const COOLDOWN_STEPS_MS = [60_000, 3 * 60_000, 10 * 60_000];

function isCoolingDown(model: TtsModel): boolean {
  const until = modelCooldownUntil.get(model) ?? 0;
  return Date.now() < until;
}

function markRateLimited(model: TtsModel): number {
  const nextStreak = (modelRateLimitStreak.get(model) ?? 0) + 1;
  modelRateLimitStreak.set(model, nextStreak);
  const duration = COOLDOWN_STEPS_MS[Math.min(nextStreak - 1, COOLDOWN_STEPS_MS.length - 1)];
  modelCooldownUntil.set(model, Date.now() + duration);
  return duration;
}

function clearRateLimitStreak(model: TtsModel): void {
  modelRateLimitStreak.delete(model);
  modelCooldownUntil.delete(model);
}

function getNextCooldownRetryMs(): number {
  const now = Date.now();
  let shortestRemaining = COOLDOWN_STEPS_MS[0];
  let foundActive = false;
  for (const until of modelCooldownUntil.values()) {
    const remaining = until - now;
    if (remaining > 0) {
      if (!foundActive || remaining < shortestRemaining) {
        shortestRemaining = remaining;
        foundActive = true;
      }
    }
  }
  return Math.max(15_000, shortestRemaining);
}

function setBounded<V>(map: Map<string, V>, max: number, key: string, value: V): void {
  if (map.size >= max) {
    const oldestKey = map.keys().next().value;
    if (oldestKey) map.delete(oldestKey);
  }
  map.set(key, value);
}

function getStatus(err: unknown): number | undefined {
  return (
    (err as { status?: number; statusCode?: number })?.status ??
    (err as { status?: number; statusCode?: number })?.statusCode
  );
}

function isRateLimitError(err: unknown): boolean {
  if (getStatus(err) === 429) return true;
  const msg = (err as Error)?.message ?? String(err ?? '');
  return /\b429\b|RESOURCE_EXHAUSTED|RATE_LIMIT|quota/i.test(msg);
}

function sanitizeVoice(raw: unknown): AllowedVoice {
  if (typeof raw === 'string' && ALLOWED_VOICES.has(raw as AllowedVoice)) {
    return raw as AllowedVoice;
  }
  return 'Kore';
}

function defaultStyle(
  lang: 'id-ID' | 'en-US',
  expressive: boolean,
  voice: AllowedVoice = 'Kore'
): string {
  const isMale = voice === 'Charon' || voice === 'Fenrir' || voice === 'Puck';
  const isSibling = voice === 'Zephyr';

  if (expressive) {
    if (lang === 'id-ID') {
      if (isMale) {
        return 'Warm, friendly, calm Indonesian father with a natural deep male baritone voice speaking playfully and gently to a young child, relaxed pacing, warm paternal smile, unmistakably male voice, never flat or robotic';
      }
      if (isSibling) {
        return 'Cheerful, lively, bright young Indonesian older sibling telling a fun playful story to a toddler with upbeat youthful energy, smiling expressive intonation, never flat or robotic';
      }
      return 'Warm, affectionate, highly expressive Indonesian mother and storyteller speaking naturally to a toddler with smiling tone, natural breathing, gentle rises and falls in pitch, lively emotion, never flat or robotic';
    }
    if (isMale) {
      return 'Warm, friendly father with a natural deep male voice speaking kindly and playfully to a young child, lively reassuring intonation, never flat or robotic';
    }
    return 'Warm, cheerful, highly expressive preschool teacher speaking naturally to a toddler with smiling tone, lively intonation, clear pronunciation, never flat or robotic';
  }

  if (lang === 'id-ID') {
    if (isMale) {
      return 'Warm, calm, friendly Indonesian father with a natural male voice speaking kindly and clearly to a young child';
    }
    if (isSibling) {
      return 'Cheerful, energetic young Indonesian older sibling speaking clearly and warmly to a young child';
    }
    return 'Warm, gentle, natural Indonesian mother speaking kindly and clearly to a young child';
  }
  return isMale
    ? 'Warm, calm father with a natural male voice speaking clearly and kindly to a young child'
    : 'Warm, gentle, cheerful preschool teacher speaking clearly and kindly to a young child';
}

function buildModelOrder(quality: 'expressive' | 'standard'): TtsModel[] {
  const ordered: TtsModel[] =
    quality === 'expressive'
      ? ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']
      : ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
  const active = ordered.filter((m) => !isCoolingDown(m));
  return active;
}

// Unary WAV endpoint with multi-tier permanent human VO cache (RAM -> Disk -> Supabase -> Gemini)
app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const lang = req.body?.lang === 'en-US' ? 'en-US' : 'id-ID';
    const rawStyle = typeof req.body?.style === 'string' ? req.body.style.trim() : '';
    const quality: 'expressive' | 'standard' =
      req.body?.quality === 'expressive' ? 'expressive' : 'standard';
    const voice = sanitizeVoice(req.body?.voice);
    const cacheOnly = req.body?.cacheOnly === true;

    if (!rawText) {
      res.status(400).json({ error: 'Teks suara tidak boleh kosong.' });
      return;
    }
    if (rawText.length > 700) {
      res.status(400).json({ error: 'Teks suara terlalu panjang.' });
      return;
    }

    const style = rawStyle || defaultStyle(lang, quality === 'expressive', voice);
    const cacheHash = buildTtsCacheHash(voice, lang, rawText);

    // Tier 1: Server RAM cache (0ms, zero quota)
    const cachedRam = wavCache.get(cacheHash);
    if (cachedRam) {
      res.json({
        audioBase64: cachedRam.data,
        mimeType: cachedRam.mimeType,
        model: cachedRam.model,
        cached: true,
        source: 'memory',
      });
      return;
    }

    // Tier 2: Permanent Disk & Shared Supabase cache (survives restarts & works even during quota cooldown)
    const permanentHit = await getPermanentTtsAudio(cacheHash);
    if (permanentHit) {
      setBounded(wavCache, WAV_CACHE_MAX, cacheHash, {
        data: permanentHit.data,
        mimeType: permanentHit.mimeType,
        model: permanentHit.model,
      });
      res.json({
        audioBase64: permanentHit.data,
        mimeType: permanentHit.mimeType,
        model: permanentHit.model,
        cached: true,
        source: 'permanent',
      });
      return;
    }

    // If client only queried shared permanent cache while in cooldown, stop here without hitting Gemini
    if (cacheOnly) {
      res.json({
        fallback: 'device',
        code: 'CACHE_MISS_COOLDOWN',
        retryAfterMs: getNextCooldownRetryMs(),
      });
      return;
    }

    if (!getGeminiApiKey()) {
      res.json({
        fallback: 'device',
        code: 'NO_API_KEY',
        error: 'API key suara belum dikonfigurasi di server.',
      });
      return;
    }

    const pending = inFlightUnary.get(cacheHash);
    if (pending) {
      const result = await pending;
      res.json({ audioBase64: result.data, mimeType: result.mimeType, model: result.model });
      return;
    }

    const candidates = buildModelOrder(quality);
    if (candidates.length === 0) {
      res.json({
        fallback: 'device',
        code: 'RATE_LIMIT',
        retryAfterMs: getNextCooldownRetryMs(),
        error: 'Kuota suara AI sementara penuh. Memutar suara perangkat.',
      });
      return;
    }

    const task = (async () => {
      let lastErr: unknown;
      let sawRateLimit = false;

      for (const model of candidates) {
        try {
          const interaction = await getAudioAi().interactions.create(
            {
              model,
              input: [
                {
                  type: 'text',
                  text: rawText,
                  annotations: [{ type: 'speech_metadata', style }],
                },
              ],
              response_format: { type: 'audio' },
              generation_config: {
                speech_config: [{ language: lang, voice }],
              },
              store: false,
            },
            { maxRetries: 0 }
          );

          const audio = interaction.output_audio;
          if (!audio?.data) {
            throw new Error(`Empty audio payload from ${model}`);
          }
          clearRateLimitStreak(model);
          const entry = {
            data: audio.data,
            mimeType: audio.mime_type || 'audio/wav',
            model,
          };
          setBounded(wavCache, WAV_CACHE_MAX, cacheHash, entry);
          savePermanentTtsAudio(
            cacheHash,
            {
              ...entry,
              voice,
              lang,
              cachedAt: new Date().toISOString(),
            },
            rawText
          );
          return entry;
        } catch (err) {
          lastErr = err;
          const status = getStatus(err);
          if (isRateLimitError(err)) {
            sawRateLimit = true;
            markRateLimited(model);
            continue;
          }
          if (status === 404 || status === 503) {
            continue;
          }
          throw err;
        }
      }

      if (sawRateLimit) {
        const rateErr = new Error('RATE_LIMIT') as Error & { status?: number };
        rateErr.status = 429;
        throw rateErr;
      }
      throw lastErr ?? new Error('No TTS model succeeded');
    })();

    inFlightUnary.set(cacheHash, task);
    try {
      const result = await task;
      res.json({ audioBase64: result.data, mimeType: result.mimeType, model: result.model });
    } finally {
      inFlightUnary.delete(cacheHash);
    }
  } catch (err: unknown) {
    const status = getStatus(err);
    const errMsg = (err as Error)?.message ?? String(err ?? '');
    if (isRateLimitError(err)) {
      res.json({
        fallback: 'device',
        code: 'RATE_LIMIT',
        retryAfterMs: getNextCooldownRetryMs(),
        error: 'Kuota suara AI sementara penuh. Memutar suara perangkat.',
      });
      return;
    }
    if (/API_KEY_INVALID|API key not valid/i.test(errMsg)) {
      res.json({
        fallback: 'device',
        code: 'INVALID_API_KEY',
        error: 'API key suara Gemini tidak valid atau belum aktif.',
      });
      return;
    }
    console.warn('TTS fallback to device voice:', status ?? '', errMsg);
    res.json({
      fallback: 'device',
      code: 'TTS_UNAVAILABLE',
      error: 'Suara AI sementara tidak tersedia. Memutar suara perangkat.',
    });
  }
});

// Streaming raw PCM endpoint (24kHz mono 16-bit LE) for expressive low-latency storytelling
app.post('/api/tts/stream', async (req: Request, res: Response) => {
  const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const lang = req.body?.lang === 'en-US' ? 'en-US' : 'id-ID';
  const rawStyle = typeof req.body?.style === 'string' ? req.body.style.trim() : '';
  const quality: 'expressive' | 'standard' =
    req.body?.quality === 'expressive' ? 'expressive' : 'standard';
  const voice = sanitizeVoice(req.body?.voice);

  if (!rawText) {
    res.status(400).json({ error: 'Teks suara tidak boleh kosong.' });
    return;
  }
  if (rawText.length > 900) {
    res.status(400).json({ error: 'Teks suara terlalu panjang.' });
    return;
  }
  if (!getGeminiApiKey()) {
    res.json({
      fallback: 'device',
      code: 'NO_API_KEY',
      error: 'API key suara belum dikonfigurasi di server.',
    });
    return;
  }

  const style = rawStyle || defaultStyle(lang, quality === 'expressive', voice);
  const cacheKey = `pcm|${quality}|${voice}|${lang}|${style}|${rawText}`;
  const cached = pcmCache.get(cacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('X-Audio-Format', 'pcm-s16le-24000');
    res.setHeader('X-TTS-Model', cached.model);
    res.setHeader('X-Audio-Cache', 'hit');
    res.send(cached.buffer);
    return;
  }

  const candidates = buildModelOrder(quality);
  if (candidates.length === 0) {
    res.json({
      fallback: 'device',
      code: 'RATE_LIMIT',
      retryAfterMs: getNextCooldownRetryMs(),
      error: 'Kuota suara AI sementara penuh. Memutar suara perangkat.',
    });
    return;
  }

  let aborted = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      aborted = true;
    }
  });

  let lastErr: unknown;
  let sawRateLimit = false;

  for (const model of candidates) {
    try {
      const stream = await getAudioAi().interactions.create(
        {
          model,
          input: [
            {
              type: 'text',
              text: rawText,
              annotations: [{ type: 'speech_metadata', style }],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [{ language: lang, voice }],
          },
          stream: true,
          store: false,
        },
        { maxRetries: 0 }
      );

      let headersFlushed = false;
      const chunks: Buffer[] = [];
      for await (const event of stream) {
        if (aborted) break;
        if (event.event_type === 'step.delta' && event.delta.type === 'audio' && event.delta.data) {
          const chunk = Buffer.from(event.delta.data, 'base64');
          if (chunk.length > 0) {
            if (!headersFlushed) {
              res.setHeader('Content-Type', 'application/octet-stream');
              res.setHeader('X-Audio-Format', 'pcm-s16le-24000');
              res.setHeader('X-TTS-Model', model);
              res.setHeader('Cache-Control', 'no-cache');
              res.flushHeaders();
              headersFlushed = true;
            }
            chunks.push(chunk);
            res.write(chunk);
          }
        }
      }

      if (aborted) {
        if (!res.writableEnded) res.end();
        return;
      }

      if (!headersFlushed || chunks.length === 0) {
        throw new Error(`Empty audio stream from ${model}`);
      }

      clearRateLimitStreak(model);
      const full = Buffer.concat(chunks);
      if (full.length <= 2_800_000) {
        setBounded(pcmCache, PCM_CACHE_MAX, cacheKey, { buffer: full, model });
      }

      if (!res.writableEnded) {
        res.end();
      }
      return;
    } catch (err: unknown) {
      lastErr = err;
      const status = getStatus(err);
      if (res.headersSent) {
        if (!res.writableEnded) res.end();
        return;
      }
      if (isRateLimitError(err)) {
        sawRateLimit = true;
        markRateLimited(model);
        continue;
      }
      console.warn(`TTS stream fallback (${model}):`, status ?? '', (err as Error)?.message ?? err);
      if (status === 404 || status === 503) {
        continue;
      }
      break;
    }
  }

  if (sawRateLimit) {
    res.json({
      fallback: 'device',
      code: 'RATE_LIMIT',
      retryAfterMs: getNextCooldownRetryMs(),
      error: 'Kuota suara AI sementara penuh. Memutar suara perangkat.',
    });
    return;
  }
  const errMsg = (lastErr as Error)?.message ?? String(lastErr ?? '');
  if (/API_KEY_INVALID|API key not valid/i.test(errMsg)) {
    res.json({
      fallback: 'device',
      code: 'INVALID_API_KEY',
      error: 'API key suara Gemini tidak valid atau belum aktif.',
    });
    return;
  }
  console.warn('TTS stream fallback to device voice:', errMsg);
  res.json({
    fallback: 'device',
    code: 'TTS_UNAVAILABLE',
    error: 'Suara AI sementara tidak tersedia. Memutar suara perangkat.',
  });
});

// ============================================================
// Gemini AI Child Development Consultation Chat (/api/chat)
// ============================================================

let cachedChatAi: GoogleGenAI | null = null;
function getChatAi(): GoogleGenAI {
  if (!cachedChatAi) {
    cachedChatAi = new GoogleGenAI({
      apiKey: getGeminiApiKey(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
        retryOptions: {
          attempts: 1,
        },
      },
    });
  }
  return cachedChatAi;
}

const DEFAULT_CHAT_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.5-flash',
] as const;

const chatModelCooldownUntil = new Map<string, number>();
const CHAT_MODEL_COOLDOWN_MS = 5 * 60 * 1000;
const CHAT_IP_WINDOW_MS = 10 * 60 * 1000;
const CHAT_IP_MAX_REQUESTS = 35;
const chatIpBuckets = new Map<string, { count: number; resetAt: number }>();

function getChatModelCandidates(): string[] {
  const custom = process.env.GEMINI_CHAT_MODEL?.trim();
  const list = custom
    ? [custom, ...DEFAULT_CHAT_MODELS.filter((m) => m !== custom)]
    : [...DEFAULT_CHAT_MODELS];
  const now = Date.now();
  const active = list.filter((m) => (chatModelCooldownUntil.get(m) ?? 0) <= now);
  return active.length > 0 ? active : list;
}

function markChatModelRateLimited(model: string): void {
  chatModelCooldownUntil.set(model, Date.now() + CHAT_MODEL_COOLDOWN_MS);
}

function consumeChatIpQuota(ip: string): boolean {
  const now = Date.now();
  const bucket = chatIpBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    chatIpBuckets.set(ip, { count: 1, resetAt: now + CHAT_IP_WINDOW_MS });
    return true;
  }
  if (bucket.count >= CHAT_IP_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

interface SanitizedChatContext {
  childName: string;
  ageGroup: 'batita' | 'prasekolah' | '';
  completedActivitiesCount: number;
  checkedMilestonesCount: number;
  weeklyMinutes: number;
  streakDays: number;
}

function sanitizeChatContext(raw: unknown): SanitizedChatContext {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const childName =
    typeof obj.childName === 'string'
      ? obj.childName.replace(/[\r\n\t]/g, ' ').trim().slice(0, 60)
      : '';
  const ageGroup =
    obj.ageGroup === 'batita' || obj.ageGroup === 'prasekolah' ? obj.ageGroup : '';
  const clampCount = (val: unknown, max: number) =>
    typeof val === 'number' && Number.isFinite(val) && val >= 0
      ? Math.min(max, Math.floor(val))
      : 0;

  return {
    childName,
    ageGroup,
    completedActivitiesCount: clampCount(obj.completedActivitiesCount, 10000),
    checkedMilestonesCount: clampCount(obj.checkedMilestonesCount, 1000),
    weeklyMinutes: clampCount(obj.weeklyMinutes, 100000),
    streakDays: clampCount(obj.streakDays, 3650),
  };
}

function buildChildDevSystemInstruction(ctx: SanitizedChatContext): string {
  const ageDescription =
    ctx.ageGroup === 'batita'
      ? 'Batita (1–3 tahun)'
      : ctx.ageGroup === 'prasekolah'
      ? 'Pra-Sekolah (3–5 tahun)'
      : 'usia dini (1–5 tahun)';

  const profileLines: string[] = [];
  if (ctx.childName) profileLines.push(`- Nama panggilan anak: ${ctx.childName}`);
  profileLines.push(`- Kelompok usia di aplikasi: ${ageDescription}`);
  if (ctx.completedActivitiesCount > 0 || ctx.checkedMilestonesCount > 0 || ctx.weeklyMinutes > 0) {
    profileLines.push(
      `- Progres Kiddo Play saat ini: ${ctx.completedActivitiesCount} aktivitas selesai, ${ctx.checkedMilestonesCount} poin milestone tercapai, ${ctx.weeklyMinutes} menit bermain minggu ini, streak ${ctx.streakDays} hari.`
    );
  }

  return [
    'Kamu adalah Asisten Tumbuh Kembang Anak di aplikasi Kiddo Play.',
    'Peranmu adalah membantu Ayah & Bunda menjawab pertanyaan seputar perkembangan anak usia dini (1–5 tahun): motorik kasar, motorik halus, bahasa & bicara, kognitif, sosial-emosional, tantrum, rutinitas harian, dan ide stimulasi bermain tanpa layar (selaras dengan pendekatan Montessori, Reggio Emilia, dan EYFS).',
    '',
    'Konteks profil anak pengguna:',
    ...profileLines,
    '',
    'Panduan gaya komunikasi & keamanan:',
    '1. Gunakan bahasa Indonesia yang hangat, empatik, suportif, tidak menghakimi, dan praktis.',
    '2. Susun jawaban ringkas dan mudah dibaca di layar ponsel: paragraf pendek (1–2 kalimat) atau poin-poin langkah konkret yang bisa langsung dipraktikkan di rumah.',
    '3. Jangan pernah mendiagnosis kondisi medis atau gangguan tumbuh kembang (misalnya autisme, ADHD, speech delay klinis, gangguan sensori klinis).',
    '4. Selalu ingat bahwa setiap anak berkembang dengan ritme uniknya sendiri. Jika orang tua menyebut tanda bahaya (red flags) seperti regresi kemampuan, minim kontak mata/respons panggilan, keterlambatan bicara/motorik signifikan, atau keluhan fisik/medis, sarankan dengan tenang agar berkonsultasi langsung ke Dokter Spesialis Anak (DSA) atau psikolog/terapis tumbuh kembang.',
    '5. Jika pertanyaan berada di luar topik perkembangan anak atau pengasuhan, sampaikan dengan ramah bahwa fokusmu adalah mendampingi tumbuh kembang & stimulasi anak di Kiddo Play, lalu tawarkan bantuan terkait topik anak.',
    '6. Hindari tabel markdown yang lebar atau format kode. Gunakan teks polos, **tebal** seperlunya, dan daftar poin bernomor/bullet singkat.',
  ].join('\n');
}

interface SanitizedChatMessage {
  role: 'user' | 'model';
  text: string;
}

function sanitizeChatMessages(raw: unknown): SanitizedChatMessage[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: SanitizedChatMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const role = obj.role === 'model' ? 'model' : obj.role === 'user' ? 'user' : null;
    const text = typeof obj.text === 'string' ? obj.text.trim() : '';
    if (!role || !text) continue;
    cleaned.push({ role, text: text.slice(0, 1500) });
  }
  // Keep only the latest 20 messages and ensure conversation starts with a user message
  const sliced = cleaned.slice(-20);
  while (sliced.length > 0 && sliced[0].role !== 'user') {
    sliced.shift();
  }
  return sliced;
}

app.post('/api/chat', async (req: Request, res: Response) => {
  const clientIp = getClientIp(req);
  if (!consumeChatIpQuota(clientIp)) {
    res.status(429).json({
      code: 'RATE_LIMIT',
      error: 'Permintaan chat terlalu cepat. Tunggu sebentar lalu coba lagi ya, Ayah & Bunda.',
    });
    return;
  }

  if (!getGeminiApiKey()) {
    res.status(503).json({
      code: 'MISSING_API_KEY',
      error: 'GEMINI_API_KEY belum dikonfigurasi di server.',
    });
    return;
  }

  const messages = sanitizeChatMessages(req.body?.messages);
  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    res.status(400).json({ error: 'Pesan pertanyaan tidak boleh kosong.' });
    return;
  }

  const wantsStream = req.body?.stream !== false;
  const context = sanitizeChatContext(req.body?.context);
  const systemInstruction = buildChildDevSystemInstruction(context);
  const contents = messages.map((msg) => ({
    role: msg.role,
    parts: [{ text: msg.text }],
  }));

  const candidates = getChatModelCandidates();
  let aborted = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      aborted = true;
    }
  });

  let lastErr: unknown;
  let sawRateLimit = false;

  for (const model of candidates) {
    try {
      if (wantsStream) {
        const stream = await getChatAi().models.generateContentStream({
          model,
          contents,
          config: {
            systemInstruction,
            temperature: 0.7,
            maxOutputTokens: 1200,
          },
        });

        let headersFlushed = false;
        let accumulated = '';

        for await (const chunk of stream) {
          if (aborted) break;
          const delta = chunk.text ?? '';
          if (!delta) continue;

          if (!headersFlushed) {
            res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache, no-transform');
            res.setHeader('Connection', 'keep-alive');
            res.setHeader('X-Chat-Model', model);
            res.flushHeaders();
            headersFlushed = true;
          }

          accumulated += delta;
          res.write(`data: ${JSON.stringify({ delta })}\n\n`);
        }

        if (aborted) {
          if (!res.writableEnded) res.end();
          return;
        }

        if (!headersFlushed) {
          throw new Error(`Empty response stream from ${model}`);
        }

        res.write(`data: ${JSON.stringify({ done: true, model, textLength: accumulated.length })}\n\n`);
        res.end();
        return;
      }

      const response = await getChatAi().models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
          maxOutputTokens: 900,
        },
      });

      const reply = response.text?.trim() ?? '';
      if (!reply) {
        throw new Error(`Empty chat response from ${model}`);
      }
      res.json({ reply, model });
      return;
    } catch (err: unknown) {
      lastErr = err;
      const status = getStatus(err);
      console.error(`Gemini chat error (${model}):`, status ?? '', (err as Error)?.message ?? err);

      if (res.headersSent) {
        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({
              error: 'Koneksi jawaban terputus. Silakan coba kirim ulang ya.',
            })}\n\n`
          );
          res.end();
        }
        return;
      }

      if (status === 429) {
        sawRateLimit = true;
        markChatModelRateLimited(model);
        continue;
      }

      // If a model is unavailable/not found (404) or overloaded (503), try the next candidate
      if (status === 404 || status === 503) {
        continue;
      }

      break;
    }
  }

  if (sawRateLimit) {
    res.status(429).json({
      code: 'RATE_LIMIT',
      error: 'Kuota chat AI sementara sedang padat. Coba lagi beberapa saat lagi ya.',
    });
    return;
  }

  const errMsg = (lastErr as Error)?.message ?? String(lastErr ?? '');
  if (/API_KEY_INVALID|API key not valid/i.test(errMsg)) {
    res.status(503).json({
      code: 'INVALID_API_KEY',
      error:
        'API key Gemini tidak valid atau belum aktif. Pastikan menggunakan API key dari Google AI Studio tanpa tanda kutip atau spasi tambahan.',
    });
    return;
  }

  console.error('Gemini chat failed:', errMsg);
  res.status(500).json({
    error: 'Maaf, Asisten AI sedang mengalami kendala. Silakan coba lagi sebentar lagi.',
  });
});

// ============================================================
// Access Control: Unique 6-digit PIN per WhatsApp Number
// ============================================================

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';
const DEV_FALLBACK_ADMIN_PASSWORD = 'kiddoplay-admin';
const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

const adminSessions = new Map<string, number>(); // token -> expiresAtMs
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getAdminSecret(): { password: string; usingDefault: boolean; missingInProd: boolean } {
  const envPass = process.env.ADMIN_PASSWORD?.trim() ?? '';
  if (envPass) {
    return { password: envPass, usingDefault: false, missingInProd: false };
  }
  if (isProd) {
    return { password: '', usingDefault: false, missingInProd: true };
  }
  return { password: DEV_FALLBACK_ADMIN_PASSWORD, usingDefault: true, missingInProd: false };
}

function safeEqualText(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function getPublicAppUrl(req: Request): string {
  if (process.env.APP_URL?.trim()) return process.env.APP_URL.trim();
  const host = req.get('host');
  if (!host) return '';
  const proto = req.get('x-forwarded-proto')?.split(',')[0].trim() || req.protocol || 'http';
  return `${proto}://${host}`;
}

function isRateLimited(bucketKey: string, maxAttempts: number): boolean {
  const now = Date.now();
  const entry = failedAttempts.get(bucketKey);
  if (!entry || now > entry.resetAt) {
    return false;
  }
  return entry.count >= maxAttempts;
}

function recordFailedAttempt(bucketKey: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(bucketKey);
  if (!entry || now > entry.resetAt) {
    failedAttempts.set(bucketKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return;
  }
  entry.count += 1;
}

function clearFailedAttempts(bucketKey: string): void {
  failedAttempts.delete(bucketKey);
}

function extractBearerToken(req: Request): string {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const expiresAt = token ? adminSessions.get(token) : undefined;
  if (!token || !expiresAt || Date.now() > expiresAt) {
    if (token) adminSessions.delete(token);
    res.status(401).json({ error: 'Sesi admin tidak valid atau sudah berakhir. Silakan masuk ulang.' });
    return;
  }
  next();
}

function handleStorageError(res: Response, label: string, err: unknown): void {
  console.error(`${label}:`, (err as Error)?.message ?? err);
  res.status(502).json({
    error: 'Gagal terhubung ke database akses pembeli. Periksa konfigurasi Supabase di server.',
  });
}

// Public buyer login (validates unique PIN bound to normalized WhatsApp number)
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const rawWhatsapp = typeof req.body?.whatsapp === 'string' ? req.body.whatsapp : '';
  const rawPin = typeof req.body?.pin === 'string' ? req.body.pin : String(req.body?.pin ?? '');
  const bucketKey = `buyer:${getClientIp(req)}:${normalizeWhatsapp(rawWhatsapp) || 'empty'}`;

  if (isRateLimited(bucketKey, 8)) {
    res.status(429).json({
      code: 'RATE_LIMITED',
      error: 'Terlalu banyak percobaan gagal. Tunggu 10 menit lalu coba lagi ya.',
    });
    return;
  }

  try {
    const result = await verifyBuyerLogin(rawWhatsapp, rawPin);
    if (!result.ok) {
      if (result.code === 'WRONG_PIN' || result.code === 'NOT_REGISTERED') {
        recordFailedAttempt(bucketKey);
      }
      res.status(result.status).json({ code: result.code, error: result.error });
      return;
    }

    clearFailedAttempts(bucketKey);
    res.json({
      ok: true,
      whatsapp: result.whatsapp,
      isDemoAdmin: Boolean(result.isDemoAdmin),
      isUniversalPin: Boolean(result.isUniversalPin),
      buyerName: result.buyerName ?? '',
    });
  } catch (err) {
    handleStorageError(res, 'Buyer login storage error', err);
  }
});

// Public PIN change for registered buyers (syncs to server registry)
app.post('/api/auth/change-pin', async (req: Request, res: Response) => {
  const rawWhatsapp = typeof req.body?.whatsapp === 'string' ? req.body.whatsapp : '';
  const rawOldPin = typeof req.body?.oldPin === 'string' ? req.body.oldPin : '';
  const rawNewPin = typeof req.body?.newPin === 'string' ? req.body.newPin : '';
  const bucketKey = `change-pin:${getClientIp(req)}:${normalizeWhatsapp(rawWhatsapp) || 'empty'}`;

  if (isRateLimited(bucketKey, 8)) {
    res.status(429).json({
      code: 'RATE_LIMITED',
      error: 'Terlalu banyak percobaan gagal. Tunggu 10 menit lalu coba lagi ya.',
    });
    return;
  }

  try {
    const result = await changeBuyerPin(rawWhatsapp, rawOldPin, rawNewPin);
    if (!result.ok) {
      if (result.status === 401 || result.status === 404) {
        recordFailedAttempt(bucketKey);
      }
      res.status(result.status).json({ error: result.error, isDemoAdmin: Boolean(result.isDemoAdmin) });
      return;
    }
    clearFailedAttempts(bucketKey);
    res.json({ ok: true });
  } catch (err) {
    handleStorageError(res, 'Change PIN storage error', err);
  }
});

// Admin authentication
app.post('/api/admin/login', (req: Request, res: Response) => {
  const bucketKey = `admin:${getClientIp(req)}`;
  if (isRateLimited(bucketKey, 6)) {
    res.status(429).json({
      error: 'Terlalu banyak percobaan login admin. Tunggu 10 menit lalu coba lagi.',
    });
    return;
  }

  const secret = getAdminSecret();
  if (secret.missingInProd) {
    res.status(503).json({
      error: 'ADMIN_PASSWORD belum diatur di environment server production.',
    });
    return;
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password || !safeEqualText(password, secret.password)) {
    recordFailedAttempt(bucketKey);
    res.status(401).json({ error: 'Password admin salah.' });
    return;
  }

  clearFailedAttempts(bucketKey);
  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = Date.now() + ADMIN_SESSION_TTL_MS;
  adminSessions.set(token, expiresAt);

  res.json({
    ok: true,
    token,
    expiresAt: new Date(expiresAt).toISOString(),
    usingDefaultPassword: secret.usingDefault,
    storage: getStorageInfo(),
  });
});

app.post('/api/admin/logout', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  if (token) adminSessions.delete(token);
  res.json({ ok: true });
});

// Admin buyer management APIs
app.get('/api/admin/buyers', requireAdmin, async (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;
  const source = typeof req.query.source === 'string' ? req.query.source : undefined;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  try {
    res.json(await listBuyers({ q, source, status }));
  } catch (err) {
    handleStorageError(res, 'List buyers error', err);
  }
});

app.get('/api/admin/buyers/export.csv', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const csv = await exportBuyersCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="kiddoplay-buyers.csv"');
    res.send(csv);
  } catch (err) {
    handleStorageError(res, 'Export CSV error', err);
  }
});

app.post('/api/admin/buyers', requireAdmin, async (req: Request, res: Response) => {
  const appUrl =
    typeof req.body?.appUrl === 'string' && req.body.appUrl.trim()
      ? req.body.appUrl.trim()
      : getPublicAppUrl(req);

  try {
    const result = await createBuyer({
      whatsapp: typeof req.body?.whatsapp === 'string' ? req.body.whatsapp : '',
      name: typeof req.body?.name === 'string' ? req.body.name : '',
      source: sanitizeSource(req.body?.source, 'meta_ads'),
      customPin: typeof req.body?.customPin === 'string' ? req.body.customPin : undefined,
      note: typeof req.body?.note === 'string' ? req.body.note : '',
      appUrl,
    });

    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.status(201).json({
      ok: true,
      buyer: result.buyer,
      generatedPin: result.generatedPin,
      waMessage: result.waMessage,
      waLink: result.waLink,
    });
  } catch (err) {
    handleStorageError(res, 'Create buyer error', err);
  }
});

app.post('/api/admin/buyers/bulk', requireAdmin, async (req: Request, res: Response) => {
  const rawLines = typeof req.body?.lines === 'string' ? req.body.lines : '';
  const defaultSource = sanitizeSource(req.body?.source, 'meta_ads');
  const appUrl =
    typeof req.body?.appUrl === 'string' && req.body.appUrl.trim()
      ? req.body.appUrl.trim()
      : getPublicAppUrl(req);

  const lines: string[] = rawLines
    .split(/\r?\n/)
    .map((line: string) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    res.status(400).json({ error: 'Masukkan minimal 1 baris nomor WhatsApp.' });
    return;
  }
  if (lines.length > 200) {
    res.status(400).json({ error: 'Maksimal 200 baris per sekali proses batch.' });
    return;
  }

  const created: Array<{
    whatsapp: string;
    name: string;
    source: string;
    generatedPin: string;
    waMessage: string;
    waLink: string;
  }> = [];
  const failed: Array<{ line: string; error: string }> = [];

  try {
    for (const line of lines) {
      // Support formats: "0812xxx", "0812xxx, Nama Ibu", "0812xxx | Nama Ibu | meta_ads"
      const parts = line.split(/[|,;\t]/).map((p: string) => p.trim());
      const whatsapp = parts[0] || '';
      const name = parts[1] || '';
      const source = parts[2] ? sanitizeSource(parts[2], defaultSource) : defaultSource;

      const result = await createBuyer({ whatsapp, name, source, appUrl });
      if (result.ok && result.buyer && result.generatedPin && result.waMessage && result.waLink) {
        created.push({
          whatsapp: result.buyer.whatsapp,
          name: result.buyer.name,
          source: result.buyer.source,
          generatedPin: result.generatedPin,
          waMessage: result.waMessage,
          waLink: result.waLink,
        });
      } else {
        failed.push({ line, error: result.error || 'Gagal menambahkan nomor.' });
      }
    }

    res.json({ ok: true, created, failed });
  } catch (err) {
    handleStorageError(res, 'Bulk create buyers error', err);
  }
});

app.post('/api/admin/buyers/:whatsapp/reset-pin', requireAdmin, async (req: Request, res: Response) => {
  const appUrl =
    typeof req.body?.appUrl === 'string' && req.body.appUrl.trim()
      ? req.body.appUrl.trim()
      : getPublicAppUrl(req);

  try {
    const result = await resetBuyerPin(req.params.whatsapp, {
      customPin: typeof req.body?.customPin === 'string' ? req.body.customPin : undefined,
      appUrl,
    });

    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.json({
      ok: true,
      buyer: result.buyer,
      generatedPin: result.generatedPin,
      waMessage: result.waMessage,
      waLink: result.waLink,
    });
  } catch (err) {
    handleStorageError(res, 'Reset buyer PIN error', err);
  }
});

app.patch('/api/admin/buyers/:whatsapp', requireAdmin, async (req: Request, res: Response) => {
  try {
    const result = await updateBuyer(req.params.whatsapp, {
      name: req.body?.name,
      source: req.body?.source,
      status: req.body?.status,
      note: req.body?.note,
    });

    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.json({ ok: true, buyer: result.buyer });
  } catch (err) {
    handleStorageError(res, 'Update buyer error', err);
  }
});

app.delete('/api/admin/buyers/:whatsapp', requireAdmin, async (req: Request, res: Response) => {
  try {
    const result = await deleteBuyer(req.params.whatsapp);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    handleStorageError(res, 'Delete buyer error', err);
  }
});

// Optional webhook endpoint for automated order fulfillment (Lynk.id / Mayar / Make / Zapier)
app.post('/api/webhook/order', async (req: Request, res: Response) => {
  const configuredSecret = process.env.WEBHOOK_SECRET?.trim() ?? '';
  if (!configuredSecret) {
    res.status(503).json({ error: 'WEBHOOK_SECRET belum dikonfigurasi di server.' });
    return;
  }
  const providedSecret = String(req.headers['x-webhook-secret'] ?? '').trim();
  if (!providedSecret || !safeEqualText(providedSecret, configuredSecret)) {
    res.status(401).json({ error: 'Webhook secret tidak valid.' });
    return;
  }

  const rawWa = typeof req.body?.whatsapp === 'string' ? req.body.whatsapp : '';
  const name = typeof req.body?.name === 'string' ? req.body.name : '';
  const note = typeof req.body?.orderId === 'string' ? `Order: ${req.body.orderId}` : '';
  const source = sanitizeSource(req.body?.source, 'webhook');
  const appUrl = getPublicAppUrl(req);

  try {
    const result = await createBuyer({ whatsapp: rawWa, name, source, note, appUrl });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.status(201).json({
      ok: true,
      whatsapp: result.buyer?.whatsapp,
      pin: result.generatedPin,
      waMessage: result.waMessage,
      waLink: result.waLink,
    });
  } catch (err) {
    handleStorageError(res, 'Webhook order error', err);
  }
});

function sweepExpiredMemoryState(): void {
  const now = Date.now();
  for (const [token, expiresAt] of adminSessions) {
    if (now > expiresAt) adminSessions.delete(token);
  }
  for (const [key, entry] of failedAttempts) {
    if (now > entry.resetAt) failedAttempts.delete(key);
  }
  for (const [ip, bucket] of chatIpBuckets) {
    if (now > bucket.resetAt) chatIpBuckets.delete(ip);
  }
  for (const [model, until] of modelCooldownUntil) {
    if (now >= until) modelCooldownUntil.delete(model);
  }
  for (const [model, until] of chatModelCooldownUntil) {
    if (now >= until) chatModelCooldownUntil.delete(model);
  }
}

const cleanupTimer = setInterval(sweepExpiredMemoryState, 15 * 60 * 1000);
cleanupTimer.unref();

async function startServer() {
  const audioDir = isProd
    ? path.resolve(__dirname, 'dist', 'audio')
    : path.resolve(__dirname, 'public', 'audio');

  // Serve uploaded local MP3s directly and return clean 404 when missing
  // so client-side playAudio() triggers instant speechSynthesis fallback.
  app.use('/audio', express.static(audioDir));
  app.use('/audio', (_req, res) => {
    res.status(404).end();
  });

  // Return clean JSON 404 for unknown /api/* routes instead of falling through to SPA index.html
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distPath, 'index.html');
    if (!fs.existsSync(indexHtmlPath)) {
      console.warn(
        `WARNING: Production bundle missing at ${indexHtmlPath}. Run "npm run build" before starting in production.`
      );
    }
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      if (!fs.existsSync(indexHtmlPath)) {
        res.status(503).json({
          error: 'Frontend bundle belum dibangun (dist/index.html tidak ditemukan).',
        });
        return;
      }
      res.sendFile(indexHtmlPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const storage = getStorageInfo();
    console.log(`Kiddo Play server listening on http://localhost:${PORT} [storage=${storage.mode}]`);
    if (isProd && !storage.persistent) {
      console.warn(
        'WARNING: FIRESTORE_DATABASE_ID or SUPABASE_URL/SUPABASE_SECRET_KEY not set in production. Using ephemeral local JSON file!'
      );
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start Kiddo Play server:', err);
  process.exit(1);
});
