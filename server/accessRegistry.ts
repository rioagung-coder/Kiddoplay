import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Firestore } from '@google-cloud/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type BuyerSource = 'meta_ads' | 'instagram_organic' | 'manual' | 'webhook';
export type BuyerStatus = 'active' | 'blocked';
export type StorageMode = 'firestore' | 'supabase' | 'local_file';

export interface BuyerRecord {
  whatsapp: string;
  name: string;
  source: BuyerSource;
  status: BuyerStatus;
  pinSalt: string;
  pinHash: string;
  note: string;
  isPinCustomChanged: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
  loginCount: number;
}

export type PublicBuyerRecord = Omit<BuyerRecord, 'pinSalt' | 'pinHash'>;

export interface StorageInfo {
  mode: StorageMode;
  persistent: boolean;
  label: string;
  table?: string;
}

interface SupabaseBuyerRow {
  whatsapp: string;
  name: string | null;
  source: string;
  status: string;
  pin_salt: string;
  pin_hash: string;
  note: string | null;
  is_pin_custom_changed: boolean | null;
  created_at: string;
  updated_at: string;
  last_login_at: string | null;
  login_count: number | null;
}

interface RegistryFileData {
  version: 1;
  buyers: Record<string, BuyerRecord>;
}

const DEFAULT_REGISTRY_PATH = path.resolve(__dirname, '..', 'data', 'access-registry.json');
const DEFAULT_SUPABASE_TABLE = 'kiddoplay_buyers';
const DEFAULT_FIRESTORE_COLLECTION = 'kiddoplay_buyers';
const DEFAULT_ADMIN_DEMO_WA = '6281225562268';
const DEFAULT_DEMO_PINS = ['202601', '123456'];
const DEFAULT_UNIVERSAL_PIN = '112233';

export const ALLOWED_SOURCES = new Set<BuyerSource>([
  'meta_ads',
  'instagram_organic',
  'manual',
  'webhook',
]);

// ============================================================
// Google Cloud Firestore Configuration (uses Cloud Run ADC)
// ============================================================

let cachedFirestore: Firestore | null = null;
let cachedFirestoreKey = '';

function getFirestoreConfig(): {
  projectId?: string;
  databaseId: string;
  collection: string;
} | null {
  const databaseId = process.env.FIRESTORE_DATABASE_ID?.trim() || '';
  const enabledFlag = process.env.FIRESTORE_ENABLED?.trim().toLowerCase() === 'true';
  if (!databaseId && !enabledFlag) {
    return null;
  }
  const projectId =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.GOOGLE_CLOUD_PROJECT?.trim() ||
    process.env.GCLOUD_PROJECT?.trim() ||
    undefined;
  const rawCollection =
    process.env.FIRESTORE_BUYERS_COLLECTION?.trim() || DEFAULT_FIRESTORE_COLLECTION;
  const collection = /^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(rawCollection)
    ? rawCollection
    : DEFAULT_FIRESTORE_COLLECTION;
  return {
    projectId,
    databaseId: databaseId || '(default)',
    collection,
  };
}

function getFirestoreClient(): { db: Firestore; collection: string } | null {
  const cfg = getFirestoreConfig();
  if (!cfg) return null;
  const cacheKey = `${cfg.projectId || ''}:${cfg.databaseId}`;
  if (!cachedFirestore || cachedFirestoreKey !== cacheKey) {
    cachedFirestore = new Firestore({
      ...(cfg.projectId ? { projectId: cfg.projectId } : {}),
      databaseId: cfg.databaseId,
      ignoreUndefinedProperties: true,
    });
    cachedFirestoreKey = cacheKey;
  }
  return { db: cachedFirestore, collection: cfg.collection };
}

function mapFirestoreDocToBuyer(id: string, raw: Record<string, unknown>): BuyerRecord {
  return {
    whatsapp: typeof raw.whatsapp === 'string' && raw.whatsapp ? raw.whatsapp : id,
    name: typeof raw.name === 'string' ? raw.name : '',
    source: sanitizeSource(raw.source, 'manual'),
    status: raw.status === 'blocked' ? 'blocked' : 'active',
    pinSalt: String(raw.pinSalt ?? raw.pin_salt ?? ''),
    pinHash: String(raw.pinHash ?? raw.pin_hash ?? ''),
    note: typeof raw.note === 'string' ? raw.note : '',
    isPinCustomChanged: Boolean(raw.isPinCustomChanged ?? raw.is_pin_custom_changed),
    createdAt: String(raw.createdAt ?? raw.created_at ?? new Date().toISOString()),
    updatedAt: String(raw.updatedAt ?? raw.updated_at ?? new Date().toISOString()),
    lastLoginAt:
      typeof (raw.lastLoginAt ?? raw.last_login_at) === 'string'
        ? String(raw.lastLoginAt ?? raw.last_login_at)
        : null,
    loginCount:
      typeof raw.loginCount === 'number'
        ? raw.loginCount
        : typeof raw.login_count === 'number'
          ? raw.login_count
          : 0,
  };
}

