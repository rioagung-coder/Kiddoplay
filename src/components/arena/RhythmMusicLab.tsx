import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Hand,
  Music,
  Play,
  RefreshCw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ensureMusicAudioContext,
  playMarimbaNote,
  playRhythmBeat,
  type RhythmBeatSound,
} from '../../utils/musicAudio';
import { speakText, stopSpeech } from '../../utils/speech';

type MusicLabMode = 'xylophone' | 'rhythm';

interface PentatonicBar {
  id: string;
  solfege: string;
  noteName: string;
  freqHz: number;
  barBg: string;
  barBorder: string;
  textColor: string;
  widthClass: string;
}

// 6-bar C Major Pentatonic Scale (C4–D4–E4–G4–A4–C5)
// Every random tap combination sounds naturally harmonious and soothing.
const PENTATONIC_BARS: PentatonicBar[] = [
  {
    id: 'C5',
    solfege: "Do'",
    noteName: 'C5',
    freqHz: 523.25,
    barBg: '#6B9BB5',
    barBorder: '#53829C',
    textColor: '#FFFDF9',
    widthClass: 'w-[72%]',
  },
  {
    id: 'A4',
    solfege: 'La',
    noteName: 'A4',
    freqHz: 440.0,
    barBg: '#2A9D8F',
    barBorder: '#1F7D72',
    textColor: '#FFFDF9',
    widthClass: 'w-[77%]',
  },
  {
    id: 'G4',
    solfege: 'Sol',
    noteName: 'G4',
    freqHz: 392.0,
    barBg: '#78AD74',
    barBorder: '#5C9158',
    textColor: '#FFFDF9',
    widthClass: 'w-[83%]',
  },
  {
    id: 'E4',
    solfege: 'Mi',
    noteName: 'E4',
    freqHz: 329.63,
    barBg: '#E9C46A',
    barBorder: '#CFA84B',
    textColor: '#264653',
    widthClass: 'w-[89%]',
  },
  {
    id: 'D4',
    solfege: 'Re',
    noteName: 'D4',
    freqHz: 293.66,
    barBg: '#F4A261',
    barBorder: '#D88542',
    textColor: '#264653',
    widthClass: 'w-[94%]',
  },
  {
    id: 'C4',
    solfege: 'Do',
    noteName: 'C4',
    freqHz: 261.63,
    barBg: '#E76F51',
    barBorder: '#CA5538',
    textColor: '#FFFDF9',
    widthClass: 'w-full',
  },
];

interface RhythmStep {
  id: string;
  label: string;
  type: 'beat' | 'rest';
  sound?: RhythmBeatSound;
  durationMs: number;
}

interface RhythmPattern {
  id: string;
  title: string;
  subtitle: string;
  movementHint: string;
  steps: RhythmStep[];
}

