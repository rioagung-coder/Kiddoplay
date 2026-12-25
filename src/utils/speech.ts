import { getCachedAudioBuffer, putCachedAudioBuffer } from './audioCacheDb';

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export type VoicePersona = 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';

export interface PlayAudioOptions {
  lang?: 'id-ID' | 'en-US';
  rate?: number;
  pitch?: number;
  voice?: VoicePersona;
  style?: string;
  quality?: 'expressive' | 'standard';
  preferAiVoice?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onFallback?: () => void;
  onModeUsed?: (mode: 'local' | 'ai' | 'device') => void;
  onError?: (message: string) => void;
  // Legacy optional compatibility fields
  stream?: boolean;
  onLoading?: () => void;
  onNotice?: (message: string) => void;
}

const AI_VOICE_PREF_KEY = 'kiddoplay_ai_voice_v1';
const TTS_COOLDOWN_KEY = 'kiddoplay_tts_cooldown_v1';
const SERVER_COOLDOWN_MS = 60 * 1000;
const WAV_CACHE_MAX = 240;

let sharedAudioCtx: AudioContext | null = null;
let currentRequestId = 0;
let activeAudio: HTMLAudioElement | null = null;
let activeSources: AudioBufferSourceNode[] = [];
let activeAbortController: AbortController | null = null;
let finishTimer: number | null = null;
let prefetchTimer: number | null = null;
let serverCooldownUntil = (() => {
  if (typeof window === 'undefined') return 0;
  try {
    const saved = Number(window.sessionStorage.getItem(TTS_COOLDOWN_KEY) || '0');
    return Number.isFinite(saved) && saved > Date.now() ? saved : 0;
  } catch {
    return 0;
  }
})();

function activateServerCooldown(durationMs = SERVER_COOLDOWN_MS): void {
  serverCooldownUntil = Date.now() + Math.max(15_000, durationMs);
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(TTS_COOLDOWN_KEY, String(serverCooldownUntil));
    } catch {
      // ignore storage errors
    }
  }
}

// Caches
const HAS_LOCAL_MP3_ASSETS = false; // No static MP3 files in /public/audio yet; skip slow SPA 404 probes
const DECODED_CACHE_MAX = 100;
const missingAudioFiles = new Set<string>();
const wavBufferCache = new Map<string, ArrayBuffer>();
const decodedBufferCache = new Map<string, AudioBuffer>();
const inFlightAiBuffers = new Map<string, Promise<ArrayBuffer | null>>();

type PrefetchItem = {
  text: string;
  options: Pick<PlayAudioOptions, 'lang' | 'voice' | 'style' | 'quality'>;
};
let prefetchQueue: PrefetchItem[] = [];
let prefetchRunning = false;
let liveFetchInFlight = 0;

export function isAiVoiceEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(AI_VOICE_PREF_KEY);
    // Default ON so users immediately get human expressive voice & native English
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

export function setAiVoiceEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AI_VOICE_PREF_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

function setBounded<V>(map: Map<string, V>, max: number, key: string, value: V): void {
  if (map.size >= max) {
    const oldest = map.keys().next().value;
    if (oldest) map.delete(oldest);
  }
  map.set(key, value);
}

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Call synchronously inside a click/tap handler before opening a game so mobile browsers
 * (iOS Safari / Android Chrome) unlock Web Audio & speechSynthesis for automatic voice-over.
 */
export function unlockAudioPlayback(): void {
  ensureAudioContext();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.resume();
    } catch {
      // ignore
    }
  }
}

function normalizeAudioPath(audioFile: string): string {
  const cleaned = audioFile.trim().replace(/^\/+/, '');
  if (cleaned.startsWith('audio/')) return `/${cleaned}`;
  return `/audio/${cleaned}`;
}

function stripAudioTags(text: string): string {
  return text
    .replace(/<(laugh|gasp|breath|sigh|cough|snort)>/gi, '')
    .replace(/\|[^|]{1,12}\|/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function clearAudioNodes(): void {
  if (finishTimer !== null) {
    window.clearTimeout(finishTimer);
    finishTimer = null;
  }
  for (const src of activeSources) {
    try {
      src.onended = null;
      src.stop();
    } catch {
      // ignore
    }
  }
  activeSources = [];
}

export function stopSpeech(): void {
  currentRequestId += 1;
  if (prefetchTimer !== null) {
    window.clearTimeout(prefetchTimer);
    prefetchTimer = null;
  }
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }
  clearAudioNodes();
  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.onplaying = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }
}