// ============================================================
// Supabase Configuration (server-only, zero extra dependencies)
// ============================================================

function getSupabaseConfig(): {
  url: string;
  secretKey: string;
  table: string;
} | null {
  const url = (process.env.SUPABASE_URL?.trim() || '').replace(/\/+$/, '');
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    '';
  if (!url || !secretKey) {
    return null;
  }
  const rawTable = process.env.SUPABASE_BUYERS_TABLE?.trim() || DEFAULT_SUPABASE_TABLE;
  const table = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(rawTable) ? rawTable : DEFAULT_SUPABASE_TABLE;
  return { url, secretKey, table };
}

export function getStorageInfo(): StorageInfo {
  const fsCfg = getFirestoreConfig();
  if (fsCfg) {
    return {
      mode: 'firestore',
      persistent: true,
      label: `Google Cloud Firestore (${fsCfg.databaseId})`,
      table: fsCfg.collection,
    };
  }
  const supa = getSupabaseConfig();
  if (supa) {
    return {
      mode: 'supabase',
      persistent: true,
      label: 'Supabase PostgreSQL (Permanen)',
      table: supa.table,
    };
  }
  return {
    mode: 'local_file',
    persistent: false,
    label: 'File Lokal JSON (Sementara)',
  };
}

function buildSupabaseHeaders(secretKey: string, extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: secretKey,
    'Content-Type': 'application/json',
    ...extra,
  };
  // Legacy service_role keys are JWTs (start with "eyJ") and should be sent in Authorization too.
  // New opaque sb_secret_... keys must only be sent in the apikey header.
  if (secretKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${secretKey}`;
  }
  return headers;
}

class SupabaseHttpError extends Error {
  status: number;
  body: string;
  code?: string;

  constructor(status: number, body: string, code?: string) {
    super(`Supabase HTTP ${status}: ${body}`);
    this.status = status;
    this.body = body;
    this.code = code;
  }
}

async function supabaseFetch<T>(
  queryPath: string,
  options: {
    method?: string;
    body?: unknown;
    prefer?: string;
  } = {}
): Promise<T> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    throw new Error('Supabase environment variables are not configured.');
  }

  const endpoint = `${cfg.url}/rest/v1/${cfg.table}${queryPath}`;
  const headers = buildSupabaseHeaders(
    cfg.secretKey,
    options.prefer ? { Prefer: options.prefer } : undefined
  );

  const res = await fetch(endpoint, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: AbortSignal.timeout(10_000),
  });

  const text = await res.text();
  if (!res.ok) {
    let pgCode: string | undefined;
    try {
      const parsed = JSON.parse(text) as { code?: string };
      pgCode = parsed?.code;
    } catch {
      // Ignore non-JSON error body
    }
    throw new SupabaseHttpError(res.status, text, pgCode);
  }

  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

function mapRowToBuyer(row: SupabaseBuyerRow): BuyerRecord {
  return {
    whatsapp: row.whatsapp,
    name: row.name ?? '',
    source: sanitizeSource(row.source, 'manual'),
    status: row.status === 'blocked' ? 'blocked' : 'active',
    pinSalt: row.pin_salt,
    pinHash: row.pin_hash,
    note: row.note ?? '',
    isPinCustomChanged: Boolean(row.is_pin_custom_changed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastLoginAt: row.last_login_at ?? null,
    loginCount: typeof row.login_count === 'number' ? row.login_count : 0,
  };
}

function mapBuyerToRow(record: BuyerRecord): SupabaseBuyerRow {
  return {
    whatsapp: record.whatsapp,
    name: record.name,
    source: record.source,
    status: record.status,
    pin_salt: record.pinSalt,
    pin_hash: record.pinHash,
    note: record.note,
    is_pin_custom_changed: record.isPinCustomChanged,
    created_at: record.createdAt,
    updated_at: record.updatedAt,
    last_login_at: record.lastLoginAt,
    login_count: record.loginCount,
  };
}

// ============================================================
// Local JSON Fallback (dev / testing when Supabase is unset)
// ============================================================

export function getRegistryPath(): string {
  const custom = process.env.ACCESS_REGISTRY_PATH?.trim();
  return custom ? path.resolve(custom) : DEFAULT_REGISTRY_PATH;
}

function readLocalRegistry(): RegistryFileData {
  const filePath = getRegistryPath();
  if (!fs.existsSync(filePath)) {
    return { version: 1, buyers: {} };
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<RegistryFileData>;
    if (!parsed || typeof parsed !== 'object' || !parsed.buyers || typeof parsed.buyers !== 'object') {
      return { version: 1, buyers: {} };
    }
    return { version: 1, buyers: parsed.buyers as Record<string, BuyerRecord> };
  } catch (err) {
    console.error('Failed to read access registry:', (err as Error)?.message ?? err);
    return { version: 1, buyers: {} };
  }
}

function writeLocalRegistry(data: RegistryFileData): void {
  const filePath = getRegistryPath();
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempPath, filePath);
}

// Unified storage primitives
async function getBuyerByWa(whatsapp: string): Promise<BuyerRecord | null> {
  const fsClient = getFirestoreClient();
  if (fsClient) {
    const snap = await fsClient.db.collection(fsClient.collection).doc(whatsapp).get();
    if (!snap.exists) return null;
    const data = snap.data();
    return data ? mapFirestoreDocToBuyer(snap.id, data as Record<string, unknown>) : null;
  }
  if (getSupabaseConfig()) {
    const rows = await supabaseFetch<SupabaseBuyerRow[]>(
      `?whatsapp=eq.${encodeURIComponent(whatsapp)}&select=*&limit=1`
    );
    return rows.length > 0 ? mapRowToBuyer(rows[0]) : null;
  }
  const data = readLocalRegistry();
  return data.buyers[whatsapp] ?? null;
}

async function getAllBuyers(): Promise<BuyerRecord[]> {
  const fsClient = getFirestoreClient();
  if (fsClient) {
    const snapshot = await fsClient.db.collection(fsClient.collection).get();
    return snapshot.docs
      .map((doc) => mapFirestoreDocToBuyer(doc.id, doc.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  if (getSupabaseConfig()) {
    const rows = await supabaseFetch<SupabaseBuyerRow[]>(
      '?select=*&order=created_at.desc'
    );
    return rows.map(mapRowToBuyer);
  }
  const data = readLocalRegistry();
  return Object.values(data.buyers).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function insertBuyerRecord(record: BuyerRecord): Promise<{ ok: boolean; duplicate?: boolean }> {
  const fsClient = getFirestoreClient();
  if (fsClient) {
    try {
      await fsClient.db.collection(fsClient.collection).doc(record.whatsapp).create({
        whatsapp: record.whatsapp,
        name: record.name,
        source: record.source,
        status: record.status,
        pinSalt: record.pinSalt,
        pinHash: record.pinHash,
        note: record.note,
        isPinCustomChanged: record.isPinCustomChanged,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
        lastLoginAt: record.lastLoginAt,
        loginCount: record.loginCount,
      });
      return { ok: true };
    } catch (err) {
      const code = (err as { code?: number | string })?.code;
      if (code === 6 || code === '6' || code === 'ALREADY_EXISTS') {
        return { ok: false, duplicate: true };
      }
      throw err;
    }
  }
  if (getSupabaseConfig()) {
    try {
      await supabaseFetch<SupabaseBuyerRow[]>('', {
        method: 'POST',
        body: mapBuyerToRow(record),
        prefer: 'return=minimal',
      });
      return { ok: true };
    } catch (err) {
      if (err instanceof SupabaseHttpError && (err.status === 409 || err.code === '23505')) {
        return { ok: false, duplicate: true };
      }
      throw err;
    }
  }
  const data = readLocalRegistry();
  if (data.buyers[record.whatsapp]) {
    return { ok: false, duplicate: true };
  }
  data.buyers[record.whatsapp] = record;
  writeLocalRegistry(data);
  return { ok: true };
}

async function patchBuyerRecord(
  whatsapp: string,
  patch: Partial<BuyerRecord>
): Promise<BuyerRecord | null> {
  const fsClient = getFirestoreClient();
  if (fsClient) {
    const docRef = fsClient.db.collection(fsClient.collection).doc(whatsapp);
    const snap = await docRef.get();
    if (!snap.exists) return null;
    const existing = mapFirestoreDocToBuyer(snap.id, (snap.data() || {}) as Record<string, unknown>);
    const updated: BuyerRecord = { ...existing, ...patch };
    await docRef.set(updated, { merge: true });
    return updated;
  }
  if (getSupabaseConfig()) {
    const body: Record<string, unknown> = {};
    if (patch.name !== undefined) body.name = patch.name;
    if (patch.source !== undefined) body.source = patch.source;
    if (patch.status !== undefined) body.status = patch.status;
    if (patch.pinSalt !== undefined) body.pin_salt = patch.pinSalt;
    if (patch.pinHash !== undefined) body.pin_hash = patch.pinHash;
    if (patch.note !== undefined) body.note = patch.note;
    if (patch.isPinCustomChanged !== undefined) body.is_pin_custom_changed = patch.isPinCustomChanged;
    if (patch.updatedAt !== undefined) body.updated_at = patch.updatedAt;
    if (patch.lastLoginAt !== undefined) body.last_login_at = patch.lastLoginAt;
    if (patch.loginCount !== undefined) body.login_count = patch.loginCount;

    const rows = await supabaseFetch<SupabaseBuyerRow[]>(
      `?whatsapp=eq.${encodeURIComponent(whatsapp)}&select=*`,
      {
        method: 'PATCH',
        body,
        prefer: 'return=representation',
      }
    );
    return rows.length > 0 ? mapRowToBuyer(rows[0]) : null;
  }

  const data = readLocalRegistry();
  const existing = data.buyers[whatsapp];
  if (!existing) return null;
  const updated: BuyerRecord = { ...existing, ...patch };
  data.buyers[whatsapp] = updated;
  writeLocalRegistry(data);
  return updated;
}

async function removeBuyerRecord(whatsapp: string): Promise<boolean> {
  const fsClient = getFirestoreClient();
  if (fsClient) {
    const docRef = fsClient.db.collection(fsClient.collection).doc(whatsapp);
    const snap = await docRef.get();
    if (!snap.exists) return false;
    await docRef.delete();
    return true;
  }
  if (getSupabaseConfig()) {
    const rows = await supabaseFetch<SupabaseBuyerRow[]>(
      `?whatsapp=eq.${encodeURIComponent(whatsapp)}&select=whatsapp`,
      {
        method: 'DELETE',
        prefer: 'return=representation',
      }
    );
    return rows.length > 0;
  }

  const data = readLocalRegistry();
  if (!data.buyers[whatsapp]) return false;
  delete data.buyers[whatsapp];
  writeLocalRegistry(data);
  return true;
}

// ============================================================
// Normalization, Hashing, and Message Formatting Helpers
// ============================================================

export function normalizeWhatsapp(raw: string): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function isValidWhatsapp(normalized: string): boolean {
  return /^\d{10,16}$/.test(normalized);
}

export function formatWhatsappLocal(normalized: string): string {
  const digits = normalizeWhatsapp(normalized);
  if (digits.startsWith('62')) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function getAdminDemoWhatsapp(): string {
  const configured = process.env.ADMIN_DEMO_WA?.trim();
  return normalizeWhatsapp(configured || DEFAULT_ADMIN_DEMO_WA);
}

export function getDemoPins(): string[] {
  const raw = process.env.DEMO_PINS?.trim();
  if (!raw) return DEFAULT_DEMO_PINS;
  const parsed = raw
    .split(',')
    .map((item) => item.replace(/\D/g, ''))
    .filter((item) => item.length === 6);
  return parsed.length > 0 ? parsed : DEFAULT_DEMO_PINS;
}

export function getUniversalPin(): string {
  const raw = process.env.UNIVERSAL_PIN;
  if (raw === undefined) return DEFAULT_UNIVERSAL_PIN;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === 'off' || trimmed === 'none' || trimmed === 'false') {
    return '';
  }
  const digits = trimmed.replace(/\D/g, '');
  return digits.length === 6 ? digits : '';
}

export function sanitizeSource(raw: unknown, fallback: BuyerSource = 'manual'): BuyerSource {
  if (typeof raw === 'string' && ALLOWED_SOURCES.has(raw as BuyerSource)) {
    return raw as BuyerSource;
  }
  return fallback;
}

export function sanitizePin(raw: unknown): string {
  if (typeof raw !== 'string' && typeof raw !== 'number') return '';
  return String(raw).replace(/\D/g, '');
}

const DISALLOWED_GENERATED_PINS = new Set([
  '000000',
  '111111',
  '222222',
  '333333',
  '444444',
  '555555',
  '666666',
  '777777',
  '888888',
  '999999',
  '112233',
  '123456',
  '654321',
  '202601',
]);

export function generateUniquePin(existingPinsToAvoid: string[] = []): string {
  const universalPin = getUniversalPin();
  const blocked = new Set([
    ...DISALLOWED_GENERATED_PINS,
    ...getDemoPins(),
    ...(universalPin ? [universalPin] : []),
    ...existingPinsToAvoid,
  ]);
  for (let i = 0; i < 40; i++) {
    const candidate = String(crypto.randomInt(100000, 1000000));
    if (!blocked.has(candidate)) {
      return candidate;
    }
  }
  return String(crypto.randomInt(100000, 1000000));
}

function hashPin(pin: string, salt: string): string {
  return crypto.scryptSync(pin, salt, 32).toString('hex');
}

export function createPinDigest(pin: string): { pinSalt: string; pinHash: string } {
  const pinSalt = crypto.randomBytes(16).toString('hex');
  const pinHash = hashPin(pin, pinSalt);
  return { pinSalt, pinHash };
}

export function verifyPinDigest(pin: string, pinSalt: string, pinHash: string): boolean {
  if (!pin || !pinSalt || !pinHash) return false;
  const computed = Buffer.from(hashPin(pin, pinSalt), 'hex');
  const stored = Buffer.from(pinHash, 'hex');
  if (computed.length !== stored.length) return false;
  return crypto.timingSafeEqual(computed, stored);
}

export function toPublicBuyer(record: BuyerRecord): PublicBuyerRecord {
  const { pinSalt: _salt, pinHash: _hash, ...rest } = record;
  return rest;
}

export function buildWhatsappMessage(options: {
  whatsapp: string;
  pin: string;
  name?: string;
  appUrl?: string;
}): { waMessage: string; waLink: string } {
  const canonicalWa = normalizeWhatsapp(options.whatsapp);
  const displayWa = formatWhatsappLocal(canonicalWa);
  const greetingName = options.name?.trim() ? ` ${options.name.trim()}` : '';
  const appUrl = options.appUrl?.trim() || process.env.APP_URL?.trim() || '';

  const lines = [
    `Halo${greetingName}! Terima kasih sudah membeli akses *Kiddo Play* 🌞`,
    '',
    'Berikut detail akses pribadi Anda (jangan dibagikan ke orang lain ya):',
    `• Nomor WhatsApp: *${displayWa}*`,
    `• PIN Akses (6 digit): *${options.pin}*`,
  ];

  if (appUrl) {
    lines.push(`• Link Aplikasi: ${appUrl}`);
  }

  lines.push(
    '',
    'Cara masuk:',
    '1. Buka aplikasi Kiddo Play',
    '2. Masukkan nomor WhatsApp di atas & PIN Akses 6 digit Anda',
    '3. Klik *Masuk & Buka Akses*',
    '',
    'Selamat bermain & tumbuh ceria bersama si kecil! 💛'
  );

  const waMessage = lines.join('\n');
  const waLink = `https://wa.me/${canonicalWa}?text=${encodeURIComponent(waMessage)}`;
  return { waMessage, waLink };
}

