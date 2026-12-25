import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface CachedTtsAudio {
  data: string; // base64 WAV/audio payload
  mimeType: string;
  model: string;
  voice: string;
  lang: 'id-ID' | 'en-US';
  cachedAt: string;
}

const DEFAULT_TTS_CACHE_DIR = path.resolve(__dirname, '..', 'data', 'tts-cache');
const DEFAULT_SUPABASE_TTS_TABLE = 'kiddoplay_tts_cache';
const MAX_AUDIO_BASE64_LEN = 4_000_000; // ~3 MB binary cap per clip
const MAX_DISK_CACHE_FILES = 2500;
const HASH_REGEX = /^[a-f0-9]{64}$/;

let supabaseTableMissingUntil = 0;

function getCacheDir(): string {
  const custom = process.env.TTS_CACHE_DIR?.trim();
  return custom ? path.resolve(custom) : DEFAULT_TTS_CACHE_DIR;
}

function getSupabaseConfig(): { url: string; secretKey: string; table: string } | null {
  const url = (process.env.SUPABASE_URL?.trim() || '').replace(/\/+$/, '');
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    '';
  if (!url || !secretKey) return null;
  const rawTable = process.env.SUPABASE_TTS_CACHE_TABLE?.trim() || DEFAULT_SUPABASE_TTS_TABLE;
  const table = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(rawTable)
    ? rawTable
    : DEFAULT_SUPABASE_TTS_TABLE;
  return { url, secretKey, table };
}

