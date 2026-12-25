import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookAudio,
  Compass,
  Grid2x2,
  Layers,
  Lock,
  Music,
  Palette,
  Pause,
  Play,
  Puzzle,
  RotateCcw,
  ShieldCheck,
  Timer,
  Volume2,
} from 'lucide-react';
import { ArenaTimeLimit } from '../types';
import { APP_IMAGES } from '../data/activities';
import { SORTING_THEMES, STORY_PROMPTS } from '../data/arenaData';
import { formatCountdown } from '../utils/storage';
import { stopSpeech, unlockAudioPlayback, warmVoiceImmediate } from '../utils/speech';
import { SensoryShapeLab } from './arena/SensoryShapeLab';
import { SortingBoard } from './arena/SortingBoard';
import { PhonicsStudio } from './arena/PhonicsStudio';
import { StoryPrompts } from './arena/StoryPrompts';
import { PatternTrain } from './arena/PatternTrain';
import { MemoryFlip } from './arena/MemoryFlip';
import { RhythmMusicLab } from './arena/RhythmMusicLab';
import { ArenaGameLibrary } from './arena/ArenaGameLibrary';
import { MiniGameRunner } from './arena/MiniGameRunner';
import { ARENA_GAMES } from '../data/arenaGamesCatalog';
import type { ArenaGame } from '../types/arenaGames';
import rhythmMusicThumb from '../assets/images/rhythm_music_lab_thumb_1798043637875.jpg';

const ARENA_COMPLETED_KEY = 'kiddoplay_arena_completed_v1';