// ============================================================
// Public Business Operations (async, works on Supabase & Local)
// ============================================================

export interface LoginVerificationResult {
  ok: boolean;
  status: number;
  code?: 'INVALID_WA' | 'INVALID_PIN' | 'BLOCKED' | 'NOT_REGISTERED' | 'WRONG_PIN';
  error?: string;
  whatsapp?: string;
  isDemoAdmin?: boolean;
  isUniversalPin?: boolean;
  buyerName?: string;
}

export async function verifyBuyerLogin(
  rawWhatsapp: string,
  rawPin: string
): Promise<LoginVerificationResult> {
  const whatsapp = normalizeWhatsapp(rawWhatsapp);
  const pin = sanitizePin(rawPin);

  if (!isValidWhatsapp(whatsapp)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_WA',
      error: 'Nomor WhatsApp minimal 10 digit angka ya (contoh: 0812xxxxxxxx).',
    };
  }
  if (pin.length !== 6) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_PIN',
      error: 'PIN Akses harus terdiri dari 6 digit angka.',
    };
  }

  const existing = await getBuyerByWa(whatsapp);

  if (existing) {
    if (existing.status === 'blocked') {
      return {
        ok: false,
        status: 403,
        code: 'BLOCKED',
        error: 'Akses untuk nomor WhatsApp ini sedang dinonaktifkan. Silakan hubungi Admin Kiddo Play.',
      };
    }
    const matches = verifyPinDigest(pin, existing.pinSalt, existing.pinHash);
    if (matches) {
      const now = new Date().toISOString();
      await patchBuyerRecord(whatsapp, {
        lastLoginAt: now,
        loginCount: (existing.loginCount || 0) + 1,
        updatedAt: now,
      });
      return {
        ok: true,
        status: 200,
        whatsapp,
        isDemoAdmin: false,
        isUniversalPin: false,
        buyerName: existing.name || undefined,
      };
    }
  }

  // Universal PIN lets any valid non-blocked WhatsApp number log in.
  const universalPin = getUniversalPin();
  if (universalPin && pin === universalPin) {
    if (existing) {
      const now = new Date().toISOString();
      await patchBuyerRecord(whatsapp, {
        lastLoginAt: now,
        loginCount: (existing.loginCount || 0) + 1,
        updatedAt: now,
      });
    }
    return {
      ok: true,
      status: 200,
      whatsapp,
      isDemoAdmin: false,
      isUniversalPin: true,
      buyerName: existing?.name || undefined,
    };
  }

  // Demo PINs are strictly restricted to the admin demo WhatsApp number.
  const adminDemoWa = getAdminDemoWhatsapp();
  if (whatsapp === adminDemoWa && getDemoPins().includes(pin)) {
    return {
      ok: true,
      status: 200,
      whatsapp,
      isDemoAdmin: true,
      isUniversalPin: false,
      buyerName: 'Admin Demo',
    };
  }

  if (!existing) {
    return {
      ok: false,
      status: 401,
      code: 'NOT_REGISTERED',
      error:
        'Nomor WhatsApp atau PIN Akses belum sesuai. Periksa kembali PIN Anda atau hubungi Admin.',
    };
  }

  return {
    ok: false,
    status: 401,
    code: 'WRONG_PIN',
    error: 'PIN Akses tidak cocok untuk nomor WhatsApp ini. Periksa kembali pesan WhatsApp dari Admin.',
  };
}