function buildSupabaseHeaders(
  secretKey: string,
  extra?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: secretKey,
    'Content-Type': 'application/json',
    ...extra,
  };
  if (secretKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${secretKey}`;
  }
  return headers;
}

/**
 * Deterministic SHA-256 hash keyed by voice + language + normalized spoken text.
 * Ensures every distinct character (Bunda/Kakak/Ayah) and language keeps its own
 * human VO clip while maximizing permanent cache reuse across sessions and games.
 */
export function buildTtsCacheHash(
  voice: string,
  lang: 'id-ID' | 'en-US',
  text: string
): string {
  const normalizedText = text.trim().replace(/\s+/g, ' ');
  return crypto
    .createHash('sha256')
    .update(`v1|${voice}|${lang}|${normalizedText}`)
    .digest('hex');
}

function resolveSafeCachePath(hash: string): string | null {
  if (!HASH_REGEX.test(hash)) return null;
  const baseDir = getCacheDir();
  const resolved = path.resolve(baseDir, `${hash}.json`);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

async function readFromDisk(hash: string): Promise<CachedTtsAudio | null> {
  const filePath = resolveSafeCachePath(hash);
  if (!filePath) return null;
  try {
    const raw = await fs.promises.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CachedTtsAudio>;
    if (
      typeof parsed.data === 'string' &&
      parsed.data.length > 0 &&
      parsed.data.length <= MAX_AUDIO_BASE64_LEN
    ) {
      return {
        data: parsed.data,
        mimeType: typeof parsed.mimeType === 'string' ? parsed.mimeType : 'audio/wav',
        model: typeof parsed.model === 'string' ? parsed.model : 'gemini-tts',
        voice: typeof parsed.voice === 'string' ? parsed.voice : 'Kore',
        lang: parsed.lang === 'en-US' ? 'en-US' : 'id-ID',
        cachedAt: typeof parsed.cachedAt === 'string' ? parsed.cachedAt : new Date().toISOString(),
      };
    }
  } catch {
    // Cache miss or unreadable file
  }
  return null;
}

async function pruneDiskCacheIfNeeded(baseDir: string): Promise<void> {
  try {
    const files = await fs.promises.readdir(baseDir);
    if (files.length <= MAX_DISK_CACHE_FILES) return;
    const jsonFiles = files.filter((f) => f.endsWith('.json'));
    const stats = await Promise.all(
      jsonFiles.map(async (name) => {
        const full = path.resolve(baseDir, name);
        if (!full.startsWith(baseDir + path.sep)) return null;
        try {
          const st = await fs.promises.stat(full);
          return { full, mtimeMs: st.mtimeMs };
        } catch {
          return null;
        }
      })
    );
    const valid = stats
      .filter((item): item is { full: string; mtimeMs: number } => item !== null)
      .sort((a, b) => a.mtimeMs - b.mtimeMs);
    const excess = valid.length - Math.floor(MAX_DISK_CACHE_FILES * 0.9);
    for (let i = 0; i < excess; i++) {
      await fs.promises.unlink(valid[i].full).catch(() => {});
    }
  } catch {
    // Ignore pruning errors
  }
}

async function writeToDisk(hash: string, entry: CachedTtsAudio): Promise<void> {
  if (entry.data.length > MAX_AUDIO_BASE64_LEN) return;
  const filePath = resolveSafeCachePath(hash);
  if (!filePath) return;
  const baseDir = getCacheDir();
  try {
    await fs.promises.mkdir(baseDir, { recursive: true });
    const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    if (!tmpPath.startsWith(baseDir + path.sep)) return;
    await fs.promises.writeFile(tmpPath, JSON.stringify(entry), 'utf8');
    await fs.promises.rename(tmpPath, filePath);
    // Periodically keep disk usage bounded
    if (Math.random() < 0.05) {
      void pruneDiskCacheIfNeeded(baseDir);
    }
  } catch {
    // Disk may be read-only on some serverless runtimes; ignore gracefully
  }
}

async function readFromSupabase(hash: string): Promise<CachedTtsAudio | null> {
  if (!HASH_REGEX.test(hash)) return null;
  if (Date.now() < supabaseTableMissingUntil) return null;
  const supa = getSupabaseConfig();
  if (!supa) return null;

  try {
    const endpoint = `${supa.url}/rest/v1/${supa.table}?cache_hash=eq.${encodeURIComponent(hash)}&select=audio_base64,mime_type,model,voice,lang,created_at&limit=1`;
    const resp = await fetch(endpoint, {
      method: 'GET',
      headers: buildSupabaseHeaders(supa.secretKey),
      signal: AbortSignal.timeout(4000),
    });

    if (resp.status === 404 || resp.status === 400) {
      // Table probably hasn't been created via supabase/schema.sql yet
      supabaseTableMissingUntil = Date.now() + 5 * 60 * 1000;
      return null;
    }
    if (!resp.ok) return null;

    const rows = (await resp.json()) as Array<{
      audio_base64?: string;
      mime_type?: string;
      model?: string;
      voice?: string;
      lang?: string;
      created_at?: string;
    }>;
    const row = Array.isArray(rows) ? rows[0] : undefined;
    if (
      !row ||
      typeof row.audio_base64 !== 'string' ||
      row.audio_base64.length === 0 ||
      row.audio_base64.length > MAX_AUDIO_BASE64_LEN
    ) {
      return null;
    }
    return {
      data: row.audio_base64,
      mimeType: typeof row.mime_type === 'string' ? row.mime_type : 'audio/wav',
      model: typeof row.model === 'string' ? row.model : 'gemini-tts',
      voice: typeof row.voice === 'string' ? row.voice : 'Kore',
      lang: row.lang === 'en-US' ? 'en-US' : 'id-ID',
      cachedAt: typeof row.created_at === 'string' ? row.created_at : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function writeToSupabase(
  hash: string,
  entry: CachedTtsAudio,
  textPreview: string
): Promise<void> {
  if (!HASH_REGEX.test(hash)) return;
  if (entry.data.length > MAX_AUDIO_BASE64_LEN) return;
  if (Date.now() < supabaseTableMissingUntil) return;
  const supa = getSupabaseConfig();
  if (!supa) return;

  try {
    const endpoint = `${supa.url}/rest/v1/${supa.table}?on_conflict=cache_hash`;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: buildSupabaseHeaders(supa.secretKey, {
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify({
        cache_hash: hash,
        audio_base64: entry.data,
        mime_type: entry.mimeType,
        model: entry.model,
        voice: entry.voice,
        lang: entry.lang,
        text_preview: textPreview.slice(0, 120),
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (resp.status === 404 || resp.status === 400) {
      supabaseTableMissingUntil = Date.now() + 5 * 60 * 1000;
    }
  } catch {
    // Ignore transient remote write failures; disk + browser cache still protect playback
  }
}

export async function getPermanentTtsAudio(hash: string): Promise<CachedTtsAudio | null> {
  // 1. Check fast local disk cache first
  const fromDisk = await readFromDisk(hash);
  if (fromDisk) return fromDisk;

  // 2. Check shared Supabase permanent cache (survives Cloud Run restarts & scales across users)
  const fromSupabase = await readFromSupabase(hash);
  if (fromSupabase) {
    // Backfill local disk cache asynchronously for instant future hits
    void writeToDisk(hash, fromSupabase);
    return fromSupabase;
  }

  return null;
}

export function savePermanentTtsAudio(
  hash: string,
  entry: CachedTtsAudio,
  textPreview: string
): void {
  void writeToDisk(hash, entry);
  void writeToSupabase(hash, entry, textPreview);
}

export function getTtsCacheMode(): 'supabase+disk' | 'disk' {
  return getSupabaseConfig() ? 'supabase+disk' : 'disk';
}