function loadCompletedArenaGames(): string[] {
  try {
    const raw = window.localStorage.getItem(ARENA_COMPLETED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

type ArenaView =
  | 'hub'
  | 'shapes'
  | 'sorting'
  | 'pattern'
  | 'memory'
  | 'phonics'
  | 'story'
  | 'music'
  | 'catalogGame';

interface ArenaTabProps {
  childName: string;
  timeLimitMinutes: ArenaTimeLimit;
  secondsRemaining: number;
  isTimerRunning: boolean;
  isLockedByTimer: boolean;
  onToggleTimer: () => void;
  onResetTimerRequest: () => void;
  onChangeLimitRequest: () => void;
  onUnlockWithGate: () => void;
  onGoToToday: () => void;
}

export function ArenaTab({
  childName,
  timeLimitMinutes,
  secondsRemaining,
  isTimerRunning,
  isLockedByTimer,
  onToggleTimer,
  onResetTimerRequest,
  onChangeLimitRequest,
  onUnlockWithGate,
  onGoToToday,
}: ArenaTabProps) {
  const [view, setView] = useState<ArenaView>('hub');
  const [selectedGame, setSelectedGame] = useState<ArenaGame | null>(null);
  const [completedGameIds, setCompletedGameIds] = useState<string[]>(() =>
    loadCompletedArenaGames()
  );

  const handleCompleteCatalogGame = (gameId: string) => {
    setCompletedGameIds((prev) => {
      if (prev.includes(gameId)) return prev;
      const next = [...prev, gameId];
      try {
        window.localStorage.setItem(ARENA_COMPLETED_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  useEffect(() => {
    if (isLockedByTimer) {
      stopSpeech();
    }
  }, [isLockedByTimer]);

  const getOpeningPromptForCatalogGame = (game: ArenaGame): string => {
    switch (game.category) {
      case 'quiz':
        return game.questions[0]?.prompt ?? '';
      case 'counting':
        return game.rounds[0]?.prompt ?? '';
      case 'sorting': {
        const first = game.items[0];
        return first
          ? `${first.label}, masuk kelompok ${game.groupA.label} atau ${game.groupB.label}?`
          : '';
      }
      case 'pattern':
        return game.puzzles[0]?.prompt ?? '';
      case 'memory':
        return `Yuk cari pasangan gambar kembar di permainan ${game.title}!`;
      case 'action': {
        const st = game.steps[0];
        return st ? `${st.title}. ${st.instruction}` : '';
      }
    }
  };

  const warmOpeningForView = (nextView: Exclude<ArenaView, 'hub' | 'catalogGame'>) => {
    unlockAudioPlayback();
    const opts = { lang: 'id-ID' as const, voice: 'Kore' as const, quality: 'standard' as const };
    if (nextView === 'sorting') {
      const theme = SORTING_THEMES[0];
      const first = theme?.items[0];
      if (first) {
        warmVoiceImmediate(
          `${first.label}, masuk kelompok ${theme.groupA.label} atau ${theme.groupB.label}?`,
          opts
        );
      }
    } else if (nextView === 'pattern') {
      warmVoiceImmediate(
        'Lihat polanya ya: Bulat Hijau, Kotak Oranye, Bulat Hijau, lalu apa berikutnya?',
        opts
      );
    } else if (nextView === 'memory') {
      warmVoiceImmediate('Yuk ketuk dua kartu untuk mencari gambar yang sama!', opts);
    } else if (nextView === 'phonics') {
      warmVoiceImmediate('Yuk ketuk kartu untuk mendengar suaranya!', opts);
    } else if (nextView === 'music') {
      warmVoiceImmediate('Ayo main xilofon dan ikuti irama bersama!', opts);
    } else if (nextView === 'story') {
      const firstStory = STORY_PROMPTS[0];
      if (firstStory) {
        warmVoiceImmediate(
          `${firstStory.title}! ${firstStory.expressiveNarration || firstStory.narration}`,
          { lang: 'id-ID', voice: 'Kore', quality: 'expressive' }
        );
      }
    }
  };

  const handlePrewarmCatalogGame = (game: ArenaGame) => {
    unlockAudioPlayback();
    const prompt = getOpeningPromptForCatalogGame(game);
    if (prompt) {
      warmVoiceImmediate(prompt, { lang: 'id-ID', voice: 'Kore', quality: 'standard' });
    }
  };

  const handleOpenView = (nextView: Exclude<ArenaView, 'hub' | 'catalogGame'>) => {
    warmOpeningForView(nextView);
    stopSpeech();
    setView(nextView);
  };

  const handleOpenCatalogGame = (game: ArenaGame) => {
    handlePrewarmCatalogGame(game);
    stopSpeech();
    setSelectedGame(game);
    setView('catalogGame');
  };

  const handlePickNextGame = () => {
    if (!selectedGame) return;
    const idx = ARENA_GAMES.findIndex((g) => g.id === selectedGame.id);
    const nextGame = ARENA_GAMES[(idx + 1) % ARENA_GAMES.length];
    if (nextGame) handleOpenCatalogGame(nextGame);
  };

  const handleBackToHub = () => {
    stopSpeech();
    setView('hub');
  };

  const progressRatio = Math.min(
    1,
    Math.max(0, secondsRemaining / (timeLimitMinutes * 60))
  );
  const isLowTime = secondsRemaining <= 60 && secondsRemaining > 0;

  return (
    <div className="px-4 pt-5 pb-24 space-y-5">
      {/* Screen-Time Guard Bar */}
      <section
        aria-label="Pengaman waktu layar"
        className={`rounded-3xl p-4 border transition-colors ${
          isLockedByTimer
            ? 'bg-[#FEF1E4] border-[#F0C89E]'
            : isLowTime
            ? 'bg-[#FCF5DE] border-[#EAD389]'
            : 'bg-[#264653] border-[#264653] text-white'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                isLockedByTimer
                  ? 'bg-[#F4A261] text-[#264653]'
                  : isLowTime
                  ? 'bg-[#E9C46A] text-[#264653]'
                  : 'bg-white/15 text-[#E9C46A]'
              }`}
            >
              <Timer className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div
                className={`text-[11px] font-semibold flex items-center gap-1.5 ${
                  isLockedByTimer || isLowTime ? 'text-[#5C4924]' : 'text-[#C7DCE0]'
                }`}
              >
                <span>Screen-Time Guard</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onChangeLimitRequest}
                  className="underline decoration-dotted hover:opacity-80 cursor-pointer"
                >
                  Batas {timeLimitMinutes} mnt
                </button>
              </div>
              <div
                className={`text-2xl font-bold tabular-nums leading-tight ${
                  isLockedByTimer || isLowTime ? 'text-[#264653]' : 'text-white'
                }`}
              >
                {formatCountdown(secondsRemaining)}
              </div>
            </div>
          </div>

          {!isLockedByTimer && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleTimer}
                aria-label={isTimerRunning ? 'Jeda timer' : 'Mulai timer'}
                className={`h-11 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer active:scale-[0.97] ${
                  isLowTime
                    ? 'bg-[#264653] text-white'
                    : 'bg-[#F4A261] text-[#264653] hover:bg-[#E8934F]'
                }`}
              >
                {isTimerRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Jeda</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Mulai</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onResetTimerRequest}
                aria-label="Reset timer"
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                  isLowTime
                    ? 'bg-[#264653]/10 text-[#264653]'
                    : 'bg-white/12 text-white hover:bg-white/20'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div
          className={`mt-3 h-1.5 w-full rounded-full overflow-hidden ${
            isLockedByTimer || isLowTime ? 'bg-[#264653]/10' : 'bg-white/15'
          }`}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isLockedByTimer ? 'bg-[#D96B52]' : isLowTime ? 'bg-[#D9822B]' : 'bg-[#E9C46A]'
            }`}
            style={{ width: `${progressRatio * 100}%` }}
          />
        </div>
      </section>

      {/* Friendly Child Lock Screen */}
      {isLockedByTimer ? (
        <section className="rounded-3xl bg-white border border-[#F0CFAF] p-6 text-center space-y-4 animate-pop-in">
          <div className="w-16 h-16 rounded-3xl bg-[#FEF1E4] text-[#C87A2B] flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-[22px] leading-snug font-bold text-[#264653]">
              Waktunya istirahat layar!
            </h1>
            <p className="text-sm leading-relaxed text-[#526E79]">
              Ayo lanjutkan misi nyata bersama Ayah atau Bunda! Mata {childName} juga butuh
              istirahat supaya tetap ceria.
            </p>
          </div>
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={onGoToToday}
              className="w-full h-12 rounded-2xl bg-[#2A9D8F] hover:bg-[#218075] text-white text-sm font-bold shadow-sm shadow-[#2A9D8F]/20 cursor-pointer"
            >
              Pindah ke Hari Ini
            </button>
            <button
              type="button"
              onClick={onUnlockWithGate}
              className="w-full h-12 rounded-2xl bg-[#F7F3EB] hover:bg-[#EFE8DB] text-[#264653] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#2A9D8F]" />
              <span>Buka Kembali (Parental Gate)</span>
            </button>
          </div>
        </section>
      ) : view === 'hub' ? (
        <>
          <header>
            <h1 className="text-[24px] leading-tight font-bold text-[#264653]">Arena Main</h1>
            <p className="text-xs text-[#526E79] mt-0.5">
              7 wahana utama + {ARENA_GAMES.length} permainan interaktif bersuara untuk {childName}
            </p>
          </header>

          {/* Mini-Games (4 Games) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#264653]">Mini-Game Low-Stimulation</h2>
              <span className="text-xs text-[#6B848E]">4 permainan</span>
            </div>

            {[
              {
                id: 'shapes' as const,
                title: 'Sensory Color & Shape Lab',
                curr: 'Montessori · Sensorial',
                desc: 'Cocokkan warna lembut & bentuk dasar dengan suara hangat.',
                img: APP_IMAGES.motorThumb,
                iconBg: 'bg-[#E6F4F1] text-[#2A9D8F]',
                currColor: 'text-[#1E756B]',
                Icon: Palette,
              },
              {
                id: 'sorting' as const,
                title: 'Logic & Sorting Board',
                curr: 'EYFS & Reggio · 4 Tema',
                desc: 'Kelompokkan Hewan, Buah/Sayur, Siang/Malam & Transportasi.',
                img: APP_IMAGES.sensoryThumb,
                iconBg: 'bg-[#FEF1E4] text-[#D97A32]',
                currColor: 'text-[#B25E21]',
                Icon: Grid2x2,
              },
              {
                id: 'pattern' as const,
                title: 'Pattern & Sequence Train',
                curr: 'Montessori · Early Maths',
                desc: 'Lengkapi gerbong pola warna dan bentuk berulang.',
                img: APP_IMAGES.creativeCraft,
                iconBg: 'bg-[#E6F4F1] text-[#2A9D8F]',
                currColor: 'text-[#1E756B]',
                Icon: Layers,
              },
              {
                id: 'memory' as const,
                title: 'Sound & Memory Flip',
                curr: 'Reggio & EYFS · Memori',
                desc: 'Temukan pasangan gambar kembar dengan ritme tenang.',
                img: APP_IMAGES.practicalLife,
                iconBg: 'bg-[#FEF1E4] text-[#C87A2B]',
                currColor: 'text-[#B25E21]',
                Icon: Puzzle,
              },
            ].map(({ id, title, curr, desc, img, iconBg, currColor, Icon }) => (
              <button
                key={id}
                type="button"
                onPointerDown={() => warmOpeningForView(id)}
                onClick={() => handleOpenView(id)}
                className="w-full rounded-3xl bg-white border border-[#EAE2D3] hover:border-[#2A9D8F] overflow-hidden text-left transition-all active:scale-[0.99] cursor-pointer flex items-stretch"
              >
                <div className="w-24 shrink-0 bg-[#F7F3EB] border-r border-[#EAE2D3]">
                  <img
                    src={img}
                    alt={title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3.5 min-w-0 flex-1 flex flex-col justify-center">
                  <div className={`text-[10.5px] font-bold mb-0.5 flex items-center gap-1.5 ${currColor}`}>
                    <span className={`w-5 h-5 rounded-lg inline-flex items-center justify-center shrink-0 ${iconBg}`}>
                      <Icon className="w-3 h-3" />
                    </span>
                    <span className="truncate">{curr}</span>
                  </div>
                  <div className="text-[15px] font-bold text-[#264653] leading-snug">{title}</div>
                  <p className="text-xs text-[#526E79] mt-0.5 leading-snug line-clamp-2">{desc}</p>
                </div>
              </button>
            ))}
          </section>

          {/* Audio-Visual Co-Play (2 Studios) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#264653]">Audio-Visual Pendamping</h2>
              <span className="text-xs text-[#6B848E] inline-flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5" />
                Suara Alami
              </span>
            </div>

            <button
              type="button"
              onPointerDown={() => warmOpeningForView('phonics')}
              onClick={() => handleOpenView('phonics')}
              className="w-full rounded-3xl bg-white border border-[#EAE2D3] hover:border-[#E9C46A] overflow-hidden text-left transition-all active:scale-[0.99] cursor-pointer flex items-stretch"
            >
              <div className="w-24 shrink-0 bg-[#F7F3EB] border-r border-[#EAE2D3]">
                <img
                  src={APP_IMAGES.carTravel}
                  alt="Sound & Phonics Studio"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 min-w-0 flex-1 flex flex-col justify-center">
                <div className="text-[10.5px] font-bold text-[#7F6111] mb-0.5 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-lg bg-[#FCF5DE] text-[#A8821D] inline-flex items-center justify-center shrink-0">
                    <BookAudio className="w-3 h-3" />
                  </span>
                  <span>EYFS · 5 Kategori</span>
                </div>
                <div className="text-[15px] font-bold text-[#264653] leading-snug">
                  Sound & Phonics Studio
                </div>
                <p className="text-xs text-[#526E79] mt-0.5 leading-snug">
                  A–Z, 1–10 berobjek, 14 warna, 58 hewan & 58 kata ID/EN.
                </p>
              </div>
            </button>

            <button
              type="button"
              onPointerDown={() => warmOpeningForView('story')}
              onClick={() => handleOpenView('story')}
              className="w-full rounded-3xl bg-white border border-[#EAE2D3] hover:border-[#F4A261] overflow-hidden text-left transition-all active:scale-[0.99] cursor-pointer flex items-stretch"
            >
              <div className="w-24 shrink-0 bg-[#F7F3EB] border-r border-[#EAE2D3]">
                <img
                  src={APP_IMAGES.languageStory}
                  alt="Story & Roleplay Prompts"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 min-w-0 flex-1 flex flex-col justify-center">
                <div className="text-[10.5px] font-bold text-[#B25E21] mb-0.5 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-lg bg-[#FEF1E4] text-[#C87A2B] inline-flex items-center justify-center shrink-0">
                    <Compass className="w-3 h-3" />
                  </span>
                  <span>Reggio Emilia · 12 Cerita</span>
                </div>
                <div className="text-[15px] font-bold text-[#264653] leading-snug">
                  Story & Roleplay Prompts
                </div>
                <p className="text-xs text-[#526E79] mt-0.5 leading-snug">
                  Narasi suara manusia hangat untuk permainan peran nyata.
                </p>
              </div>
            </button>

            <button
              type="button"
              onPointerDown={() => warmOpeningForView('music')}
              onClick={() => handleOpenView('music')}
              className="w-full rounded-3xl bg-white border border-[#EAE2D3] hover:border-[#2A9D8F] overflow-hidden text-left transition-all active:scale-[0.99] cursor-pointer flex items-stretch"
            >
              <div className="w-24 shrink-0 bg-[#F7F3EB] border-r border-[#EAE2D3]">
                <img
                  src={rhythmMusicThumb}
                  alt="Rhythm & Music Lab"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 min-w-0 flex-1 flex flex-col justify-center">
                <div className="text-[10.5px] font-bold text-[#1E756B] mb-0.5 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-lg bg-[#E6F4F1] text-[#2A9D8F] inline-flex items-center justify-center shrink-0">
                    <Music className="w-3 h-3" />
                  </span>
                  <span>Reggio · Montessori & EYFS</span>
                </div>
                <div className="text-[15px] font-bold text-[#264653] leading-snug">
                  Rhythm & Music Lab
                </div>
                <p className="text-xs text-[#526E79] mt-0.5 leading-snug">
                  Xilofon kayu pentatonik & pola ketukan tepuk tangan tenang.
                </p>
              </div>
            </button>
          </section>

          <ArenaGameLibrary
            completedIds={completedGameIds}
            onSelectGame={handleOpenCatalogGame}
            onPrewarmGame={handlePrewarmCatalogGame}
          />
        </>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            onClick={handleBackToHub}
            className="min-h-[40px] px-3 rounded-xl bg-white border border-[#EAE2D3] text-[#264653] text-xs font-bold inline-flex items-center gap-1.5 hover:border-[#2A9D8F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Arena</span>
          </button>

          {view === 'shapes' && <SensoryShapeLab />}
          {view === 'sorting' && <SortingBoard />}
          {view === 'pattern' && <PatternTrain />}
          {view === 'memory' && <MemoryFlip />}
          {view === 'phonics' && <PhonicsStudio />}
          {view === 'story' && <StoryPrompts />}
          {view === 'music' && <RhythmMusicLab />}
          {view === 'catalogGame' && selectedGame && (
            <MiniGameRunner
              key={selectedGame.id}
              game={selectedGame}
              isCompleted={completedGameIds.includes(selectedGame.id)}
              onComplete={handleCompleteCatalogGame}
              onPickNext={handlePickNextGame}
            />
          )}
        </div>
      )}
    </div>
  );
}