export async function changeBuyerPin(
  rawWhatsapp: string,
  rawOldPin: string,
  rawNewPin: string
): Promise<{ ok: boolean; status: number; error?: string; isDemoAdmin?: boolean }> {
  const whatsapp = normalizeWhatsapp(rawWhatsapp);
  const oldPin = sanitizePin(rawOldPin);
  const newPin = sanitizePin(rawNewPin);

  if (!isValidWhatsapp(whatsapp)) {
    return { ok: false, status: 400, error: 'Nomor WhatsApp tidak valid.' };
  }
  if (oldPin.length !== 6 || newPin.length !== 6) {
    return { ok: false, status: 400, error: 'PIN lama dan PIN baru harus 6 digit angka.' };
  }

  const existing = await getBuyerByWa(whatsapp);

  if (!existing) {
    if (whatsapp === getAdminDemoWhatsapp() && getDemoPins().includes(oldPin)) {
      return {
        ok: false,
        status: 400,
        isDemoAdmin: true,
        error:
          'Nomor ini sedang memakai PIN demo admin. Daftarkan nomor tersebut di Panel Admin (/admin) jika ingin memakai PIN khusus.',
      };
    }
    return { ok: false, status: 404, error: 'Nomor WhatsApp tidak ditemukan di daftar pembeli.' };
  }

  if (existing.status === 'blocked') {
    return { ok: false, status: 403, error: 'Akses nomor WhatsApp ini sedang dinonaktifkan.' };
  }

  if (!verifyPinDigest(oldPin, existing.pinSalt, existing.pinHash)) {
    return { ok: false, status: 401, error: 'PIN lama belum cocok. Periksa kembali ya.' };
  }

  const digest = createPinDigest(newPin);
  await patchBuyerRecord(whatsapp, {
    pinSalt: digest.pinSalt,
    pinHash: digest.pinHash,
    isPinCustomChanged: true,
    updatedAt: new Date().toISOString(),
  });

  return { ok: true, status: 200 };
}

