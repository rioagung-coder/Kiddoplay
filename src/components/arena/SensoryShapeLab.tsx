import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  ColorOption,
  MONTESSORI_COLORS,
  MONTESSORI_SHAPES,
  ShapeKind,
  ShapeOption,
} from '../../data/arenaData';
import { playAudio, playGentleChime, queuePrefetchAiVoices, stopSpeech } from '../../utils/speech';
import { FireworkBurst } from './FireworkBurst';

interface RoundTarget {
  color: ColorOption;
  shape: ShapeOption;
}

interface RoundCard {
  id: string;
  color: ColorOption;
  shape: ShapeOption;
}

function ShapeSvg({
  shape,
  fill,
  stroke,
  size = 56,
}: {
  shape: ShapeKind;
  fill: string;
  stroke: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      {shape === 'circle' && (
        <circle cx="32" cy="32" r="24" fill={fill} stroke={stroke} strokeWidth="3" />
      )}
      {shape === 'square' && (
        <rect
          x="10"
          y="10"
          width="44"
          height="44"
          rx="10"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
        />
      )}
      {shape === 'triangle' && (
        <path
          d="M32 9L55 51H9L32 9Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {shape === 'star' && (
        <path
          d="M32 7L39.2 22.4L56 24.5L43.6 36.2L46.8 53L32 44.8L17.2 53L20.4 36.2L8 24.5L24.8 22.4L32 7Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function createRound(): { id: number; target: RoundTarget; options: RoundCard[] } {
  const color = MONTESSORI_COLORS[Math.floor(Math.random() * MONTESSORI_COLORS.length)];
  const shape = MONTESSORI_SHAPES[Math.floor(Math.random() * MONTESSORI_SHAPES.length)];
  const target: RoundTarget = { color, shape };

  const cards: RoundCard[] = [
    { id: `${color.id}-${shape.id}`, color, shape },
  ];

  const used = new Set<string>([`${color.id}-${shape.id}`]);
  while (cards.length < 4) {
    const c = MONTESSORI_COLORS[Math.floor(Math.random() * MONTESSORI_COLORS.length)];
    const s = MONTESSORI_SHAPES[Math.floor(Math.random() * MONTESSORI_SHAPES.length)];
    const key = `${c.id}-${s.id}`;
    if (!used.has(key)) {
      used.add(key);
      cards.push({ id: key, color: c, shape: s });
    }
  }

  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return { id: Date.now() + Math.random(), target, options: cards };
}

export function SensoryShapeLab() {
  const [round, setRound] = useState(() => createRound());
  const [nextRound, setNextRound] = useState(() => createRound());
  const [score, setScore] = useState(0);
  const [muted, setMuted] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fireworkBurstId, setFireworkBurstId] = useState(0);

  const timersRef = useRef<number[]>([]);
  const lastSpokenRoundIdRef = useRef<number | null>(null);
  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const instructionText = `Ketuk ${round.target.shape.labelId} warna ${round.target.color.labelId}`;

  useEffect(() => {
    return () => {
      clearTimers();
      stopSpeech();
    };
  }, []);

  const handleSpeakPrompt = (target: RoundTarget) => {
    if (muted) return;
    playAudio(
      `sensory/${target.shape.id}-${target.color.id}.mp3`,
      `Cari ${target.shape.labelId} warna ${target.color.labelId}`,
      {
        lang: 'id-ID',
        rate: 0.92,
      }
    );
  };

  // Auto-speak instruction when game opens and on every new round, then sequentially warm praise + next round
  useEffect(() => {
    if (muted) return;
    if (lastSpokenRoundIdRef.current === round.id) return;
    lastSpokenRoundIdRef.current = round.id;
    handleSpeakPrompt(round.target);
    const voiceOpts = { lang: 'id-ID' as const, voice: 'Kore' as const, quality: 'standard' as const };
    queuePrefetchAiVoices([
      {
        text: `Benar! Ini ${round.target.shape.labelId} warna ${round.target.color.labelId}.`,
        options: voiceOpts,
      },
      {
        text: `Cari ${nextRound.target.shape.labelId} warna ${nextRound.target.color.labelId}`,
        options: voiceOpts,
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, nextRound, muted]);

  const handlePick = (card: RoundCard) => {
    if (feedback === 'correct') return;
    setSelectedId(card.id);

    const isMatch =
      card.color.id === round.target.color.id && card.shape.id === round.target.shape.id;

    if (isMatch) {
      clearTimers();
      setFeedback('correct');
      setScore((prev) => prev + 1);
      setFireworkBurstId((n) => n + 1);

      let visualDone = false;
      let voiceDone = muted;
      let advanced = false;

      const tryAdvance = () => {
        if (advanced || !visualDone || !voiceDone) return;
        advanced = true;
        clearTimers();
        setRound(nextRound);
        setNextRound(createRound());
        setFeedback('idle');
        setSelectedId(null);
      };

      timersRef.current.push(
        window.setTimeout(() => {
          visualDone = true;
          tryAdvance();
        }, 1200),
        window.setTimeout(() => {
          visualDone = true;
          voiceDone = true;
          tryAdvance();
        }, 5500)
      );

      if (!muted) {
        playGentleChime('success');
        playAudio(
          '',
          `Benar! Ini ${card.shape.labelId} warna ${card.color.labelId}.`,
          {
            lang: 'id-ID',
            rate: 0.92,
            onEnd: () => {
              timersRef.current.push(
                window.setTimeout(() => {
                  voiceDone = true;
                  tryAdvance();
                }, 80)
              );
            },
            onError: () => {
              voiceDone = true;
              tryAdvance();
            },
          }
        );
      }
    } else {
      setFeedback('retry');
      if (!muted) {
        playGentleChime('retry');
        playAudio(
          '',
          `Hampir tepat, itu ${card.shape.labelId} warna ${card.color.labelId}. Coba lagi ya.`,
          {
            lang: 'id-ID',
            rate: 0.92,
          }
        );
      }
    }
  };

  const handleNewRound = () => {
    clearTimers();
    stopSpeech();
    const next = createRound();
    setRound(next);
    setFeedback('idle');
    setSelectedId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold text-[#1E756B]">Montessori · Sensorial</span>
          <h2 className="text-xl font-bold text-[#264653] leading-tight">
            Sensory Color & Shape Lab
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!muted) stopSpeech();
            setMuted((m) => !m);
          }}
          aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
          className="w-11 h-11 rounded-2xl bg-white border border-[#EAE2D3] flex items-center justify-center text-[#264653] cursor-pointer shrink-0"
        >
          {muted ? <VolumeX className="w-5 h-5 text-[#6B848E]" /> : <Volume2 className="w-5 h-5 text-[#2A9D8F]" />}
        </button>
      </div>

      {/* Prompt Card */}
      <div className="relative overflow-hidden rounded-3xl bg-[#E6F4F1] border border-[#C2E3DC] p-5 text-center space-y-3">
        <FireworkBurst burstId={fireworkBurstId} />
        <div className="flex items-center justify-center gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 text-xs font-semibold text-[#1E756B] tabular-nums">
            <span>Cocok: {score}</span>
          </div>
        </div>

        <div className="flex justify-center">
          <ShapeSvg
            shape={round.target.shape.id}
            fill={round.target.color.hex}
            stroke={round.target.color.borderHex}
            size={62}
          />
        </div>

        <div>
          <p className="text-base font-bold text-[#264653]">{instructionText}</p>
          <p className="text-xs text-[#4A6B67] mt-0.5">
            {round.target.shape.labelEn} · {round.target.color.labelEn}
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSpeakPrompt(round.target)}
          className="h-10 px-4 rounded-xl bg-white text-[#1E756B] border border-[#C2E3DC] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
          <span>Dengar Instruksi</span>
        </button>
      </div>

      {/* Gentle Feedback */}
      <div className="min-h-[28px] flex items-center justify-center text-sm font-semibold">
        {feedback === 'correct' && (
          <span className="text-[#218075] inline-flex items-center gap-1.5 animate-pop-in">
            <CheckCircle2 className="w-4 h-4" />
            Hebat sekali! Menyiapkan bentuk berikutnya...
          </span>
        )}
        {feedback === 'retry' && (
          <span className="text-[#B25E21] animate-pop-in">
            Yuk coba ketuk kartu yang sama dengan contoh di atas.
          </span>
        )}
      </div>

      {/* 2x2 Tactile Grid */}
      <div className="grid grid-cols-2 gap-3">
        {round.options.map((card) => {
          const isSelected = selectedId === card.id;
          const isCorrectCard = feedback === 'correct' && isSelected;
          const isRetryCard = feedback === 'retry' && isSelected;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handlePick(card)}
              className={`min-h-[136px] rounded-3xl border-2 p-4 flex flex-col items-center justify-center gap-2 transition-all active:scale-[0.97] cursor-pointer ${
                isCorrectCard
                  ? 'bg-[#E6F4F1] border-[#2A9D8F] shadow-sm'
                  : isRetryCard
                  ? 'bg-[#FEF1E4] border-[#F4A261]'
                  : 'bg-white border-[#EAE2D3] hover:border-[#2A9D8F]/50'
              }`}
            >
              <ShapeSvg
                shape={card.shape.id}
                fill={card.color.hex}
                stroke={card.color.borderHex}
                size={58}
              />
              <span className="text-xs font-semibold text-[#526E79]">
                {card.shape.labelId}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleNewRound}
        className="w-full h-11 rounded-2xl bg-[#F7F3EB] hover:bg-[#EDE5D7] text-[#264653] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" />
        <span>Acak Tantangan Baru</span>
      </button>
    </div>
  );
}
