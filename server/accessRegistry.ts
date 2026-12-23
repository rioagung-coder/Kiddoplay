import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type BuyerSource = 'meta_ads' | 'instagram_organic' | 'manual' | 'webhook';
export type BuyerStatus = 'active' | 'blocked';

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

interface RegistryFileData {
  version: 1;
  buyers: Record<string, BuyerRecord>;
}

const DEFAULT_REGISTRY_PATH = path.resolve(__dirname, '..', 'data', 'access-registry.json');
const DEFAULT_ADMIN_DEMO_WA = '6281225562268';
const DEFAULT_DEMO_PINS = ['202601', '123456'];

export const ALLOWED_SOURCES = new Set<BuyerSource>([
  'meta_ads',
  'instagram_organic',
  'manual',
  'webhook',
]);

export function getRegistryPath(): string {
  const custom = process.env.ACCESS_REGISTRY_PATH?.trim();
  return custom ? path.resolve(custom) : DEFAULT_REGISTRY_PATH;
}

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
  '123456',
  '654321',
  '202601',
]);

export function generateUniquePin(existingPinsToAvoid: string[] = []): string {
  const blocked = new Set([...DISALLOWED_GENERATED_PINS, ...getDemoPins(), ...existingPinsToAvoid]);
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

function readRegistry(): RegistryFileData {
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

function writeRegistry(data: RegistryFileData): void {
  const filePath = getRegistryPath();
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempPath, filePath);
}

export interface LoginVerificationResult {
  ok: boolean;
  status: number;
  code?: 'INVALID_WA' | 'INVALID_PIN' | 'BLOCKED' | 'NOT_REGISTERED' | 'WRONG_PIN';
  error?: string;
  whatsapp?: string;
  isDemoAdmin?: boolean;
  buyerName?: string;
}

export function verifyBuyerLogin(rawWhatsapp: string, rawPin: string): LoginVerificationResult {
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

  const data = readRegistry();
  const existing = data.buyers[whatsapp];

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
      existing.lastLoginAt = now;
      existing.loginCount = (existing.loginCount || 0) + 1;
      existing.updatedAt = now;
      data.buyers[whatsapp] = existing;
      writeRegistry(data);
      return {
        ok: true,
        status: 200,
        whatsapp,
        isDemoAdmin: false,
        buyerName: existing.name || undefined,
      };
    }
  }

  // Demo PINs are strictly restricted to the admin demo WhatsApp number.
  const adminDemoWa = getAdminDemoWhatsapp();
  if (whatsapp === adminDemoWa && getDemoPins().includes(pin)) {
    return {
      ok: true,
      status: 200,
      whatsapp,
      isDemoAdmin: true,
      buyerName: 'Admin Demo',
    };
  }

  if (!existing) {
    return {
      ok: false,
      status: 401,
      code: 'NOT_REGISTERED',
      error:
        'Nomor WhatsApp belum terdaftar. Pastikan memakai nomor saat pembelian atau hubungi Admin untuk aktivasi PIN.',
    };
  }

  return {
    ok: false,
    status: 401,
    code: 'WRONG_PIN',
    error: 'PIN Akses tidak cocok untuk nomor WhatsApp ini. Periksa kembali pesan WhatsApp dari Admin.',
  };
}

export function changeBuyerPin(
  rawWhatsapp: string,
  rawOldPin: string,
  rawNewPin: string
): { ok: boolean; status: number; error?: string; isDemoAdmin?: boolean } {
  const whatsapp = normalizeWhatsapp(rawWhatsapp);
  const oldPin = sanitizePin(rawOldPin);
  const newPin = sanitizePin(rawNewPin);

  if (!isValidWhatsapp(whatsapp)) {
    return { ok: false, status: 400, error: 'Nomor WhatsApp tidak valid.' };
  }
  if (oldPin.length !== 6 || newPin.length !== 6) {
    return { ok: false, status: 400, error: 'PIN lama dan PIN baru harus 6 digit angka.' };
  }

  const data = readRegistry();
  const existing = data.buyers[whatsapp];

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
  existing.pinSalt = digest.pinSalt;
  existing.pinHash = digest.pinHash;
  existing.isPinCustomChanged = true;
  existing.updatedAt = new Date().toISOString();
  data.buyers[whatsapp] = existing;
  writeRegistry(data);

  return { ok: true, status: 200 };
}

export interface BuyersListResult {
  stats: {
    total: number;
    active: number;
    blocked: number;
    loggedIn: number;
    bySource: Record<BuyerSource, number>;
  };
  buyers: PublicBuyerRecord[];
}