export interface BuyersListResult {
  storage: StorageInfo;
  stats: {
    total: number;
    active: number;
    blocked: number;
    loggedIn: number;
    bySource: Record<BuyerSource, number>;
  };
  buyers: PublicBuyerRecord[];
}

export async function listBuyers(filters?: {
  q?: string;
  source?: string;
  status?: string;
}): Promise<BuyersListResult> {
  const all = await getAllBuyers();

  const bySource: Record<BuyerSource, number> = {
    meta_ads: 0,
    instagram_organic: 0,
    manual: 0,
    webhook: 0,
  };
  let active = 0;
  let blocked = 0;
  let loggedIn = 0;

  for (const record of all) {
    if (record.status === 'active') active++;
    else blocked++;
    if (record.lastLoginAt) loggedIn++;
    bySource[record.source] = (bySource[record.source] || 0) + 1;
  }

  const q = (filters?.q || '').trim().toLowerCase();
  const normalizedQ = normalizeWhatsapp(q);
  const sourceFilter =
    filters?.source && ALLOWED_SOURCES.has(filters.source as BuyerSource)
      ? (filters.source as BuyerSource)
      : '';
  const statusFilter =
    filters?.status === 'active' || filters?.status === 'blocked' ? filters.status : '';

  const filtered = all.filter((record) => {
    if (sourceFilter && record.source !== sourceFilter) return false;
    if (statusFilter && record.status !== statusFilter) return false;
    if (q) {
      const localWa = formatWhatsappLocal(record.whatsapp);
      const matchWa =
        record.whatsapp.includes(q) ||
        localWa.includes(q) ||
        (normalizedQ.length >= 4 && record.whatsapp.includes(normalizedQ));
      const matchName = record.name.toLowerCase().includes(q);
      const matchNote = record.note.toLowerCase().includes(q);
      if (!matchWa && !matchName && !matchNote) return false;
    }
    return true;
  });

  return {
    storage: getStorageInfo(),
    stats: {
      total: all.length,
      active,
      blocked,
      loggedIn,
      bySource,
    },
    buyers: filtered.map(toPublicBuyer),
  };
}

