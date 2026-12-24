import { ARENA_GAMES_PART_1 } from './arenaGamesPart1';
import { ARENA_GAMES_PART_2 } from './arenaGamesPart2';
import type { ArenaGame, ArenaGameCategory } from '../types/arenaGames';

export const ARENA_GAMES: ArenaGame[] = [...ARENA_GAMES_PART_1, ...ARENA_GAMES_PART_2];

export const ARENA_GAME_CATEGORIES: Array<{
  id: 'all' | ArenaGameCategory;
  label: string;
}> = [
  { id: 'all', label: 'Semua' },
  { id: 'quiz', label: 'Tebak' },
  { id: 'counting', label: 'Hitung' },
  { id: 'sorting', label: 'Pilah' },
  { id: 'pattern', label: 'Pola' },
  { id: 'memory', label: 'Memori' },
  { id: 'action', label: 'Gerak' },
];

export const ARENA_CATEGORY_LABELS: Record<ArenaGameCategory, string> = {
  quiz: 'Tebak & Pilih',
  counting: 'Hitung Objek',
  sorting: 'Pilah 2 Keranjang',
  pattern: 'Lanjutkan Pola',
  memory: 'Memori Kembar',
  action: 'Gerak & Suara',
};