const RHYTHM_PATTERNS: RhythmPattern[] = [
  {
    id: 'pat-1',
    title: 'Tepuk - Tepuk - Berhenti',
    subtitle: 'Tempo tenang · 3 ketukan',
    movementHint: 'Dua tepukan hangat lalu diam manis seperti patung kecil.',
    steps: [
      { id: 's1', label: 'Tepuk', type: 'beat', sound: 'clap', durationMs: 650 },
      { id: 's2', label: 'Tepuk', type: 'beat', sound: 'clap', durationMs: 650 },
      { id: 's3', label: 'Berhenti', type: 'rest', durationMs: 850 },
    ],
  },
  {
    id: 'pat-2',
    title: 'Pelan - Cepat - Cepat',
    subtitle: 'Irama ceria · 3 ketukan',
    movementHint: 'Satu ketukan meja pelan diikuti dua ketukan ringan lebih cepat.',
    steps: [
      { id: 's1', label: 'Pelan', type: 'beat', sound: 'soft', durationMs: 850 },
      { id: 's2', label: 'Cepat', type: 'beat', sound: 'wood', durationMs: 420 },
      { id: 's3', label: 'Cepat', type: 'beat', sound: 'wood', durationMs: 550 },
    ],
  },
  {
    id: 'pat-3',
    title: 'Tepuk - Diam - Tepuk - Tepuk',
    subtitle: 'Pola jeda · 4 ketukan',
    movementHint: 'Latih kesabaran mendengar jeda sunyi di tengah tepukan.',
    steps: [
      { id: 's1', label: 'Tepuk', type: 'beat', sound: 'clap', durationMs: 600 },
      { id: 's2', label: 'Diam', type: 'rest', durationMs: 680 },
      { id: 's3', label: 'Tepuk', type: 'beat', sound: 'clap', durationMs: 520 },
      { id: 's4', label: 'Tepuk', type: 'beat', sound: 'clap', durationMs: 620 },
    ],
  },
  {
    id: 'pat-4',
    title: 'Ketuk - Ketuk - Ketuk - Berhenti',
    subtitle: 'Irama kayu · 4 ketukan',
    movementHint: 'Ketuk meja atau paha tiga kali berurutan lalu angkat kedua tangan.',
    steps: [
      { id: 's1', label: 'Ketuk', type: 'beat', sound: 'wood', durationMs: 560 },
      { id: 's2', label: 'Ketuk', type: 'beat', sound: 'wood', durationMs: 560 },
      { id: 's3', label: 'Ketuk', type: 'beat', sound: 'wood', durationMs: 560 },
      { id: 's4', label: 'Berhenti', type: 'rest', durationMs: 820 },
    ],
  },
  {
    id: 'pat-5',
    title: 'Pelan - Pelan - Cepat - Cepat',
    subtitle: 'Langkah gajah & kelinci · 4 ketukan',
    movementHint: 'Dua tepuk paha pelan seperti gajah, lalu dua tepuk tangan ringan.',
    steps: [
      { id: 's1', label: 'Pelan', type: 'beat', sound: 'soft', durationMs: 820 },
      { id: 's2', label: 'Pelan', type: 'beat', sound: 'soft', durationMs: 820 },
      { id: 's3', label: 'Cepat', type: 'beat', sound: 'clap', durationMs: 420 },
      { id: 's4', label: 'Cepat', type: 'beat', sound: 'clap', durationMs: 560 },
    ],
  },
  {
    id: 'pat-6',
    title: 'Tepuk - Ketuk - Tepuk - Diam',
    subtitle: 'Orkestra rumah · 4 ketukan',
    movementHint: 'Bergantian antara tepuk tangan dan ketuk meja bersama Ayah/Bunda.',
    steps: [
      { id: 's1', label: 'Tepuk', type: 'beat', sound: 'clap', durationMs: 620 },
      { id: 's2', label: 'Ketuk', type: 'beat', sound: 'wood', durationMs: 620 },
      { id: 's3', label: 'Tepuk', type: 'beat', sound: 'clap', durationMs: 620 },
      { id: 's4', label: 'Diam', type: 'rest', durationMs: 820 },
    ],
  },
];

// Gentle ascending-then-descending demo phrase in C major pentatonic
const GENTLE_MELODY_INDICES = [5, 4, 3, 2, 1, 0, 2, 3, 5];