export interface UpsertBuyerInput {
  whatsapp: string;
  name?: string;
  source?: BuyerSource;
  customPin?: string;
  note?: string;
  appUrl?: string;
}

export async function createBuyer(input: UpsertBuyerInput): Promise<{
  ok: boolean;
  status: number;
  error?: string;
  buyer?: PublicBuyerRecord;
  generatedPin?: string;
  waMessage?: string;
  waLink?: string;
}> {
  const whatsapp = normalizeWhatsapp(input.whatsapp);
  if (!isValidWhatsapp(whatsapp)) {
    return {
      ok: false,
      status: 400,
      error: 'Nomor WhatsApp tidak valid (minimal 10 digit angka, mis. 0812xxxxxxxx).',
    };
  }

  const customPinDigits = sanitizePin(input.customPin);
  if (input.customPin && customPinDigits.length !== 6) {
    return {
      ok: false,
      status: 400,
      error: 'PIN manual harus terdiri dari tepat 6 digit angka.',
    };
  }

  const generatedPin = customPinDigits || generateUniquePin();
  const digest = createPinDigest(generatedPin);
  const now = new Date().toISOString();

  const record: BuyerRecord = {
    whatsapp,
    name: String(input.name ?? '').trim().slice(0, 80),
    source: sanitizeSource(input.source, 'meta_ads'),
    status: 'active',
    pinSalt: digest.pinSalt,
    pinHash: digest.pinHash,
    note: String(input.note ?? '').trim().slice(0, 240),
    isPinCustomChanged: false,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
    loginCount: 0,
  };

  const inserted = await insertBuyerRecord(record);
  if (!inserted.ok && inserted.duplicate) {
    return {
      ok: false,
      status: 409,
      error: `Nomor ${formatWhatsappLocal(whatsapp)} sudah terdaftar. Gunakan tombol Reset PIN jika ingin membuat PIN baru.`,
    };
  }

  const { waMessage, waLink } = buildWhatsappMessage({
    whatsapp,
    pin: generatedPin,
    name: record.name,
    appUrl: input.appUrl,
  });

  return {
    ok: true,
    status: 201,
    buyer: toPublicBuyer(record),
    generatedPin,
    waMessage,
    waLink,
  };
}