// Common English words/phrases used inside Indonesian game prompts
const ENGLISH_PHRASE_REGEX =
  /("([^"]+)"|Good morning!|Sun shines bright\.|Thank you|Please|Sorry|Hello|Bye-bye|Apple|Orange|Banana|Grape|Sun|Moon|Star|Cloud|Rain|Rainbow|Water|Eat|Sleep|Play|Happy|Sad|Angry|Scared|Sleepy|Hungry|Thirsty|Red|Yellow|Green|Blue|Purple|Pink|Brown|Black|White|Gray|Gold|Light green|Light blue|Cat|Dog|Duck|Cow|Chicken|Bird|Goat|Frog|Lion|Rabbit|Elephant|Monkey|Bear|Whale|Dolphin|Fish|Butterfly|Bee|Owl|Eagle|Older sibling|Younger sibling|Take a bath)/gi;

interface SpeechSegment {
  text: string;
  lang: 'id-ID' | 'en-US';
}

function splitBilingualSegments(text: string, defaultLang: 'id-ID' | 'en-US'): SpeechSegment[] {
  const clean = stripAudioTags(text);
  if (!clean) return [];
  if (defaultLang === 'en-US') {
    // Check for "In Indonesian: X" pattern so Indonesian words also sound accurate!
    const parts = clean.split(/(In Indonesian:\s*[^.!?]+[.!?]?)/i).filter(Boolean);
    if (parts.length > 1) {
      const segs: SpeechSegment[] = [];
      for (const p of parts) {
        const match = p.match(/^(In Indonesian:\s*)(.+)$/i);
        if (match) {
          segs.push({ text: match[1].trim(), lang: 'en-US' });
          segs.push({ text: match[2].trim(), lang: 'id-ID' });
        } else {
          segs.push({ text: p.trim(), lang: 'en-US' });
        }
      }
      return segs.filter((s) => s.text.length > 0);
    }
    return [{ text: clean, lang: 'en-US' }];
  }

  // Indonesian base text: split out quoted / known English phrases to read in en-US
  const result: SpeechSegment[] = [];
  let lastIndex = 0;
  ENGLISH_PHRASE_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = ENGLISH_PHRASE_REGEX.exec(clean)) !== null) {
    const start = m.index;
    const rawMatched = m[0];
    const unquoted = m[2] ?? rawMatched;
    const isQuoted = Boolean(m[2]);

    // Only treat quoted strings as English if they look English (no typical Indo phrases)
    const looksIndonesian =
      /\b(moooo|kwek|meong|ting-tong|tik-tok|ssshhh|besar|panas|cepat|kecil|dingin|lambat|petok|mbee)\b/i.test(
        unquoted
      );

    if (looksIndonesian) continue;
    if (start > lastIndex) {
      const before = clean.slice(lastIndex, start).trim();
      if (before) result.push({ text: before, lang: 'id-ID' });
    }
    // Skip short quoted single Indonesian sounds
    result.push({
      text: unquoted.trim(),
      lang: isQuoted || /^[A-Za-z\s'!.,-]+$/.test(unquoted) ? 'en-US' : 'id-ID',
    });
    lastIndex = start + rawMatched.length;
  }
  if (lastIndex < clean.length) {
    const tail = clean.slice(lastIndex).trim();
    if (tail) result.push({ text: tail, lang: 'id-ID' });
  }

  // Break very long Indonesian segments into sentences to prevent Chrome cutoff
  const finalSegments: SpeechSegment[] = [];
  for (const seg of result) {
    if (seg.text.length > 90) {
      const sentences = seg.text
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const s of sentences) finalSegments.push({ text: s, lang: seg.lang });
    } else {
      finalSegments.push(seg);
    }
  }
  return finalSegments;
}

function isMalePersona(persona?: VoicePersona): boolean {
  return persona === 'Charon' || persona === 'Fenrir' || persona === 'Puck';
}

// Prime browser voices early so Chrome/Android populates male & female voices before first tap
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // ignore
      }
    });
  } catch {
    // ignore
  }
}

const MALE_VOICE_HINT =
  /\b(ardi|andika|budi|dimas|bagas|male|pria|laki|man|david|guy|daniel|alex|aaron|fred|rishi|tom|ryan|mark|george|james|christopher|eric|andrew|steffan|roger|tony|davis)\b/i;
