import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Volume2 } from 'lucide-react';
import { playGentleChime, queuePrefetchAiVoices, speakText, stopSpeech } from '../../utils/speech';
import { FireworkBurst } from './FireworkBurst';

interface PatternToken {
  id: string;
  label: string;
  color: string;
  shape: 'circle' | 'square' | 'triangle';
}

const TOKENS: Record<string, PatternToken> = {
  tealCircle: { id: 'tealCircle', label: 'Bulat Hijau', color: '#2A9D8F', shape: 'circle' },
  amberSquare: { id: 'amberSquare', label: 'Kotak Oranye', color: '#F4A261', shape: 'square' },
  sunTriangle: { id: 'sunTriangle', label: 'Segitiga Kuning', color: '#E9C46A', shape: 'triangle' },
  coralCircle: { id: 'coralCircle', label: 'Bulat Merah', color: '#D96B52', shape: 'circle' },
};

interface PatternRound {
  sequence: PatternToken[];
  answer: PatternToken;
  options: PatternToken[];
}

const ROUNDS: PatternRound[] = [
  {
    sequence: [TOKENS.tealCircle, TOKENS.amberSquare, TOKENS.tealCircle],
    answer: TOKENS.amberSquare,
    options: [TOKENS.tealCircle, TOKENS.amberSquare, TOKENS.sunTriangle],
  },
  {
    sequence: [TOKENS.sunTriangle, TOKENS.tealCircle, TOKENS.sunTriangle],
    answer: TOKENS.tealCircle,
    options: [TOKENS.coralCircle, TOKENS.tealCircle, TOKENS.amberSquare],
  },
  {
    sequence: [TOKENS.coralCircle, TOKENS.coralCircle, TOKENS.amberSquare, TOKENS.coralCircle],
    answer: TOKENS.coralCircle,
    options: [TOKENS.coralCircle, TOKENS.sunTriangle, TOKENS.tealCircle],
  },
  {
    sequence: [TOKENS.amberSquare, TOKENS.sunTriangle, TOKENS.amberSquare],
    answer: TOKENS.sunTriangle,
    options: [TOKENS.tealCircle, TOKENS.sunTriangle, TOKENS.coralCircle],
  },
  {
    sequence: [TOKENS.tealCircle, TOKENS.tealCircle, TOKENS.sunTriangle, TOKENS.tealCircle, TOKENS.tealCircle],
    answer: TOKENS.sunTriangle,
    options: [TOKENS.amberSquare, TOKENS.coralCircle, TOKENS.sunTriangle],
  },
];

function TokenBadge({ token, size = 40 }: { token: PatternToken; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {token.shape === 'circle' && (
        <circle cx="24" cy="24" r="18" fill={token.color} />
      )}
      {token.shape === 'square' && (
        <rect x="7" y="7" width="34" height="34" rx="8" fill={token.color} />
      )}
      {token.shape === 'triangle' && (
        <path d="M24 6L43 40H5L24 6Z" fill={token.color} strokeLinejoin="round" />
      )}
    </svg>
  );
}