export async function resetBuyerPin(
  rawWhatsapp: string,
  options?: { customPin?: string; appUrl?: string }
): Promise<{
  ok: boolean;
  status: number;
  error?: string;
  buyer?: PublicBuyerRecord;
  generatedPin?: string;
  waMessage?: string;
  waLink?: string;
}> {
  const whatsapp = normalizeWhatsapp(rawWhatsapp);
  if (!isValidWhatsapp(whatsapp)) {
    return { ok: false, status: 400, error: 'Nomor WhatsApp tidak valid.' };
  }
  const customPinDigits = sanitizePin(options?.customPin);
  if (options?.customPin && customPinDigits.length !== 6) {
    return { ok: false, status: 400, error: 'PIN baru harus tepat 6 digit angka.' };
  }

  const generatedPin = customPinDigits || generateUniquePin();
  const digest = createPinDigest(generatedPin);
  const updated = await patchBuyerRecord(whatsapp, {
    pinSalt: digest.pinSalt,
    pinHash: digest.pinHash,
    isPinCustomChanged: false,
    updatedAt: new Date().toISOString(),
  });

  if (!updated) {
    return { ok: false, status: 404, error: 'Pembeli tidak ditemukan.' };
  }

  const { waMessage, waLink } = buildWhatsappMessage({
    whatsapp,
    pin: generatedPin,
    name: updated.name,
    appUrl: options?.appUrl,
  });

  return {
    ok: true,
    status: 200,
    buyer: toPublicBuyer(updated),
    generatedPin,
    waMessage,
    waLink,
  };
}