const FEMALE_VOICE_HINT =
  /\b(gadis|damayanti|siti|putri|female|perempuan|wanita|woman|samantha|aria|jenny|karen|moira|zira|susan|ava|allison|victoria|sonia|libby|michelle|emma|ana)\b/i;

function pickBestVoice(
  lang: 'id-ID' | 'en-US',
  persona?: VoicePersona
): { voice: SpeechSynthesisVoice | undefined; matchedGender: boolean } {
  const voices = window.speechSynthesis.getVoices();
  const prefix = lang === 'id-ID' ? 'id' : 'en';
  const wantMale = isMalePersona(persona);
  const matchingLang = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const lower = v.name.toLowerCase();
    let score = 0;

    if (/natural|neural|wavenet|online/.test(lower)) score += 40;
    else if (/google/.test(lower)) score += 30;
    else if (/microsoft|apple|enhanced|premium/.test(lower)) score += 20;
    else score += 10;

    const looksMale = MALE_VOICE_HINT.test(lower);
    const looksFemale = FEMALE_VOICE_HINT.test(lower) || /google bahasa indonesia/.test(lower);

    if (wantMale) {
      if (looksMale) score += 100;
      else if (looksFemale) score -= 35;
    } else {
      if (looksFemale) score += 80;
      else if (looksMale) score -= 35;
    }

    return score;
  };

  const best = [...matchingLang].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
  if (!best) {
    return { voice: undefined, matchedGender: false };
  }

  const lowerName = best.name.toLowerCase();
  const matchedGender = wantMale
    ? MALE_VOICE_HINT.test(lowerName)
    : FEMALE_VOICE_HINT.test(lowerName) || /google bahasa indonesia/.test(lowerName);

  return { voice: best, matchedGender };
}

function speakWithBilingualBrowserVoice(
  text: string,
  reqId: number,
  options: PlayAudioOptions
): void {
  const {
    lang = 'id-ID',
    rate = 0.93,
    pitch = 1.04,
    voice,
    onStart,
    onEnd,
    onError,
    onModeUsed,
  } = options;

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onError?.('Peramban ini tidak mendukung suara otomatis.');
    onEnd?.();
    return;
  }

  const segments = splitBilingualSegments(text, lang);
  if (segments.length === 0) {
    onEnd?.();
    return;
  }

  try {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }

    onModeUsed?.('device');
    let idx = 0;
    let chunkStarted = false;
    const wantMale = isMalePersona(voice);

    const speakNext = () => {
      if (reqId !== currentRequestId) return;
      if (idx >= segments.length) {
        onEnd?.();
        return;
      }

      const seg = segments[idx++];
      const utterance = new SpeechSynthesisUtterance(seg.text);
      utterance.lang = seg.lang;
      const isExclaim = /!/.test(seg.text);

      const { voice: bestVoice, matchedGender } = pickBestVoice(seg.lang, voice);
      if (bestVoice) utterance.voice = bestVoice;

      // Adapt pitch & cadence when a device only has a female/unisex voice installed
      let targetPitch = pitch;
      let targetRate = rate;
      if (wantMale) {
        if (matchedGender) {
          targetPitch = Math.max(0.92, Math.min(1.0, pitch));
          targetRate = Math.min(rate, 0.94);
        } else {
          // Deepen voice clearly so Ayah stays distinct even on female-only browsers
          targetPitch = Math.min(pitch, 0.74);
          targetRate = Math.min(rate, 0.89);
        }
      } else if (voice === 'Zephyr') {
        targetPitch = Math.max(pitch, 1.18);
        targetRate = Math.max(rate, 1.0);
      }

      utterance.rate = seg.lang === 'en-US' ? Math.max(0.84, targetRate - 0.05) : targetRate;
      utterance.pitch = isExclaim
        ? Math.min(wantMale ? 1.02 : 1.28, targetPitch + 0.05)
        : targetPitch;

      utterance.onstart = () => {
        if (reqId !== currentRequestId) return;
        chunkStarted = true;
        onStart?.();
      };

      utterance.onend = () => {
        if (reqId !== currentRequestId) return;
        finishTimer = window.setTimeout(speakNext, seg.lang === 'en-US' ? 160 : 120);
      };

      utterance.onerror = (event) => {
        if (reqId !== currentRequestId) return;
        if (event.error === 'canceled' || event.error === 'interrupted') return;
        if (!chunkStarted) {
          onError?.('Suara perangkat belum tersedia. Pastikan volume tidak bisu.');
        }
        onEnd?.();
      };

      try {
        window.speechSynthesis.resume();
      } catch {
        // ignore
      }
      window.speechSynthesis.speak(utterance);
    };

    onStart?.();
    speakNext();
  } catch {
    onError?.('Suara belum dapat diputar di perangkat ini.');
    onEnd?.();
  }
}

