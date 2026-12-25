import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Grid2x2,
  Hash,
  Layers,
  MessageCircleQuestion,
  PersonStanding,
  Puzzle,
  Search,
  Shuffle,
} from 'lucide-react';
import type { ArenaGame, ArenaGameCategory } from '../../types/arenaGames';
import type { CurriculumType } from '../../types';
import { ARENA_GAMES, ARENA_GAME_CATEGORIES } from '../../data/arenaGamesCatalog';
import { getArenaGameImage } from '../../data/arenaGameImages';

interface ArenaGameLibraryProps {
  completedIds: string[];
  onSelectGame: (game: ArenaGame) => void;
  onPrewarmGame?: (game: ArenaGame) => void;
}

const CAT_ICON = {
  quiz: MessageCircleQuestion,
  counting: Hash,
  sorting: Grid2x2,
  pattern: Layers,
  memory: Puzzle,
  action: PersonStanding,
};

const PAGE_SIZE = 12;

function getGameCountLabel(game: ArenaGame): string {
  switch (game.category) {
    case 'quiz':
      return `${game.questions.length} soal`;
    case 'counting':
      return `${game.rounds.length} ronde`;
    case 'sorting':
      return `${game.items.length} benda`;
    case 'pattern':
      return `${game.puzzles.length} pola`;
    case 'memory':
      return `${game.pairs.length} pasang`;
    case 'action':
      return `${game.steps.length} langkah`;
  }
}

export function ArenaGameLibrary({
  completedIds,
  onSelectGame,
  onPrewarmGame,
}: ArenaGameLibraryProps) {
  const [category, setCategory] = useState<'all' | ArenaGameCategory>('all');
  const [curriculum, setCurriculum] = useState<'all' | CurriculumType>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARENA_GAMES.filter((g) => {
      const okCat = category === 'all' || g.category === category;
      const okCurr = curriculum === 'all' || g.curriculum === curriculum;
      const okQuery =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.curriculum.toLowerCase().includes(q);
      return okCat && okCurr && okQuery;
    });
  }, [category, curriculum, query]);

  const shown = filtered.slice(0, visibleCount);
  const donePct = Math.round((completedSet.size / ARENA_GAMES.length) * 100);

  const handleRandom = () => {
    const pool = filtered.filter((g) => !completedSet.has(g.id));
    const list = pool.length > 0 ? pool : filtered.length > 0 ? filtered : ARENA_GAMES;
    const picked = list[Math.floor(Math.random() * list.length)];
    if (picked) onSelectGame(picked);
  };

  return (
    <section className="space-y-3.5 pt-2">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#264653]">
            Koleksi {ARENA_GAMES.length} Permainan Interaktif
          </h2>
          <p className="text-xs text-[#526E79] mt-0.5">
            {completedSet.size} / {ARENA_GAMES.length} selesai dimainkan
          </p>
        </div>
        <button
          type="button"
          onClick={handleRandom}
          className="h-9 px-3 rounded-xl bg-[#FEF1E4] hover:bg-[#FDE4CA] border border-[#F0CFAF] text-[#B25E21] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>Acak</span>
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full rounded-full bg-[#EFE7D8] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#2A9D8F] transition-all duration-300"
          style={{ width: `${Math.min(100, donePct)}%` }}
        />
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#6B848E] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          placeholder="Cari dari 100 permainan (mis. Hitung, Katak, Pola...)"
          className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-[#EAE2D3] text-sm text-[#264653] placeholder:text-[#8A9EA6] focus:outline-none focus:border-[#2A9D8F]"
        />
      </div>

      {/* Category Chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
        {ARENA_GAME_CATEGORIES.map((c) => {
          const count =
            c.id === 'all'
              ? ARENA_GAMES.length
              : ARENA_GAMES.filter((g) => g.category === c.id).length;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCategory(c.id);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`min-h-[38px] px-3 rounded-full text-xs font-semibold border shrink-0 whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                category === c.id
                  ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white'
                  : 'bg-white border-[#EAE2D3] text-[#264653]'
              }`}
            >
              <span>{c.label}</span>
              <span
                className={`text-[10px] tabular-nums font-bold ${
                  category === c.id ? 'text-white/85' : 'text-[#6B848E]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Curriculum Chips */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
        {(['all', 'Montessori', 'Reggio Emilia', 'EYFS'] as const).map((curr) => (
          <button
            key={curr}
            type="button"
            onClick={() => {
              setCurriculum(curr);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`min-h-[30px] px-3 rounded-full text-[11px] font-semibold border shrink-0 whitespace-nowrap cursor-pointer ${
              curriculum === curr
                ? 'bg-[#264653] border-[#264653] text-white'
                : 'bg-[#F7F3EB] border-[#E4DAC8] text-[#45606A]'
            }`}
          >
            {curr === 'all' ? 'Semua Kurikulum' : curr}
          </button>
        ))}
      </div>

      {/* 2-Column Game Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EAE2D3] p-6 text-center text-sm text-[#526E79]">
          Belum ada permainan yang cocok dengan filter ini.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            {shown.map((game) => {
              const Icon = CAT_ICON[game.category];
              const done = completedSet.has(game.id);
              return (
                <button
                  key={game.id}
                  type="button"
                  onPointerDown={() => onPrewarmGame?.(game)}
                  onClick={() => onSelectGame(game)}
                  className={`overflow-hidden rounded-3xl border text-left flex flex-col transition-all active:scale-[0.97] cursor-pointer ${
                    done
                      ? 'bg-[#E6F4F1]/60 border-[#2A9D8F]/60'
                      : 'bg-white border-[#EAE2D3] hover:border-[#2A9D8F]'
                  }`}
                >
                  <div className="relative h-24 w-full bg-[#F7F3EB] overflow-hidden shrink-0">
                    <img
                      src={getArenaGameImage(game)}
                      alt={game.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-2 left-2 w-7 h-7 rounded-xl inline-flex items-center justify-center shadow-sm ${game.accentBg} ${game.accentText}`}
                      aria-hidden="true"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    {done && (
                      <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/95 flex items-center justify-center shadow-sm">
                        <CheckCircle2 className="w-4 h-4 text-[#2A9D8F]" />
                      </span>
                    )}
                  </div>
                  <div className="p-3 flex-1 flex flex-col justify-between w-full">
                    <div className="text-[13px] font-bold text-[#264653] leading-snug line-clamp-2">
                      {game.title}
                    </div>
                    <div className="flex items-center justify-between gap-1 mt-1.5">
                      <span className={`text-[10px] font-semibold truncate ${game.accentText}`}>
                        {game.curriculum}
                      </span>
                      <span className="text-[10px] font-bold text-[#526E79] tabular-nums shrink-0">
                        {getGameCountLabel(game)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {visibleCount < filtered.length && (
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + 16)}
              className="w-full h-11 rounded-2xl bg-[#F7F3EB] hover:bg-[#EDE5D7] text-[#264653] text-xs font-bold cursor-pointer"
            >
              Tampilkan lagi ({filtered.length - visibleCount} permainan tersisa)
            </button>
          )}
        </>
      )}
    </section>
  );
}
