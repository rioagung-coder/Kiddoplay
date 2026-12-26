import { AppState, ArenaTimeLimit, ChatMessage, CurriculumType } from '../types';

export const STORAGE_KEY = 'kiddo_play_state_v1';
export const CHAT_STORAGE_KEY = 'kiddo_play_chat_history_v1';
const CHAT_HISTORY_MAX = 40;
export const DEMO_ACCESS_CODE = 'KIDDOPLAY2026';
export const PRICE_TEXT = 'Rp 99.000';
export const FREE_DAYS_LIMIT = 3;

export const CHECKOUT_PLACEHOLDER_URL = 'https://kiddo-play.orderhero.id/form/form-order-kiddo-play';
export const WHATSAPP_ORDER_PLACEHOLDER = 'https://wa.me/6281234567890?text=Halo%20Admin%20Kiddo%20Play%2C%20saya%20mau%20beli%20PIN%20Akses%20Selamanya%20(Rp%2099.000)';
export const BONUS_EBOOK_URL = 'https://drive.google.com/drive/folders/1lfrSV7ppTmn_MqAbkZZmAWrVPnt6hMu0?usp=drive_link';

export const DEFAULT_STATE: AppState = {
  profile: null,
  completedActivities: [],
  checkedMilestoneIds: [],
  isPremium: false,
  whatsappNumber: '',
  userPin: '',
  selectedDay: 1,
  arenaTimeLimitMinutes: 10,
};

function sanitizeTimeLimit(val: unknown): ArenaTimeLimit {
  if (val === 5 || val === 10 || val === 15) return val;
  return 10;
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      profile: parsed.profile ?? null,
      completedActivities: Array.isArray(parsed.completedActivities)
        ? parsed.completedActivities
        : [],
      checkedMilestoneIds: Array.isArray(parsed.checkedMilestoneIds)
        ? parsed.checkedMilestoneIds
        : [],
      isPremium: Boolean(parsed.isPremium),
      whatsappNumber: typeof parsed.whatsappNumber === 'string' ? parsed.whatsappNumber : '',
      userPin: typeof parsed.userPin === 'string' ? parsed.userPin : '',
      selectedDay:
        typeof parsed.selectedDay === 'number' && Number.isFinite(parsed.selectedDay)
          ? Math.min(30, Math.max(1, Math.floor(parsed.selectedDay)))
          : 1,
      arenaTimeLimitMinutes: sanitizeTimeLimit(parsed.arenaTimeLimitMinutes),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan jika penyimpanan penuh atau tidak tersedia
  }
}

export function loadChatHistory(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ChatMessage =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof item.id === 'string' &&
          (item.role === 'user' || item.role === 'model') &&
          typeof item.text === 'string' &&
          item.text.trim().length > 0 &&
          typeof item.createdAt === 'string'
      )
      .slice(-CHAT_HISTORY_MAX);
  } catch {
    return [];
  }
}

export function saveChatHistory(messages: ChatMessage[]): void {
  try {
    const valid = messages.filter((m) => m.text.trim().length > 0).slice(-CHAT_HISTORY_MAX);
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(valid));
  } catch {
    // Abaikan jika penyimpanan penuh atau tidak tersedia
  }
}

export function clearChatHistory(): void {
  try {
    localStorage.removeItem(CHAT_STORAGE_KEY);
  } catch {
    // Abaikan jika penyimpanan tidak tersedia
  }
}

export function maskWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 7) return digits || 'Belum terdaftar';
  const head = digits.slice(0, 4);
  const tail = digits.slice(-2);
  const middleLen = Math.max(3, digits.length - 6);
  return `${head}${'•'.repeat(middleLen)}${tail}`;
}

export function formatWhatsappLocal(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('62')) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeeklyMinutes(state: AppState): number {
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 6);
  const weekAgoIso = `${weekAgo.getFullYear()}-${String(weekAgo.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(weekAgo.getDate()).padStart(2, '0')}`;

  return state.completedActivities
    .filter((entry) => entry.completedAt >= weekAgoIso)
    .reduce((sum, entry) => sum + entry.duration, 0);
}

export function getStreakDays(state: AppState): number {
  if (state.completedActivities.length === 0) return 0;

  const uniqueDates = new Set(state.completedActivities.map((c) => c.completedAt));
  const uniqueDayNumbers = new Set(state.completedActivities.map((c) => c.dayNumber));

  const now = new Date();
  let calendarStreak = 0;
  for (let i = 0; i < 365; i++) {
    const check = new Date(now);
    check.setDate(now.getDate() - i);
    const iso = `${check.getFullYear()}-${String(check.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(check.getDate()).padStart(2, '0')}`;
    if (uniqueDates.has(iso)) {
      calendarStreak++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }

  return Math.max(calendarStreak, uniqueDayNumbers.size);
}

export function formatDurationIndo(totalMinutes: number): string {
  if (totalMinutes < 60) {
    return `${totalMinutes} menit`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (mins === 0) return `${hours} jam`;
  return `${hours} jam ${mins} mnt`;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getAgeLabel(ageGroup: 'batita' | 'prasekolah'): string {
  return ageGroup === 'batita' ? 'Batita (1–3 th)' : 'Pra-Sekolah (3–5 th)';
}

export function getGreetingTime(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export function getCurriculumStyle(curriculum: CurriculumType): {
  bg: string;
  text: string;
  border: string;
  chartColor: string;
} {
  switch (curriculum) {
    case 'Montessori':
      return {
        bg: 'bg-[#E6F4F1]',
        text: 'text-[#1E756B]',
        border: 'border-[#C2E3DC]',
        chartColor: '#2A9D8F',
      };
    case 'Reggio Emilia':
      return {
        bg: 'bg-[#FEF1E4]',
        text: 'text-[#B25E21]',
        border: 'border-[#F5D3B3]',
        chartColor: '#F4A261',
      };
    case 'EYFS':
      return {
        bg: 'bg-[#FCF5DE]',
        text: 'text-[#7F6111]',
        border: 'border-[#EFE0A8]',
        chartColor: '#E9C46A',
      };
  }
}