function buildAiVoiceParams(
  text: string,
  options: Pick<PlayAudioOptions, 'lang' | 'voice' | 'style' | 'quality'>
) {
  const lang = options.lang ?? 'id-ID';
  const voice = options.voice ?? 'Kore';
  const quality = options.quality ?? 'standard';
  const defaultPersonaStyle =
    lang === 'id-ID'
      ? isMalePersona(voice)
        ? 'Warm, friendly, calm Indonesian father with a natural deep male baritone voice speaking naturally and playfully to a young child, relaxed pacing, warm smile, unmistakably male voice, never flat or robotic.'
        : voice === 'Zephyr'
          ? 'Cheerful, bright, energetic young Indonesian older sibling telling a story playfully to a little sibling, upbeat youthful expressive voice, smiling tone, never robotic or flat.'
          : 'Warm, cheerful, expressive Indonesian mother speaking naturally to a young child with smiling tone, clear natural pacing, and authentic native American English pronunciation whenever English words appear. Never robotic or flat.'
      : isMalePersona(voice)
        ? 'Warm, friendly native English father with a natural deep male voice speaking clearly and kindly to a young child, smiling tone, lively intonation, never flat or robotic.'
        : 'Warm, cheerful native English preschool teacher speaking clearly and kindly to a young child, smiling tone, lively intonation, never flat or robotic.';

  const normalizedText = text.trim().replace(/\s+/g, ' ');
  const effectiveStyle = options.style || defaultPersonaStyle;
  // Canonical key matching server permanent cache (voice + lang + text)
  const cacheKey = `v1|${voice}|${lang}|${normalizedText}`;
  return { lang, voice, quality, effectiveStyle, cacheKey, normalizedText };
}

function fetchAiWavBuffer(
  text: string,
  options: Pick<PlayAudioOptions, 'lang' | 'voice' | 'style' | 'quality'>,
  signal?: AbortSignal,
  allowCacheOnlyDuringCooldown = true
): Promise<ArrayBuffer | null> {
  const { lang, voice, quality, effectiveStyle, cacheKey, normalizedText } = buildAiVoiceParams(
    text,
    options
  );
  const cachedRam = wavBufferCache.get(cacheKey);
  if (cachedRam) return Promise.resolve(cachedRam);

  const existing = inFlightAiBuffers.get(cacheKey);
  if (existing) return existing;

  const inCooldown = Date.now() < serverCooldownUntil;
  if (inCooldown && !allowCacheOnlyDuringCooldown) {
    return Promise.resolve(null);
  }

  const promise = (async (): Promise<ArrayBuffer | null> => {
    try {
      // Layer 2: Permanent browser IndexedDB cache (survives reload, works offline & during cooldown)
      const cachedDb = await getCachedAudioBuffer(cacheKey);
      if (cachedDb) {
        setBounded(wavBufferCache, WAV_CACHE_MAX, cacheKey, cachedDb);
        return cachedDb;
      }

      if (signal?.aborted) return null;

      // Layer 3: Server permanent cache (Disk + Supabase) -> Gemini TTS (unless cacheOnly during cooldown)
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: normalizedText,
          lang,
          style: effectiveStyle,
          voice,
          quality,
          cacheOnly: inCooldown,
        }),
        signal,
      });

      if (resp.status === 429) {
        activateServerCooldown();
        return null;
      }
      if (!resp.ok) return null;

      const data = (await resp.json()) as {
        audioBase64?: string;
        fallback?: string;
        code?: string;
        retryAfterMs?: number;
      };
      if (data.code === 'CACHE_MISS_COOLDOWN') {
        return null;
      }
      if (data.code === 'RATE_LIMIT' || data.code === 'NO_API_KEY' || data.code === 'INVALID_API_KEY') {
        activateServerCooldown(data.retryAfterMs ?? SERVER_COOLDOWN_MS);
        return null;
      }
      if (data.fallback === 'device' || !data.audioBase64) return null;

      const buffer = base64ToArrayBuffer(data.audioBase64);
      setBounded(wavBufferCache, WAV_CACHE_MAX, cacheKey, buffer);
      // Persist permanently on this device so future replays use 0 quota and stay human VO forever
      void putCachedAudioBuffer(cacheKey, buffer);
      return buffer;
    } catch {
      return null;
    } finally {
      inFlightAiBuffers.delete(cacheKey);
    }
  })();

  inFlightAiBuffers.set(cacheKey, promise);
  return promise;
}

