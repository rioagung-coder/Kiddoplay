import 'dotenv/config';
import crypto from 'crypto';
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '200kb' }));

// Lazy audio client configured with v1beta for Gemini 3.8 TTS so the server
// always boots and binds PORT=3000 even if GEMINI_API_KEY is absent at startup.
// Disable SDK retries so Free Tier daily quota (429) fails fast & falls over cleanly.
let cachedAudioAi: GoogleGenAI | null = null;
function getAudioAi(): GoogleGenAI {
  if (!cachedAudioAi) {
    cachedAudioAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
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
const WAV_CACHE_MAX = 220;
const wavCache = new Map<string, { data: string; mimeType: string; model: TtsModel }>();
const PCM_CACHE_MAX = 60;
const pcmCache = new Map<string, { buffer: Buffer; model: TtsModel }>();

// Deduplicate concurrent identical unary TTS requests
const inFlightUnary = new Map<string, Promise<{ data: string; mimeType: string; model: TtsModel }>>();

// Track short cooldown per model when upstream returns 429 so we don't stall on exhausted tier
const modelCooldownUntil = new Map<TtsModel, number>();
const COOLDOWN_MS = 10 * 60 * 1000;

function isCoolingDown(model: TtsModel): boolean {
  const until = modelCooldownUntil.get(model) ?? 0;
  return Date.now() < until;
}

function markRateLimited(model: TtsModel): void {
  modelCooldownUntil.set(model, Date.now() + COOLDOWN_MS);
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

// Unary WAV endpoint (ideal for phonics cards, animals, bilingual words)
app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const lang = req.body?.lang === 'en-US' ? 'en-US' : 'id-ID';
    const rawStyle = typeof req.body?.style === 'string' ? req.body.style.trim() : '';
    const quality: 'expressive' | 'standard' =
      req.body?.quality === 'standard' ? 'standard' : 'expressive';
    const voice = sanitizeVoice(req.body?.voice);

    if (!rawText) {
      res.status(400).json({ error: 'Teks suara tidak boleh kosong.' });
      return;
    }
    if (rawText.length > 700) {
      res.status(400).json({ error: 'Teks suara terlalu panjang.' });
      return;
    }
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'API key suara belum dikonfigurasi di server.' });
      return;
    }

    const style = rawStyle || defaultStyle(lang, quality === 'expressive', voice);
    const cacheKey = `${quality}|${voice}|${lang}|${style}|${rawText}`;
    const cached = wavCache.get(cacheKey);
    if (cached) {
      res.json({
        audioBase64: cached.data,
        mimeType: cached.mimeType,
        model: cached.model,
        cached: true,
      });
      return;
    }

    const pending = inFlightUnary.get(cacheKey);
    if (pending) {
      const result = await pending;
      res.json({ audioBase64: result.data, mimeType: result.mimeType, model: result.model });
      return;
    }

    const candidates = buildModelOrder(quality);
    if (candidates.length === 0) {
      res.status(429).json({
        code: 'RATE_LIMIT',
        error: 'Kuota suara AI harian sementara penuh. Memutar suara perangkat.',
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
          const entry = {
            data: audio.data,
            mimeType: audio.mime_type || 'audio/wav',
            model,
          };
          setBounded(wavCache, WAV_CACHE_MAX, cacheKey, entry);
          return entry;
        } catch (err) {
          lastErr = err;
          if (getStatus(err) === 429) {
            sawRateLimit = true;
            markRateLimited(model);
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

    inFlightUnary.set(cacheKey, task);
    try {
      const result = await task;
      res.json({ audioBase64: result.data, mimeType: result.mimeType, model: result.model });
    } finally {
      inFlightUnary.delete(cacheKey);
    }
  } catch (err: unknown) {
    const status = getStatus(err);
    console.error('TTS error:', status ?? '', (err as Error)?.message ?? err);
    if (status === 429) {
      res.status(429).json({
        code: 'RATE_LIMIT',
        error: 'Kuota suara AI harian sementara penuh. Memutar suara perangkat.',
      });
      return;
    }
    res.status(500).json({ error: 'Gagal memproses suara alami.' });
  }
});

// Streaming raw PCM endpoint (24kHz mono 16-bit LE) for expressive low-latency storytelling
app.post('/api/tts/stream', async (req: Request, res: Response) => {
  const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const lang = req.body?.lang === 'en-US' ? 'en-US' : 'id-ID';
  const rawStyle = typeof req.body?.style === 'string' ? req.body.style.trim() : '';
  const quality: 'expressive' | 'standard' =
    req.body?.quality === 'standard' ? 'standard' : 'expressive';
  const voice = sanitizeVoice(req.body?.voice);

  if (!rawText) {
    res.status(400).json({ error: 'Teks suara tidak boleh kosong.' });
    return;
  }
  if (rawText.length > 900) {
    res.status(400).json({ error: 'Teks suara terlalu panjang.' });
    return;
  }
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({ error: 'API key suara belum dikonfigurasi di server.' });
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
    res.status(429).json({
      code: 'RATE_LIMIT',
      error: 'Kuota suara AI harian sementara penuh. Memutar suara perangkat.',
    });
    return;
  }

  let aborted = false;
  req.on('close', () => {
    aborted = true;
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

      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('X-Audio-Format', 'pcm-s16le-24000');
      res.setHeader('X-TTS-Model', model);
      res.setHeader('Cache-Control', 'no-cache');
      res.flushHeaders();

      const chunks: Buffer[] = [];
      for await (const event of stream) {
        if (aborted) break;
        if (event.event_type === 'step.delta' && event.delta.type === 'audio' && event.delta.data) {
          const chunk = Buffer.from(event.delta.data, 'base64');
          if (chunk.length > 0) {
            chunks.push(chunk);
            res.write(chunk);
          }
        }
      }

      if (!aborted && chunks.length > 0) {
        const full = Buffer.concat(chunks);
        if (full.length <= 2_800_000) {
          setBounded(pcmCache, PCM_CACHE_MAX, cacheKey, { buffer: full, model });
        }
      }

      if (!res.writableEnded) {
        res.end();
      }
      return;
    } catch (err: unknown) {
      lastErr = err;
      const status = getStatus(err);
      console.error(`TTS stream error (${model}):`, status ?? '', (err as Error)?.message ?? err);
      if (res.headersSent) {
        if (!res.writableEnded) res.end();
        return;
      }
      if (status === 429) {
        sawRateLimit = true;
        markRateLimited(model);
        continue;
      }
      res.status(500).json({ error: 'Gagal memproses stream suara.' });
      return;
    }
  }

  if (sawRateLimit) {
    res.status(429).json({
      code: 'RATE_LIMIT',
      error: 'Kuota suara AI harian sementara penuh. Memutar suara perangkat.',
    });
    return;
  }
  console.error('TTS stream failed:', (lastErr as Error)?.message ?? lastErr);
  res.status(500).json({ error: 'Gagal memproses stream suara.' });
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

  try {
    const result = await changeBuyerPin(rawWhatsapp, rawOldPin, rawNewPin);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error, isDemoAdmin: Boolean(result.isDemoAdmin) });
      return;
    }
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

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const storage = getStorageInfo();
    console.log(`Kiddo Play server listening on http://localhost:${PORT} [storage=${storage.mode}]`);
    if (isProd && !storage.persistent) {
      console.warn(
        'WARNING: SUPABASE_URL / SUPABASE_SECRET_KEY not set in production. Using ephemeral local JSON file!'
      );
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start Kiddo Play server:', err);
  process.exit(1);
});