export function RhythmMusicLab() {
  const [mode, setMode] = useState<MusicLabMode>('xylophone');
  const [muted, setMuted] = useState(false);

  // Xylophone state
  const [activeBarIds, setActiveBarIds] = useState<Record<string, boolean>>({});
  const [lastBar, setLastBar] = useState<PentatonicBar | null>(null);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);

  // Rhythm Call & Response state
  const [patternIdx, setPatternIdx] = useState(0);
  const [isPlayingPattern, setIsPlayingPattern] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [awaitingResponse, setAwaitingResponse] = useState(false);

  const timeoutsRef = useRef<number[]>([]);
  const barTimeoutsRef = useRef<Record<string, number>>({});
  const pointerTriggeredRef = useRef<Record<string, number>>({});

  const clearSequenceTimers = useCallback(() => {
    for (const id of timeoutsRef.current) {
      window.clearTimeout(id);
    }
    timeoutsRef.current = [];
  }, []);

  const stopAllPlayback = useCallback(() => {
    clearSequenceTimers();
    setIsPlayingDemo(false);
    setIsPlayingPattern(false);
    setActiveStepIdx(null);
  }, [clearSequenceTimers]);

  useEffect(() => {
    speakText('Ayo main xilofon dan ikuti irama bersama!', { lang: 'id-ID', rate: 0.94 });
    const barTimers = barTimeoutsRef.current;
    return () => {
      stopSpeech();
      clearSequenceTimers();
      Object.values(barTimers).forEach((id) => window.clearTimeout(id));
    };
  }, [clearSequenceTimers]);

  const highlightBar = useCallback((barId: string) => {
    if (barTimeoutsRef.current[barId]) {
      window.clearTimeout(barTimeoutsRef.current[barId]);
    }
    setActiveBarIds((prev) => ({ ...prev, [barId]: true }));
    barTimeoutsRef.current[barId] = window.setTimeout(() => {
      setActiveBarIds((prev) => {
        if (!prev[barId]) return prev;
        const next = { ...prev };
        delete next[barId];
        return next;
      });
      delete barTimeoutsRef.current[barId];
    }, 240);
  }, []);

  const triggerBar = useCallback(
    (bar: PentatonicBar, fromDemo = false) => {
      if (!fromDemo) {
        stopSpeech();
      }
      if (!fromDemo && isPlayingDemo) {
        clearSequenceTimers();
        setIsPlayingDemo(false);
      }
      ensureMusicAudioContext();
      if (!muted) {
        playMarimbaNote(bar.freqHz, 0.92);
      }
      setLastBar(bar);
      highlightBar(bar.id);
    },
    [clearSequenceTimers, highlightBar, isPlayingDemo, muted]
  );

  const handlePlayGentleMelody = () => {
    stopSpeech();
    ensureMusicAudioContext();
    if (isPlayingDemo) {
      stopAllPlayback();
      return;
    }
    stopAllPlayback();
    setIsPlayingDemo(true);

    let elapsed = 60;
    GENTLE_MELODY_INDICES.forEach((barIndex, idx) => {
      const bar = PENTATONIC_BARS[barIndex];
      const t = window.setTimeout(() => {
        triggerBar(bar, true);
      }, elapsed);
      timeoutsRef.current.push(t);
      elapsed += idx === 5 ? 540 : 390;
    });

    const endTimer = window.setTimeout(() => {
      setIsPlayingDemo(false);
    }, elapsed + 160);
    timeoutsRef.current.push(endTimer);
  };

  const currentPattern = RHYTHM_PATTERNS[patternIdx];

  const handlePlayPattern = () => {
    stopSpeech();
    ensureMusicAudioContext();
    if (isPlayingPattern) {
      stopAllPlayback();
      return;
    }

    stopAllPlayback();
    setIsPlayingPattern(true);
    setAwaitingResponse(false);

    let elapsed = 80;
    currentPattern.steps.forEach((step, idx) => {
      const startTimer = window.setTimeout(() => {
        setActiveStepIdx(idx);
        if (step.type === 'beat' && !muted) {
          playRhythmBeat(step.sound ?? 'wood');
        }
      }, elapsed);
      timeoutsRef.current.push(startTimer);

      const fadeTimer = window.setTimeout(() => {
        setActiveStepIdx((prev) => (prev === idx ? null : prev));
      }, elapsed + Math.max(260, step.durationMs - 110));
      timeoutsRef.current.push(fadeTimer);

      elapsed += step.durationMs;
    });

    const doneTimer = window.setTimeout(() => {
      setIsPlayingPattern(false);
      setActiveStepIdx(null);
      setAwaitingResponse(true);
    }, elapsed + 120);
    timeoutsRef.current.push(doneTimer);
  };

  const handleNextPattern = () => {
    stopAllPlayback();
    setAwaitingResponse(false);
    setPatternIdx((prev) => (prev + 1) % RHYTHM_PATTERNS.length);
  };

  const handleTapSingleStep = (step: RhythmStep, idx: number) => {
    if (isPlayingPattern) return;
    ensureMusicAudioContext();
    setActiveStepIdx(idx);
    if (step.type === 'beat' && !muted) {
      playRhythmBeat(step.sound ?? 'wood');
    }
    const t = window.setTimeout(() => {
      setActiveStepIdx((prev) => (prev === idx ? null : prev));
    }, 320);
    timeoutsRef.current.push(t);
  };

  const handleSwitchMode = (nextMode: MusicLabMode) => {
    if (nextMode === mode) return;
    stopAllPlayback();
    setAwaitingResponse(false);
    setMode(nextMode);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#526E79]">
            {mode === 'xylophone'
              ? 'Reggio Emilia · Montessori · Skala Pentatonik'
              : 'EYFS · Call & Response · Ritme & Gerak'}
          </p>
          <h2 className="text-[22px] leading-tight font-bold text-[#264653] mt-0.5">
            Rhythm & Music Lab
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!muted) stopSpeech();
            setMuted((prev) => !prev);
          }}
          aria-label={muted ? 'Aktifkan suara musik' : 'Bisukan suara musik'}
          className="min-h-[44px] min-w-[44px] rounded-2xl bg-white border border-[#EAE2D3] hover:border-[#2A9D8F] text-[#264653] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="w-5 h-5 text-[#E76F51]" /> : <Volume2 className="w-5 h-5 text-[#2A9D8F]" />}
        </button>
      </div>

      {/* Mode Switcher (2 Modes) */}
      <div
        role="tablist"
        aria-label="Pilih mode Rhythm & Music Lab"
        className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#F3ECE0] border border-[#E6DAC6]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'xylophone'}
          onClick={() => handleSwitchMode('xylophone')}
          className={`min-h-[44px] px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
            mode === 'xylophone'
              ? 'bg-[#FFFDF9] text-[#264653] shadow-xs'
              : 'text-[#526E79] hover:text-[#264653]'
          }`}
        >
          <Music className="w-4 h-4 text-[#2A9D8F] shrink-0" />
          <span>Mini Xilofon Kayu</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'rhythm'}
          onClick={() => handleSwitchMode('rhythm')}
          className={`min-h-[44px] px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
            mode === 'rhythm'
              ? 'bg-[#FFFDF9] text-[#264653] shadow-xs'
              : 'text-[#526E79] hover:text-[#264653]'
          }`}
        >
          <Hand className="w-4 h-4 text-[#E76F51] shrink-0" />
          <span>Ikuti Ritme & Gerak</span>
        </button>
      </div>

      {/* MODE 1: MINI XILOFON KAYU (PENTATONIC) */}
      {mode === 'xylophone' ? (
        <section className="rounded-3xl bg-[#FFFDF9] border border-[#EAE2D3] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs leading-relaxed text-[#526E79]">
              Ketuk bilah kayu mana saja. Nada pentatonik selalu terdengar lembut dan selaras.
            </p>
            <span className="text-xs font-bold text-[#1E756B] tabular-nums whitespace-nowrap shrink-0">
              {lastBar ? `${lastBar.solfege} · ${lastBar.noteName}` : '6 Nada'}
            </span>
          </div>

          {/* Warm Wooden Xylophone Frame */}
          <div className="relative rounded-3xl bg-[#EFE1CA] border border-[#DEC9A8] p-4 sm:p-5">
            {/* Underlying Twin Wooden Support Rails */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-6 left-[24%] w-3 rounded-full bg-[#D8BC93]/80"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-6 right-[24%] w-3 rounded-full bg-[#D8BC93]/80"
            />

            <div className="relative flex flex-col items-center gap-2.5">
              {PENTATONIC_BARS.map((bar) => {
                const isActive = Boolean(activeBarIds[bar.id]);
                return (
                  <button
                    key={bar.id}
                    type="button"
                    aria-label={`Bilah nada ${bar.solfege} ${bar.noteName}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      pointerTriggeredRef.current[bar.id] = Date.now();
                      triggerBar(bar);
                    }}
                    onClick={() => {
                      // Prevent double trigger after onPointerDown; preserve keyboard activation
                      const lastPtr = pointerTriggeredRef.current[bar.id] ?? 0;
                      if (Date.now() - lastPtr < 350) return;
                      triggerBar(bar);
                    }}
                    style={{
                      backgroundColor: bar.barBg,
                      borderColor: bar.barBorder,
                      color: bar.textColor,
                      boxShadow: isActive
                        ? `0 0 0 5px ${bar.barBg}40, 0 2px 6px rgba(38, 70, 83, 0.14)`
                        : '0 4px 0 rgba(38, 70, 83, 0.13)',
                    }}
                    className={`${bar.widthClass} min-h-[56px] rounded-2xl border-2 px-5 flex items-center justify-between select-none touch-manipulation transition-transform duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#264653]/40 ${
                      isActive ? 'scale-[0.98] -translate-y-0.5 brightness-[1.06]' : 'hover:brightness-[1.03]'
                    }`}
                  >
                    {/* Left wooden peg */}
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rounded-full bg-[#FFFDF9]/80 border border-[#264653]/20 shrink-0"
                    />

                    <span className="flex items-baseline gap-2">
                      <span className="text-lg font-bold tracking-tight">{bar.solfege}</span>
                      <span className="text-xs font-semibold opacity-85 tabular-nums">
                        {bar.noteName}
                      </span>
                    </span>

                    {/* Right wooden peg */}
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rounded-full bg-[#FFFDF9]/80 border border-[#264653]/20 shrink-0"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Calm Demo Action & Parent Co-Play Tip */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handlePlayGentleMelody}
              className={`min-h-[44px] px-4 rounded-2xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                isPlayingDemo
                  ? 'bg-[#FEF1E4] border border-[#E76F51]/40 text-[#B84C27]'
                  : 'bg-[#E6F4F1] hover:bg-[#D6ECE7] text-[#1E756B]'
              }`}
            >
              {isPlayingDemo ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Hentikan Melodi</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Dengar Melodi Tenang</span>
                </>
              )}
            </button>

            <span className="text-[11px] text-[#6B848E] text-right leading-tight">
              Suara lembut marimba · Tanpa iklan
            </span>
          </div>
        </section>
      ) : (
        /* MODE 2: IKUTI RITME & GERAK (CALL & RESPONSE - EYFS) */
        <section className="rounded-3xl bg-[#FFFDF9] border border-[#EAE2D3] p-5 space-y-5">
          {/* Pattern Title & Index */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#6B848E] tabular-nums">
                Pola {patternIdx + 1} dari {RHYTHM_PATTERNS.length} · {currentPattern.subtitle}
              </p>
              <h3 className="text-lg font-bold text-[#264653] mt-0.5 leading-snug">
                {currentPattern.title}
              </h3>
            </div>
          </div>

          {/* Gentle Visual Beat Circles */}
          <div className="rounded-3xl bg-[#F7F2E8] border border-[#E9DFCD] px-4 py-6">
            <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap">
              {currentPattern.steps.map((step, idx) => {
                const isLit = activeStepIdx === idx;
                const isRest = step.type === 'rest';
                const circleBg = isLit
                  ? isRest
                    ? 'bg-[#E9C46A]/45 border-[#D2AA48] scale-105'
                    : step.sound === 'clap'
                    ? 'bg-[#E76F51] border-[#C95639] text-white scale-105 shadow-md shadow-[#E76F51]/25'
                    : 'bg-[#2A9D8F] border-[#1F7D72] text-white scale-105 shadow-md shadow-[#2A9D8F]/25'
                  : isRest
                  ? 'bg-[#FFFDF9] border-[#D9CEBC] border-dashed text-[#7D8F96]'
                  : 'bg-[#FFFDF9] border-[#DEC9A8] text-[#264653] hover:border-[#2A9D8F]/60';

                return (
                  <div key={step.id} className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleTapSingleStep(step, idx)}
                      aria-label={`Ketukan ${idx + 1}: ${step.label}`}
                      className={`w-16 h-16 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-200 ease-out cursor-pointer select-none touch-manipulation ${circleBg}`}
                    >
                      <span className="text-base font-bold tabular-nums leading-none">
                        {isRest ? '—' : idx + 1}
                      </span>
                    </button>
                    <span
                      className={`text-xs font-semibold transition-colors ${
                        isLit ? 'text-[#264653]' : 'text-[#526E79]'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="text-center text-xs text-[#526E79] mt-4 leading-relaxed">
              {isPlayingPattern
                ? 'Dengarkan polanya dengan tenang...'
                : awaitingResponse
                ? 'Sekarang giliran kalian! Tirukan ketukannya bersama.'
                : currentPattern.movementHint}
            </p>
          </div>

          {/* Primary Call & Response Controls */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handlePlayPattern}
              className={`min-h-[48px] px-4 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                isPlayingPattern
                  ? 'bg-[#E76F51] hover:bg-[#D15B3E] text-white'
                  : 'bg-[#2A9D8F] hover:bg-[#218075] text-white shadow-sm shadow-[#2A9D8F]/20'
              }`}
            >
              {isPlayingPattern ? (
                <>
                  <Square className="w-4 h-4 fill-current" />
                  <span>Hentikan</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Putar Pola</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleNextPattern}
              className="min-h-[48px] px-4 rounded-2xl bg-[#F7F3EB] hover:bg-[#EFE7D7] border border-[#E4D9C5] text-[#264653] text-sm font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4 text-[#2A9D8F]" />
              <span>Ganti Pola</span>
            </button>
          </div>

          {/* Co-Play Instruction for Parents & Children */}
          <div className="rounded-2xl bg-[#FEF4E8] border border-[#F0D6B6] px-4 py-3 text-xs leading-relaxed text-[#5C4426]">
            <strong className="text-[#264653]">Ajak si kecil bergerak:</strong> Ayo tirukan dengan
            tepuk tangan atau ketuk meja bersama Ayah/Bunda!
          </div>
        </section>
      )}
    </div>
  );
}