async function decodeAndStore(
  cacheKey: string,
  rawBuffer: ArrayBuffer,
  ctx: AudioContext | null
): Promise<AudioBuffer | null> {
  const already = decodedBufferCache.get(cacheKey);
  if (already) return already;
  if (!ctx) return null;
  try {
    const decoded = await ctx.decodeAudioData(rawBuffer.slice(0));
    setBounded(decodedBufferCache, DECODED_CACHE_MAX, cacheKey, decoded);
    return decoded;
  } catch {
    return null;
  }
}

function schedulePrefetchDrain(delayMs = 80): void {
  if (prefetchRunning || prefetchQueue.length === 0) return;
  if (liveFetchInFlight > 0) return;
  if (prefetchTimer !== null) {
    window.clearTimeout(prefetchTimer);
  }
  prefetchTimer = window.setTimeout(() => {
    prefetchTimer = null;
    void drainPrefetchQueue();
  }, delayMs);
}

async function drainPrefetchQueue(): Promise<void> {
  if (prefetchRunning) return;
  if (!isAiVoiceEnabled()) {
    prefetchQueue = [];
    return;
  }
  prefetchRunning = true;
  try {
    while (prefetchQueue.length > 0) {
      if (liveFetchInFlight > 0) {
        // Yield immediately to live playback; live playback completion will resume us
        return;
      }
      const next = prefetchQueue.shift();
      if (!next) break;
      const clean = next.text.trim();
      if (!clean) continue;

      const { cacheKey } = buildAiVoiceParams(clean, next.options);
      if (decodedBufferCache.has(cacheKey)) continue;

      const ctx = ensureAudioContext();

      // 1. If already in RAM or IndexedDB, pre-decode immediately (0 network calls, 0 quota)
      const ram = wavBufferCache.get(cacheKey);
      if (ram) {
        await decodeAndStore(cacheKey, ram, ctx);
        continue;
      }
      const fromDb = await getCachedAudioBuffer(cacheKey);
      if (fromDb) {
        setBounded(wavBufferCache, WAV_CACHE_MAX, cacheKey, fromDb);
        await decodeAndStore(cacheKey, fromDb, ctx);
        continue;
      }

      if (liveFetchInFlight > 0) {
        // Put back at front so we resume right after live playback finishes fetching
        prefetchQueue.unshift(next);
        return;
      }

      // 2. Fetch sequentially (1 at a time) from server permanent cache / Gemini TTS
      const inCooldown = Date.now() < serverCooldownUntil;
      const buf = await fetchAiWavBuffer(clean, next.options, undefined, inCooldown);
      if (buf) {
        await decodeAndStore(cacheKey, buf, ctx);
      }

      // Small polite spacing between uncached network calls so we never burst RPM limits
      if (prefetchQueue.length > 0 && liveFetchInFlight === 0) {
        await new Promise((r) => window.setTimeout(r, 220));
      }
    }
  } finally {
    prefetchRunning = false;
  }
}

/**
 * Queues upcoming voice-over clips (e.g., current praise + next question) for strict
 * 1-at-a-time sequential pre-warming & pre-decoding in RAM so playback starts at 0ms.
 */
export function queuePrefetchAiVoices(
  items: Array<{
    text: string;
    options?: Pick<PlayAudioOptions, 'lang' | 'voice' | 'style' | 'quality'>;
  }>
): void {
  if (!isAiVoiceEnabled()) return;
  const normalized: PrefetchItem[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const clean = (item.text || '').trim();
    if (!clean) continue;
    const opts = item.options ?? {};
    const { cacheKey } = buildAiVoiceParams(clean, opts);
    if (seen.has(cacheKey) || decodedBufferCache.has(cacheKey)) continue;
    seen.add(cacheKey);
    normalized.push({ text: clean, options: opts });
  }
  prefetchQueue = normalized;
  if (prefetchQueue.length > 0 && liveFetchInFlight === 0) {
    schedulePrefetchDrain(100);
  }
}

