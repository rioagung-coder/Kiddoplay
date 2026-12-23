import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '100kb' }));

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
type AllowedVoice = 'Kore' | 'Zephyr' | 'Puck';

const ALLOWED_VOICES = new Set<AllowedVoice>(['Kore', 'Zephyr', 'Puck']);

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

function defaultStyle(lang: 'id-ID' | 'en-US', expressive: boolean): string {
  if (expressive) {
    return lang === 'id-ID'
      ? 'Warm, affectionate, highly expressive Indonesian mother and storyteller speaking naturally to a toddler with smiling tone, natural breathing, gentle rises and falls in pitch, lively emotion, never flat or robotic'
      : 'Warm, cheerful, highly expressive preschool teacher speaking naturally to a toddler with smiling tone, lively intonation, clear pronunciation, never flat or robotic';
  }
  return lang === 'id-ID'
    ? 'Warm, gentle, natural Indonesian mother speaking kindly and clearly to a young child'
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

    const style = rawStyle || defaultStyle(lang, quality === 'expressive');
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

  const style = rawStyle || defaultStyle(lang, quality === 'expressive');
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

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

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
    console.log(`Kiddo Play server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Kiddo Play server:', err);
  process.exit(1);
});