export async function updateBuyer(
  rawWhatsapp: string,
  patch: {
    name?: unknown;
    source?: unknown;
    status?: unknown;
    note?: unknown;
  }
): Promise<{ ok: boolean; status: number; error?: string; buyer?: PublicBuyerRecord }> {
  const whatsapp = normalizeWhatsapp(rawWhatsapp);
  if (!isValidWhatsapp(whatsapp)) {
    return { ok: false, status: 400, error: 'Nomor WhatsApp tidak valid.' };
  }
  const cleanPatch: Partial<BuyerRecord> = {
    updatedAt: new Date().toISOString(),
  };

  if (typeof patch.name === 'string') {
    cleanPatch.name = patch.name.trim().slice(0, 80);
  }
  if (typeof patch.source === 'string' && ALLOWED_SOURCES.has(patch.source as BuyerSource)) {
    cleanPatch.source = patch.source as BuyerSource;
  }
  if (patch.status === 'active' || patch.status === 'blocked') {
    cleanPatch.status = patch.status;
  }
  if (typeof patch.note === 'string') {
    cleanPatch.note = patch.note.trim().slice(0, 240);
  }

  const updated = await patchBuyerRecord(whatsapp, cleanPatch);
  if (!updated) {
    return { ok: false, status: 404, error: 'Pembeli tidak ditemukan.' };
  }

  return { ok: true, status: 200, buyer: toPublicBuyer(updated) };
}

export async function deleteBuyer(
  rawWhatsapp: string
): Promise<{ ok: boolean; status: number; error?: string }> {
  const whatsapp = normalizeWhatsapp(rawWhatsapp);
  if (!isValidWhatsapp(whatsapp)) {
    return { ok: false, status: 400, error: 'Nomor WhatsApp tidak valid.' };
  }
  const removed = await removeBuyerRecord(whatsapp);
  if (!removed) {
    return { ok: false, status: 404, error: 'Pembeli tidak ditemukan.' };
  }
  return { ok: true, status: 200 };
}

function csvCell(value: string | number | null | undefined): string {
  const raw = String(value ?? '');
  // Neutralize CSV formula injection in Excel/Google Sheets
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function exportBuyersCsv(): Promise<string> {
  const { buyers } = await listBuyers();
  const header = [
    'whatsapp_canonical',
    'whatsapp_local',
    'nama',
    'sumber',
    'status',
    'jumlah_login',
    'login_terakhir',
    'dibuat_pada',
    'catatan',
  ].join(',');

  const rows = buyers.map((b) =>
    [
      csvCell(b.whatsapp),
      csvCell(formatWhatsappLocal(b.whatsapp)),
      csvCell(b.name),
      csvCell(b.source),
      csvCell(b.status),
      csvCell(b.loginCount),
      csvCell(b.lastLoginAt ?? ''),
      csvCell(b.createdAt),
      csvCell(b.note),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}