/**
 * Backwards-compatible single-item pre-warm helper.
 */
export function prefetchAiVoice(
  text: string,
  options: Pick<PlayAudioOptions, 'lang' | 'voice' | 'style' | 'quality'> = {}
): void {
  queuePrefetchAiVoices([{ text, options }]);
}

/**
 * Immediately starts warming & pre-decoding a clip (e.g. on pointerdown of a game card)
 * to shave 100–250ms off the opening voice-over when entering a game.
 */
export function warmVoiceImmediate(
  text: string,
  options: Pick<PlayAudioOptions, 'lang' | 'voice' | 'style' | 'quality'> = {}
): void {
  const clean = text.trim();
  if (!clean || !isAiVoiceEnabled()) return;
  const { cacheKey } = buildAiVoiceParams(clean, options);
  if (decodedBufferCache.has(cacheKey)) return;
  const ctx = ensureAudioContext();
  void fetchAiWavBuffer(clean, options, undefined, true).then((buf) => {
    if (buf) void decodeAndStore(cacheKey, buf, ctx);
  });
}

function startDecodedBufferNow(
  decoded: AudioBuffer,
  reqId: number,
  options: PlayAudioOptions,
  ctx: AudioContext
): void {
  if (reqId !== currentRequestId) return;
  const source = ctx.createBufferSource();
  source.buffer = decoded;
  source.connect(ctx.destination);
  activeSources.push(source);

  source.onended = () => {
    if (reqId === currentRequestId) {
      clearAudioNodes();
      options.onEnd?.();
    }
  };

  options.onModeUsed?.('ai');
  options.onStart?.();
  source.start(0);
  // Active voice is now playing — immediately let the sequential queue warm praise + next question
  schedulePrefetchDrain(60);
}

async function playWithAiVoice(
  text: string,
  reqId: number,
  options: PlayAudioOptions,
  ctx: AudioContext
): Promise<boolean> {
  const { onLoading } = options;
  const { cacheKey } = buildAiVoiceParams(text, options);

  // Fast path 0ms: already pre-decoded in RAM!
  const preDecoded = decodedBufferCache.get(cacheKey);
  if (preDecoded) {
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    if (reqId !== currentRequestId) return true;
    startDecodedBufferNow(preDecoded, reqId, options, ctx);
    return true;
  }

  let rawBuffer: ArrayBuffer | null | undefined = wavBufferCache.get(cacheKey);

  if (!rawBuffer) {
    // Check permanent IndexedDB cache first before showing any loading state
    const cachedDb = await getCachedAudioBuffer(cacheKey);
    if (reqId !== currentRequestId) return true;
    if (cachedDb) {
      setBounded(wavBufferCache, WAV_CACHE_MAX, cacheKey, cachedDb);
      rawBuffer = cachedDb;
    }
  }

  if (!rawBuffer) {
    onLoading?.();
    const controller = new AbortController();
    activeAbortController = controller;
    const alreadyInFlight = inFlightAiBuffers.has(cacheKey);
    liveFetchInFlight += 1;
    try {
      rawBuffer = await fetchAiWavBuffer(
        text,
        options,
        alreadyInFlight ? undefined : controller.signal,
        true
      );
    } finally {
      liveFetchInFlight = Math.max(0, liveFetchInFlight - 1);
      if (liveFetchInFlight === 0) {
        schedulePrefetchDrain(80);
      }
    }
    if (!rawBuffer) return false;
  }

  if (reqId !== currentRequestId) return true;
  if (ctx.state === 'suspended') {
    await ctx.resume().catch(() => {});
  }

  const decoded = await decodeAndStore(cacheKey, rawBuffer, ctx);
  if (!decoded) return false;
  if (reqId !== currentRequestId) return true;

  startDecodedBufferNow(decoded, reqId, options, ctx);
  return true;
}