export function listBuyers(filters?: {
  q?: string;
  source?: string;
  status?: string;
}): BuyersListResult {
  const data = readRegistry();
  const all = Object.values(data.buyers).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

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
  const sourceFilter = filters?.source && ALLOWED_SOURCES.has(filters.source as BuyerSource)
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

export function createBuyer(input: UpsertBuyerInput): {
  ok: boolean;
  status: number;
  error?: string;
  buyer?: PublicBuyerRecord;
  generatedPin?: string;
  waMessage?: string;
  waLink?: string;
} {
  const whatsapp = normalizeWhatsapp(input.whatsapp);
  if (!isValidWhatsapp(whatsapp)) {
    return {
      ok: false,
      status: 400,
      error: 'Nomor WhatsApp tidak valid (minimal 10 digit angka, mis. 0812xxxxxxxx).',
    };
  }

  const data = readRegistry();
  if (data.buyers[whatsapp]) {
    return {
      ok: false,
      status: 409,
      error: `Nomor ${formatWhatsappLocal(whatsapp)} sudah terdaftar. Gunakan tombol Reset PIN jika ingin membuat PIN baru.`,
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

  data.buyers[whatsapp] = record;
  writeRegistry(data);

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

export function resetBuyerPin(
  rawWhatsapp: string,
  options?: { customPin?: string; appUrl?: string }
): {
  ok: boolean;
  status: number;
  error?: string;
  buyer?: PublicBuyerRecord;
  generatedPin?: string;
  waMessage?: string;
  waLink?: string;
} {
  const whatsapp = normalizeWhatsapp(rawWhatsapp);
  const data = readRegistry();
  const existing = data.buyers[whatsapp];
  if (!existing) {
    return { ok: false, status: 404, error: 'Pembeli tidak ditemukan.' };
  }

  const customPinDigits = sanitizePin(options?.customPin);
  if (options?.customPin && customPinDigits.length !== 6) {
    return { ok: false, status: 400, error: 'PIN baru harus tepat 6 digit angka.' };
  }

  const generatedPin = customPinDigits || generateUniquePin();
  const digest = createPinDigest(generatedPin);
  existing.pinSalt = digest.pinSalt;
  existing.pinHash = digest.pinHash;
  existing.isPinCustomChanged = false;
  existing.updatedAt = new Date().toISOString();
  data.buyers[whatsapp] = existing;
  writeRegistry(data);

  const { waMessage, waLink } = buildWhatsappMessage({
    whatsapp,
    pin: generatedPin,
    name: existing.name,
    appUrl: options?.appUrl,
  });

  return {
    ok: true,
    status: 200,
    buyer: toPublicBuyer(existing),
    generatedPin,
    waMessage,
    waLink,
  };
}

export function updateBuyer(
  rawWhatsapp: string,
  patch: {
    name?: unknown;
    source?: unknown;
    status?: unknown;
    note?: unknown;
  }
): { ok: boolean; status: number; error?: string; buyer?: PublicBuyerRecord } {
  const whatsapp = normalizeWhatsapp(rawWhatsapp);
  const data = readRegistry();
  const existing = data.buyers[whatsapp];
  if (!existing) {
    return { ok: false, status: 404, error: 'Pembeli tidak ditemukan.' };
  }

  if (typeof patch.name === 'string') {
    existing.name = patch.name.trim().slice(0, 80);
  }
  if (typeof patch.source === 'string' && ALLOWED_SOURCES.has(patch.source as BuyerSource)) {
    existing.source = patch.source as BuyerSource;
  }
  if (patch.status === 'active' || patch.status === 'blocked') {
    existing.status = patch.status;
  }
  if (typeof patch.note === 'string') {
    existing.note = patch.note.trim().slice(0, 240);
  }
  existing.updatedAt = new Date().toISOString();
  data.buyers[whatsapp] = existing;
  writeRegistry(data);

  return { ok: true, status: 200, buyer: toPublicBuyer(existing) };
}

export function deleteBuyer(rawWhatsapp: string): { ok: boolean; status: number; error?: string } {
  const whatsapp = normalizeWhatsapp(rawWhatsapp);
  const data = readRegistry();
  if (!data.buyers[whatsapp]) {
    return { ok: false, status: 404, error: 'Pembeli tidak ditemukan.' };
  }
  delete data.buyers[whatsapp];
  writeRegistry(data);
  return { ok: true, status: 200 };
}

function csvCell(value: string | number | null | undefined): string {
  const raw = String(value ?? '');
  // Neutralize CSV formula injection in Excel/Google Sheets
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportBuyersCsv(): string {
  const { buyers } = listBuyers();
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