export function PatternTrain() {
  const [roundIdx, setRoundIdx] = useState(0);
  const [solved, setSolved] = useState(0);
  const [status, setStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [fireworkBurstId, setFireworkBurstId] = useState(0);
  const [resetSeed, setResetSeed] = useState(0);

  const timersRef = useRef<number[]>([]);
  const lastSpokenKeyRef = useRef<string | null>(null);
  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const round = ROUNDS[roundIdx];

  useEffect(() => {
    const key = `pat|r${resetSeed}|${roundIdx}`;
    if (lastSpokenKeyRef.current !== key) {
      lastSpokenKeyRef.current = key;
      const names = round.sequence.map((t) => t.label).join(', ');
      speakText(`Lihat polanya ya: ${names}, lalu apa berikutnya?`, { lang: 'id-ID' });
    }

    const nextRound = ROUNDS[(roundIdx + 1) % ROUNDS.length];
    const nextNames = nextRound.sequence.map((t) => t.label).join(', ');
    const voiceOpts = { lang: 'id-ID' as const, voice: 'Kore' as const, quality: 'standard' as const };
    queuePrefetchAiVoices([
      { text: `Betul sekali! Berikutnya adalah ${round.answer.label}.`, options: voiceOpts },
      { text: `Lihat polanya ya: ${nextNames}, lalu apa berikutnya?`, options: voiceOpts },
    ]);
  }, [round, roundIdx, resetSeed]);

  useEffect(() => {
    return () => {
      clearTimers();
      stopSpeech();
    };
  }, []);

  const handleHearPattern = () => {
    const names = round.sequence.map((t) => t.label).join(', ');
    speakText(`Lihat polanya ya: ${names}, lalu apa berikutnya?`, { lang: 'id-ID' });
  };

  const handlePick = (option: PatternToken) => {
    if (status === 'correct') return;
    if (option.id === round.answer.id) {
      clearTimers();
      setStatus('correct');
      setSolved((prev) => prev + 1);
      setFireworkBurstId((n) => n + 1);
      playGentleChime('success');

      let visualDone = false;
      let voiceDone = false;
      let advanced = false;

      const tryAdvance = () => {
        if (advanced || !visualDone || !voiceDone) return;
        advanced = true;
        clearTimers();
        setRoundIdx((prev) => (prev + 1) % ROUNDS.length);
        setStatus('idle');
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

      speakText(`Betul sekali! Berikutnya adalah ${option.label}.`, {
        lang: 'id-ID',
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
      });
    } else {
      setStatus('retry');
      playGentleChime('retry');
      speakText(`Coba perhatikan lagi urutan warnanya ya, sayang.`, { lang: 'id-ID' });
    }
  };

  const handleRestart = () => {
    clearTimers();
    stopSpeech();
    lastSpokenKeyRef.current = null;
    setRoundIdx(0);
    setSolved(0);
    setStatus('idle');
    setFireworkBurstId(0);
    setResetSeed((s) => s + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold text-[#1E756B]">Montessori · Early Maths</span>
          <h2 className="text-xl font-bold text-[#264653] leading-tight">
            Pattern & Sequence Train
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#E6F4F1] text-[#1E756B] text-xs font-bold tabular-nums">
          Selesai: {solved}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-3xl bg-white border border-[#EAE2D3] p-5 space-y-4 text-center">
        <FireworkBurst burstId={fireworkBurstId} />
        <div className="flex items-center justify-between text-xs text-[#526E79]">
          <span className="font-semibold">Gerbong pola</span>
          <span className="tabular-nums">
            Pola {roundIdx + 1} / {ROUNDS.length}
          </span>
        </div>

        <div className="flex items-center justify-center flex-wrap gap-2 py-2">
          {round.sequence.map((token, idx) => (
            <div
              key={`${idx}-${token.id}`}
              className="w-12 h-12 rounded-2xl bg-[#F7F3EB] border border-[#EAE2D3] flex items-center justify-center"
            >
              <TokenBadge token={token} size={32} />
            </div>
          ))}
          <div
            className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center text-lg font-bold transition-all ${
              status === 'correct'
                ? 'bg-[#E6F4F1] border-[#2A9D8F] text-[#2A9D8F] ring-2 ring-[#E9C46A]/80 animate-gentle-bounce'
                : 'border-dashed bg-[#FEF1E4]/60 border-[#F4A261] text-[#B25E21]'
            }`}
          >
            {status === 'correct' ? (
              <TokenBadge token={round.answer} size={32} />
            ) : (
              '?'
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleHearPattern}
          className="h-10 px-4 rounded-xl bg-[#E6F4F1] text-[#1E756B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
          <span>Dengarkan Pola</span>
        </button>

        <div className="min-h-[24px] text-xs font-semibold">
          {status === 'correct' && (
            <span className="text-[#218075] inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Pintar! Polanya pas sekali.
            </span>
          )}
          {status === 'retry' && (
            <span className="text-[#B25E21]">Hampir tepat, coba lihat urutan sebelumnya ya.</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {round.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => handlePick(opt)}
            className={`min-h-[104px] rounded-3xl bg-white border-2 p-3 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer ${
              status === 'correct' && opt.id === round.answer.id
                ? 'border-[#2A9D8F] bg-[#E6F4F1] ring-2 ring-[#E9C46A]/80'
                : 'border-[#EAE2D3] hover:border-[#2A9D8F]'
            }`}
          >
            <TokenBadge token={opt} size={42} />
            <span className="text-[11px] font-semibold text-[#526E79] leading-tight text-center">
              {opt.label}
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={handleRestart}
        className="w-full h-11 rounded-2xl bg-[#F7F3EB] text-[#264653] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" />
        <span>Ulangi dari Awal</span>
      </button>
    </div>
  );
}