/**
 * Smart multi-layer audio helper:
 * 1. Local MP3 from `/audio/${audioFile}` (only when static MP3s or explicit URLs exist).
 * 2. Permanent Human VO Cache (Decoded RAM -> Raw RAM -> IndexedDB -> Server Disk & Supabase)
 *    backed by Gemini TTS so every clip plays at 0ms once warmed and stays human VO forever.
 * 3. Bilingual `window.speechSynthesis` fallback only when a brand-new uncached clip hits quota limit.
 */
export function playAudio(
  audioFile: string,
  fallbackText: string,
  options: PlayAudioOptions = {}
): void {
  stopSpeech();
  const reqId = currentRequestId;

  const useAi = options.preferAiVoice ?? isAiVoiceEnabled();
  const ctx = ensureAudioContext();
  const trimmedFile = (audioFile || '').trim();
  const isExternalUrl = /^(https?:|blob:|data:)/i.test(trimmedFile);
  const audioPath = trimmedFile
    ? isExternalUrl
      ? trimmedFile
      : HAS_LOCAL_MP3_ASSETS
        ? normalizeAudioPath(trimmedFile)
        : ''
    : '';

  const runAfterLocal = () => {
    if (reqId !== currentRequestId) return;
    if (useAi && ctx) {
      // Synchronous 0ms fast-path when audio is already pre-decoded and AudioContext is running
      const { cacheKey } = buildAiVoiceParams(fallbackText, options);
      const instantBuffer = decodedBufferCache.get(cacheKey);
      if (instantBuffer && ctx.state === 'running') {
        startDecodedBufferNow(instantBuffer, reqId, options, ctx);
        return;
      }

      playWithAiVoice(fallbackText, reqId, options, ctx)
        .then((ok) => {
          if (!ok && reqId === currentRequestId) {
            options.onFallback?.();
            options.onNotice?.(
              'Kuota suara AI sementara penuh — memakai suara dwibahasa perangkat.'
            );
            speakWithBilingualBrowserVoice(fallbackText, reqId, options);
          }
        })
        .catch((err) => {
          if (reqId !== currentRequestId) return;
          if (err?.name === 'AbortError') return;
          options.onFallback?.();
          speakWithBilingualBrowserVoice(fallbackText, reqId, options);
        });
      return;
    }
    options.onFallback?.();
    speakWithBilingualBrowserVoice(fallbackText, reqId, options);
  };

  // Layer 1: Local MP3 (skip network if no static MP3 assets exist or already known missing)
  if (!audioPath || missingAudioFiles.has(audioPath) || typeof Audio === 'undefined') {
    runAfterLocal();
    return;
  }

  let handledMissing = false;
  const onMissing = () => {
    if (handledMissing || reqId !== currentRequestId) return;
    handledMissing = true;
    missingAudioFiles.add(audioPath);
    if (activeAudio) {
      try {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.onplaying = null;
        activeAudio.pause();
      } catch {
        // ignore
      }
      activeAudio = null;
    }
    runAfterLocal();
  };

  try {
    const audio = new Audio(audioPath);
    audio.preload = 'auto';
    activeAudio = audio;

    audio.onplaying = () => {
      if (reqId !== currentRequestId) return;
      options.onModeUsed?.('local');
      options.onStart?.();
    };
    audio.onended = () => {
      if (reqId !== currentRequestId) return;
      activeAudio = null;
      options.onEnd?.();
    };
    audio.onerror = onMissing;

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err: unknown) => {
        if ((err as { name?: string })?.name === 'AbortError' && reqId !== currentRequestId) return;
        onMissing();
      });
    }
  } catch {
    onMissing();
  }
}

export function speakText(text: string, options: PlayAudioOptions = {}): void {
  playAudio('', text, options);
}

export function playGentleChime(kind: 'success' | 'retry' | 'tap' | 'complete'): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playTone = (freq: number, startOffset: number, duration: number, gainPeak = 0.08) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (kind === 'tap') {
    playTone(523.25, 0, 0.1, 0.05);
  } else if (kind === 'success') {
    playTone(523.25, 0, 0.18, 0.07);
    playTone(659.25, 0.09, 0.24, 0.07);
  } else if (kind === 'retry') {
    playTone(349.23, 0, 0.16, 0.05);
    playTone(329.63, 0.08, 0.2, 0.045);
  } else if (kind === 'complete') {
    playTone(523.25, 0, 0.2, 0.07);
    playTone(659.25, 0.1, 0.2, 0.07);
    playTone(783.99, 0.2, 0.35, 0.08);
  }
}
