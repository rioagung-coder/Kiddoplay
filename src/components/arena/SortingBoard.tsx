import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Waves } from 'lucide-react';
import { SORTING_THEMES, SortingItem, SortingThemeId } from '../../data/arenaData';
import { playGentleChime, queuePrefetchAiVoices, speakText, stopSpeech } from '../../utils/speech';
import { FireworkBurst } from './FireworkBurst';
import { GameElementArt } from './GameElementArt';

function ItemIcon({ item }: { item: SortingItem }) {
  return (
    <GameElementArt
      label={item.label}
      fallbackLabel={item.labelEn}
      color={item.color}
      size={78}
    />
  );
}

export function SortingBoard() {
  const [themeId, setThemeId] = useState<SortingThemeId>('habitat');
  const [index, setIndex] = useState(0);
  const [bucketA, setBucketA] = useState<SortingItem[]>([]);
  const [bucketB, setBucketB] = useState<SortingItem[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [locked, setLocked] = useState(false);
  const [fireworkBurstId, setFireworkBurstId] = useState(0);
  const [resetSeed, setResetSeed] = useState(0);

  const timersRef = useRef<number[]>([]);
  const lastSpokenKeyRef = useRef<string | null>(null);
  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const theme = SORTING_THEMES.find((t) => t.id === themeId) ?? SORTING_THEMES[0];
  const currentItem: SortingItem | undefined = theme.items[index];
  const isDone = index >= theme.items.length;

  // Auto-speak active item on open, theme change, reset, and every advance to next item
  useEffect(() => {
    if (!currentItem) return;
    const key = `${theme.id}|r${resetSeed}|${index}|${currentItem.id}`;
    if (lastSpokenKeyRef.current !== key) {
      lastSpokenKeyRef.current = key;
      const promptText =
        index === 0
          ? `${currentItem.label}, masuk kelompok ${theme.groupA.label} atau ${theme.groupB.label}?`
          : `${currentItem.label}, masuk kelompok yang mana?`;
      speakText(promptText, { lang: 'id-ID', rate: 0.92 });
    }

    const targetLabel = currentItem.group === 'A' ? theme.groupA.label : theme.groupB.label;
    const nextItem = theme.items[index + 1];
    const voiceOpts = { lang: 'id-ID' as const, voice: 'Kore' as const, quality: 'standard' as const };
    const queue = [
      { text: `${currentItem.label} masuk ke kelompok ${targetLabel}. Hebat!`, options: voiceOpts },
    ];
    if (nextItem) {
      queue.push({ text: `${nextItem.label}, masuk kelompok yang mana?`, options: voiceOpts });
    }
    queuePrefetchAiVoices(queue);
  }, [currentItem, index, theme, resetSeed]);

  useEffect(() => {
    return () => {
      clearTimers();
      stopSpeech();
    };
  }, []);

  const resetBoard = (nextThemeId: SortingThemeId = themeId) => {
    clearTimers();
    stopSpeech();
    lastSpokenKeyRef.current = null;
    setThemeId(nextThemeId);
    setIndex(0);
    setBucketA([]);
    setBucketB([]);
    setFeedback('idle');
    setLocked(false);
    setFireworkBurstId(0);
    setResetSeed((s) => s + 1);
  };

  const handleSort = (choice: 'A' | 'B') => {
    if (!currentItem || locked) return;

    if (currentItem.group === choice) {
      clearTimers();
      setLocked(true);
      setFeedback('correct');
      setFireworkBurstId((n) => n + 1);
      playGentleChime('success');

      const targetLabel = choice === 'A' ? theme.groupA.label : theme.groupB.label;
      let visualDone = false;
      let voiceDone = false;
      let advanced = false;

      const tryAdvance = () => {
        if (advanced || !visualDone || !voiceDone) return;
        advanced = true;
        clearTimers();
        if (choice === 'A') {
          setBucketA((prev) => [...prev, currentItem]);
        } else {
          setBucketB((prev) => [...prev, currentItem]);
        }
        const nextIdx = index + 1;
        setIndex(nextIdx);
        setLocked(false);
        setFeedback('idle');
        if (nextIdx >= theme.items.length) {
          setFireworkBurstId((n) => n + 1);
          playGentleChime('complete');
        }
      };

      timersRef.current.push(
        window.setTimeout(() => {
          visualDone = true;
          tryAdvance();
        }, 1150),
        window.setTimeout(() => {
          visualDone = true;
          voiceDone = true;
          tryAdvance();
        }, 5200)
      );

      speakText(`${currentItem.label} masuk ke kelompok ${targetLabel}. Hebat!`, {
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
      });
    } else {
      playGentleChime('retry');
      speakText(`Coba pikirkan lagi, ${currentItem.label} termasuk kelompok yang mana ya?`, {
        lang: 'id-ID',
        rate: 0.9,
      });
      setFeedback('retry');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <span className="text-[11px] font-bold text-[#B25E21]">EYFS & Reggio · Logika</span>
        <h2 className="text-xl font-bold text-[#264653] leading-tight">
          Logic & Sorting Board
        </h2>
      </div>

      {/* Theme Switcher */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-[#F2ECE0] rounded-2xl">
        {SORTING_THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => resetBoard(t.id)}
            className={`min-h-[42px] px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              themeId === t.id
                ? 'bg-white text-[#264653] shadow-xs'
                : 'text-[#526E79]'
            }`}
          >
            {t.title}
          </button>
        ))}
      </div>

      {/* Active Item Card or Completion Card */}
      {isDone ? (
        <div className="relative overflow-hidden rounded-3xl bg-[#E6F4F1] border border-[#BBDED6] p-6 text-center space-y-3 animate-pop-in">
          <FireworkBurst burstId={fireworkBurstId} />
          <CheckCircle2 className="w-12 h-12 text-[#2A9D8F] mx-auto" />
          <h3 className="text-lg font-bold text-[#264653]">Semua Berhasil Dikelompokkan!</h3>
          <p className="text-sm text-[#3F6660]">
            Luar biasa! Semua benda di tema {theme.title} sudah masuk keranjang yang tepat.
          </p>
          <button
            type="button"
            onClick={() => resetBoard(themeId)}
            className="h-11 px-5 rounded-xl bg-[#2A9D8F] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Main Lagi</span>
          </button>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-3xl bg-white border border-[#EAE2D3] p-5 text-center space-y-3">
          <FireworkBurst burstId={fireworkBurstId} />
          <div className="text-xs font-medium text-[#6B848E] tabular-nums">
            Benda {index + 1} dari {theme.items.length}
          </div>

          <div
            className={`w-[86px] h-[86px] rounded-[24px] mx-auto flex items-center justify-center transition-all ${
              feedback === 'correct'
                ? 'ring-2 ring-[#E9C46A]/90 animate-gentle-bounce'
                : ''
            }`}
          >
            <ItemIcon item={currentItem} />
          </div>

          <div>
            <div className="text-xl font-bold text-[#264653]">{currentItem.label}</div>
            <div className="text-xs text-[#6B848E]">{currentItem.labelEn}</div>
          </div>

          <p className="text-xs text-[#526E79]">
            {feedback === 'retry'
              ? 'Belum tepat, yuk coba ketuk keranjang satunya.'
              : feedback === 'correct'
              ? 'Pintar! Masuk keranjang yang tepat!'
              : theme.subtitle}
          </p>
        </div>
      )}

      {/* Two Sorting Trays */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleSort('A')}
          disabled={isDone}
          className={`min-h-[144px] rounded-3xl border-2 p-3.5 text-left flex flex-col justify-between transition-all active:scale-[0.98] cursor-pointer disabled:opacity-90 ${theme.groupA.bg} ${theme.groupA.accent}`}
        >
          <div>
            <div className="text-sm font-bold text-[#264653] flex items-center justify-between">
              <span>{theme.groupA.label}</span>
              <span className="text-xs tabular-nums opacity-75">{bucketA.length}</span>
            </div>
            <div className="text-[11px] text-[#526E79] mt-0.5">{theme.groupA.hint}</div>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {bucketA.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/85 text-[#264653] pl-1 pr-2 py-0.5 rounded-lg"
              >
                <GameElementArt label={item.label} fallbackLabel={item.labelEn} size={18} />
                {item.label}
              </span>
            ))}
            {bucketA.length === 0 && (
              <span className="text-[11px] text-[#6B848E]">Ketuk untuk taruh di sini</span>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleSort('B')}
          disabled={isDone}
          className={`min-h-[144px] rounded-3xl border-2 p-3.5 text-left flex flex-col justify-between transition-all active:scale-[0.98] cursor-pointer disabled:opacity-90 ${theme.groupB.bg} ${theme.groupB.accent}`}
        >
          <div>
            <div className="text-sm font-bold text-[#264653] flex items-center justify-between">
              <span className="inline-flex items-center gap-1">
                {themeId === 'habitat' && <Waves className="w-3.5 h-3.5 text-[#2A9D8F]" />}
                {theme.groupB.label}
              </span>
              <span className="text-xs tabular-nums opacity-75">{bucketB.length}</span>
            </div>
            <div className="text-[11px] text-[#526E79] mt-0.5">{theme.groupB.hint}</div>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {bucketB.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/85 text-[#264653] pl-1 pr-2 py-0.5 rounded-lg"
              >
                <GameElementArt label={item.label} fallbackLabel={item.labelEn} size={18} />
                {item.label}
              </span>
            ))}
            {bucketB.length === 0 && (
              <span className="text-[11px] text-[#6B848E]">Ketuk untuk taruh di sini</span>
            )}
          </div>
        </button>
      </div>
    </div>
  );
}
