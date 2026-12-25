import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Loader2,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ArenaGame, ArenaPatternToken } from '../../types/arenaGames';
import { ARENA_CATEGORY_LABELS } from '../../data/arenaGamesCatalog';
import { getArenaGameImage } from '../../data/arenaGameImages';
import {
  isAiVoiceEnabled,
  playAudio,
  playGentleChime,
  queuePrefetchAiVoices,
  setAiVoiceEnabled,
  stopSpeech,
} from '../../utils/speech';
import { FireworkBurst } from './FireworkBurst';
import { GameElementArt } from './GameElementArt';
import { CountableObjects } from './PhonicsObjectArt';
import { PosePohonStepArt } from './PosePohonStepArt';

interface MiniGameRunnerProps {
  game: ArenaGame;
  isCompleted: boolean;
  onComplete: (gameId: string) => void;
  onPickNext: () => void;
}

function PatternShapeSvg({ token, size = 40 }: { token: ArenaPatternToken; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {token.shape === 'circle' && <circle cx="24" cy="24" r="18" fill={token.color} />}
      {token.shape === 'square' && <rect x="7" y="7" width="34" height="34" rx="8" fill={token.color} />}
      {token.shape === 'triangle' && <path d="M24 6L43 40H5L24 6Z" fill={token.color} strokeLinejoin="round" />}
      {token.shape === 'diamond' && <path d="M24 5L42 24L24 43L6 24L24 5Z" fill={token.color} strokeLinejoin="round" />}
      {token.shape === 'star' && (
        <path
          d="M24 5l5.4 11.4 12.6 1.8-9.2 8.8 2.2 12.5-11-5.8-11 5.8 2.2-12.5L6 18.2l12.6-1.8L24 5Z"
          fill={token.color}
        />
      )}
    </svg>
  );
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function MiniGameRunner({
  game,
  isCompleted,
  onComplete,
  onPickNext,
}: MiniGameRunnerProps) {
  const [muted, setMuted] = useState(false);
  const [useAiVoice, setUseAiVoice] = useState<boolean>(() => isAiVoiceEnabled());
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');
  const [voiceMode, setVoiceMode] = useState<'local' | 'ai' | 'device' | null>(null);
  const [finished, setFinished] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [feedbackText, setFeedbackText] = useState('');
  const [locked, setLocked] = useState(false);
  const [fireworkBurstId, setFireworkBurstId] = useState(0);
  const [celebratedKey, setCelebratedKey] = useState<string | null>(null);
  const [replaySeed, setReplaySeed] = useState(0);
  const lastAutoSpokenKeyRef = useRef<string | null>(null);

  // Sorting state
  const [sortDone, setSortDone] = useState<string[]>([]);

  // Memory state (batched in calm rounds of 3 pairs = 6 big cards per screen)
  const MEMORY_ROUND_SIZE = 3;
  const [memRound, setMemRound] = useState(0);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [memSeed, setMemSeed] = useState(0);

  // Action countdown state
  const [actionRunning, setActionRunning] = useState(false);
  const [actionSecLeft, setActionSecLeft] = useState(0);

  const advanceTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const postVoiceTimerRef = useRef<number | null>(null);
  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (postVoiceTimerRef.current !== null) {
      window.clearTimeout(postVoiceTimerRef.current);
      postVoiceTimerRef.current = null;
    }
  };
  const scheduleAdvance = (fn: () => void, ms: number) => {
    clearAdvanceTimer();
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      fn();
    }, ms);
  };

  const memTotalRounds =
    game.category === 'memory'
      ? Math.max(1, Math.ceil(game.pairs.length / MEMORY_ROUND_SIZE))
      : 1;

  const memoryDeck = useMemo(() => {
    if (game.category !== 'memory') return [];
    const start = memRound * MEMORY_ROUND_SIZE;
    const batch = game.pairs.slice(start, start + MEMORY_ROUND_SIZE);
    const cards = batch.flatMap((pair) => [
      { uid: `${pair.id}-a`, pair },
      { uid: `${pair.id}-b`, pair },
    ]);
    return shuffle(cards);
  }, [game, memRound, memSeed]);

  useEffect(() => {
    clearAdvanceTimer();
    stopSpeech();
    setVoiceLoading(false);
    setVoiceNotice('');
    setVoiceMode(null);
    setFinished(false);
    setStepIdx(0);
    setFeedback('idle');
    setFeedbackText('');
    setLocked(false);
    setFireworkBurstId(0);
    setCelebratedKey(null);
    setSortDone([]);
    setMemRound(0);
    setFlippedIds([]);
    setMatchedIds([]);
    setActionRunning(false);
    setActionSecLeft(game.category === 'action' ? game.steps[0]?.seconds ?? 5 : 0);
    lastAutoSpokenKeyRef.current = null;
    return () => {
      clearAdvanceTimer();
      stopSpeech();
    };
  }, [game]);

  // Compute the voice-over prompt for the active question/round/step so it auto-speaks
  // right when a game opens and automatically on every transition to the next question.
  const activeAutoPrompt = useMemo(() => {
    if (finished) return null;
    if (game.category === 'quiz') {
      const q = game.questions[stepIdx];
      if (!q) return null;
      return {
        key: `${game.id}|r${replaySeed}|quiz|${stepIdx}`,
        audioFile: q.audioSrc,
        text: q.prompt,
      };
    }
    if (game.category === 'counting') {
      const r = game.rounds[stepIdx];
      if (!r) return null;
      return {
        key: `${game.id}|r${replaySeed}|count|${stepIdx}`,
        audioFile: r.audioSrc,
        text: r.prompt,
      };
    }
    if (game.category === 'sorting') {
      const remaining = game.items.filter((it) => !sortDone.includes(it.id));
      const current = remaining[0];
      if (!current) return null;
      const isFirst = sortDone.length === 0;
      return {
        key: `${game.id}|r${replaySeed}|sort|${current.id}`,
        audioFile: '',
        text: isFirst
          ? `${current.label}, masuk kelompok ${game.groupA.label} atau ${game.groupB.label}?`
          : `${current.label}, masuk kelompok yang mana?`,
      };
    }
    if (game.category === 'pattern') {
      const p = game.puzzles[stepIdx];
      if (!p) return null;
      return {
        key: `${game.id}|r${replaySeed}|pattern|${stepIdx}`,
        audioFile: p.audioSrc,
        text: p.prompt,
      };
    }
    if (game.category === 'memory') {
      return {
        key: `${game.id}|r${replaySeed}|memory|${memRound}`,
        audioFile: '',
        text:
          memRound === 0
            ? `Yuk cari pasangan gambar kembar di permainan ${game.title}!`
            : `Ronde ${memRound + 1}! Yuk temukan pasangan gambar kembar lagi!`,
      };
    }
    if (game.category === 'action') {
      const st = game.steps[stepIdx];
      if (!st) return null;
      return {
        key: `${game.id}|r${replaySeed}|action|${stepIdx}`,
        audioFile: st.audioSrc,
        text: `${st.title}. ${st.instruction}`,
      };
    }
    return null;
  }, [game, stepIdx, sortDone, memRound, finished, replaySeed]);

  // Automatically read the current question when the game opens or advances to the next question
  useEffect(() => {
    if (muted || finished || !activeAutoPrompt) return;
    if (lastAutoSpokenKeyRef.current === activeAutoPrompt.key) return;
    lastAutoSpokenKeyRef.current = activeAutoPrompt.key;
    speak(activeAutoPrompt.audioFile, activeAutoPrompt.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAutoPrompt, muted, finished]);

  // Sequentially pre-warm active question's praise + next question's prompt while current audio plays
  // (1-at-a-time queue with decoded RAM cache -> 0ms delay on correct tap and next question, zero 429 burst)
  useEffect(() => {
    if (muted || !useAiVoice || finished) return;
    const voiceOpts = { lang: 'id-ID' as const, voice: 'Kore' as const, quality: 'standard' as const };
    const finishLine = `Hore! Permainan ${game.title} selesai. Hebat sekali!`;
    const items: Array<{ text: string; options: typeof voiceOpts }> = [];

    if (game.category === 'quiz') {
      const q = game.questions[stepIdx];
      const nextQ = game.questions[stepIdx + 1];
      if (q) items.push({ text: `Benar sekali! ${q.fact}`, options: voiceOpts });
      items.push({ text: nextQ ? nextQ.prompt : finishLine, options: voiceOpts });
    } else if (game.category === 'counting') {
      const r = game.rounds[stepIdx];
      const nextR = game.rounds[stepIdx + 1];
      if (r) items.push({ text: `Hebat! Jumlahnya tepat ${r.count}.`, options: voiceOpts });
      items.push({ text: nextR ? nextR.prompt : finishLine, options: voiceOpts });
    } else if (game.category === 'sorting') {
      const remaining = game.items.filter((it) => !sortDone.includes(it.id));
      const current = remaining[0];
      const nextItem = remaining[1];
      if (current) {
        const groupName = current.group === 'A' ? game.groupA.label : game.groupB.label;
        items.push({
          text: `${current.label} masuk ke kelompok ${groupName}.`,
          options: voiceOpts,
        });
      }
      items.push({
        text: nextItem ? `${nextItem.label}, masuk kelompok yang mana?` : finishLine,
        options: voiceOpts,
      });
    } else if (game.category === 'pattern') {
      const p = game.puzzles[stepIdx];
      const nextP = game.puzzles[stepIdx + 1];
      if (p) items.push({ text: `Tepat sekali! Berikutnya ${p.answer.label}.`, options: voiceOpts });
      items.push({ text: nextP ? nextP.prompt : finishLine, options: voiceOpts });
    } else if (game.category === 'action') {
      const nextSt = game.steps[stepIdx + 1];
      items.push({
        text: nextSt
          ? 'Hebat sekali! Yuk lanjut langkah berikutnya.'
          : 'Hebat sekali! Semua langkah berhasil!',
        options: voiceOpts,
      });
      items.push({
        text: nextSt ? `${nextSt.title}. ${nextSt.instruction}` : finishLine,
        options: voiceOpts,
      });
    } else if (game.category === 'memory') {
      const nextRound = memRound + 1;
      items.push({
        text:
          nextRound < memTotalRounds
            ? `Ronde ${nextRound + 1}! Yuk temukan pasangan gambar kembar lagi!`
            : finishLine,
        options: voiceOpts,
      });
    }

    if (items.length > 0) {
      queuePrefetchAiVoices(items);
    }
  }, [game, stepIdx, sortDone, memRound, memTotalRounds, finished, muted, useAiVoice]);

  useEffect(() => {
    if (game.category !== 'action' || !actionRunning || actionSecLeft <= 0) return;
    const t = window.setTimeout(() => {
      if (actionSecLeft <= 1) {
        setActionRunning(false);
        setActionSecLeft(0);
        setFireworkBurstId((n) => n + 1);
        if (!muted) playGentleChime('success');
      } else {
        setActionSecLeft((s) => s - 1);
      }
    }, 1000);
    return () => window.clearTimeout(t);
  }, [game.category, actionRunning, actionSecLeft, muted]);

  const speak = (
    audioFile: string,
    text: string,
    callbacks?: { onEnd?: () => void; onError?: () => void }
  ) => {
    if (muted) {
      callbacks?.onEnd?.();
      return;
    }
    setVoiceNotice('');
    playAudio(audioFile, text, {
      lang: 'id-ID',
      rate: 0.93,
      pitch: 1.04,
      voice: 'Kore',
      quality: 'standard',
      preferAiVoice: useAiVoice,
      onLoading: () => setVoiceLoading(true),
      onStart: () => setVoiceLoading(false),
      onEnd: () => {
        setVoiceLoading(false);
        callbacks?.onEnd?.();
      },
      onModeUsed: (mode) => setVoiceMode(mode),
      onNotice: (msg) => {
        setVoiceLoading(false);
        setVoiceNotice(msg);
      },
      onError: () => {
        setVoiceLoading(false);
        callbacks?.onError?.();
      },
    });
  };

  /**
   * Triggers firework celebration + immediate praise voice-over, and only transitions
   * to the next question AFTER both the firework animation and voice-over finish.
   */
  const celebrateAndAdvance = (
    praiseVoiceText: string,
    displayFeedback: string,
    highlightKey: string | null,
    onAdvance: () => void,
    minVisualMs = 1200
  ) => {
    clearAdvanceTimer();
    setLocked(true);
    setFeedback('correct');
    setFeedbackText(displayFeedback);
    setCelebratedKey(highlightKey);
    setFireworkBurstId((n) => n + 1);

    if (!muted) {
      playGentleChime('success');
    }

    let visualDone = false;
    let voiceDone = muted || !praiseVoiceText.trim();
    let advanced = false;

    const tryAdvance = () => {
      if (advanced) return;
      if (visualDone && voiceDone) {
        advanced = true;
        clearAdvanceTimer();
        setCelebratedKey(null);
        onAdvance();
      }
    };

    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      visualDone = true;
      tryAdvance();
    }, minVisualMs);

    safetyTimerRef.current = window.setTimeout(() => {
      safetyTimerRef.current = null;
      visualDone = true;
      voiceDone = true;
      tryAdvance();
    }, 5800);

    if (!muted && praiseVoiceText.trim()) {
      speak('', praiseVoiceText, {
        onEnd: () => {
          postVoiceTimerRef.current = window.setTimeout(() => {
            postVoiceTimerRef.current = null;
            voiceDone = true;
            tryAdvance();
          }, 80);
        },
        onError: () => {
          voiceDone = true;
          tryAdvance();
        },
      });
    }
  };

  const toggleAiVoice = () => {
    stopSpeech();
    setVoiceLoading(false);
    setVoiceNotice('');
    setVoiceMode(null);
    const next = !useAiVoice;
    setUseAiVoice(next);
    setAiVoiceEnabled(next);
  };

  const finishGame = () => {
    clearAdvanceTimer();
    setFinished(true);
    setLocked(false);
    setCelebratedKey(null);
    setFireworkBurstId((n) => n + 1);
    onComplete(game.id);
    if (!muted) {
      playGentleChime('complete');
      speak('', `Hore! Permainan ${game.title} selesai. Hebat sekali!`);
    }
  };

  const resetGame = () => {
    clearAdvanceTimer();
    stopSpeech();
    lastAutoSpokenKeyRef.current = null;
    setVoiceLoading(false);
    setVoiceNotice('');
    setFinished(false);
    setStepIdx(0);
    setFeedback('idle');
    setFeedbackText('');
    setLocked(false);
    setFireworkBurstId(0);
    setCelebratedKey(null);
    setSortDone([]);
    setMemRound(0);
    setFlippedIds([]);
    setMatchedIds([]);
    setMemSeed((s) => s + 1);
    setReplaySeed((s) => s + 1);
    setActionRunning(false);
    setActionSecLeft(game.category === 'action' ? game.steps[0]?.seconds ?? 5 : 0);
  };

  // Compute progress percentage across all 10–15 items
  const progressInfo = useMemo(() => {
    switch (game.category) {
      case 'quiz':
        return { done: finished ? game.questions.length : stepIdx, total: game.questions.length };
      case 'counting':
        return { done: finished ? game.rounds.length : stepIdx, total: game.rounds.length };
      case 'sorting':
        return { done: sortDone.length, total: game.items.length };
      case 'pattern':
        return { done: finished ? game.puzzles.length : stepIdx, total: game.puzzles.length };
      case 'memory':
        return { done: Math.floor(matchedIds.length / 2), total: game.pairs.length };
      case 'action':
        return { done: finished ? game.steps.length : stepIdx, total: game.steps.length };
    }
  }, [game, finished, stepIdx, sortDone.length, matchedIds.length]);
  const progressPct = progressInfo.total > 0 ? Math.min(100, Math.round((progressInfo.done / progressInfo.total) * 100)) : 0;

  // === Handlers per Engine ===
  const handleQuizPick = (optionId: string, optionLabel: string) => {
    if (game.category !== 'quiz' || locked) return;
    const q = game.questions[stepIdx];
    if (optionId === q.answerId) {
      celebrateAndAdvance(
        `Benar sekali! ${q.fact}`,
        `Benar! ${q.fact}`,
        optionId,
        () => {
          if (stepIdx + 1 >= game.questions.length) {
            finishGame();
          } else {
            setStepIdx((i) => i + 1);
            setFeedback('idle');
            setFeedbackText('');
            setLocked(false);
          }
        }
      );
    } else {
      setFeedback('retry');
      setFeedbackText(`Itu ${optionLabel}. Yuk coba pilihan lain ya!`);
      if (!muted) {
        playGentleChime('retry');
        speak('', `Itu ${optionLabel}. Yuk coba lagi ya.`);
      }
    }
  };

  const handleCountPick = (val: number) => {
    if (game.category !== 'counting' || locked) return;
    const r = game.rounds[stepIdx];
    if (val === r.count) {
      celebrateAndAdvance(
        `Hebat! Jumlahnya tepat ${r.count}.`,
        `Hebat! Jumlahnya tepat ${r.count}.`,
        String(val),
        () => {
          if (stepIdx + 1 >= game.rounds.length) {
            finishGame();
          } else {
            setStepIdx((i) => i + 1);
            setFeedback('idle');
            setFeedbackText('');
            setLocked(false);
          }
        }
      );
    } else {
      setFeedback('retry');
      setFeedbackText('Belum pas, yuk hitung pelan-pelan bersama!');
      if (!muted) {
        playGentleChime('retry');
        speak('', 'Belum pas, yuk hitung pelan-pelan lagi.');
      }
    }
  };

  const handleSortPick = (targetGroup: 'A' | 'B') => {
    if (game.category !== 'sorting' || locked) return;
    const remaining = game.items.filter((it) => !sortDone.includes(it.id));
    const current = remaining[0];
    if (!current) return;

    if (current.group === targetGroup) {
      const nextDone = [...sortDone, current.id];
      const groupName = targetGroup === 'A' ? game.groupA.label : game.groupB.label;
      celebrateAndAdvance(
        `${current.label} masuk ke kelompok ${groupName}.`,
        `Benar! ${current.label} masuk ke ${groupName}!`,
        targetGroup,
        () => {
          setSortDone(nextDone);
          if (nextDone.length >= game.items.length) {
            finishGame();
          } else {
            setFeedback('idle');
            setFeedbackText('');
            setLocked(false);
          }
        },
        1300
      );
    } else {
      setFeedback('retry');
      setFeedbackText(`Coba cek lagi, ${current.label} cocok di keranjang satunya?`);
      if (!muted) {
        playGentleChime('retry');
        speak('', `Coba lagi ya, ${current.label} masuk kelompok mana?`);
      }
    }
  };

  const handlePatternPick = (token: ArenaPatternToken) => {
    if (game.category !== 'pattern' || locked) return;
    const p = game.puzzles[stepIdx];
    const isMatch = token.label === p.answer.label && token.color === p.answer.color;
    if (isMatch) {
      celebrateAndAdvance(
        `Tepat sekali! Berikutnya ${token.label}.`,
        `Tepat! Berikutnya ${token.label}.`,
        `${token.label}|${token.color}`,
        () => {
          if (stepIdx + 1 >= game.puzzles.length) {
            finishGame();
          } else {
            setStepIdx((i) => i + 1);
            setFeedback('idle');
            setFeedbackText('');
            setLocked(false);
          }
        }
      );
    } else {
      setFeedback('retry');
      setFeedbackText('Coba perhatikan lagi urutan polanya ya.');
      if (!muted) {
        playGentleChime('retry');
        speak('', 'Coba perhatikan lagi urutan polanya ya.');
      }
    }
  };

  const handleFlipCard = (uid: string) => {
    if (game.category !== 'memory' || locked) return;
    if (flippedIds.includes(uid) || matchedIds.includes(uid)) return;
    const card = memoryDeck.find((c) => c.uid === uid);
    if (!card) return;
    if (!muted) playGentleChime('tap');

    const nextFlipped = [...flippedIds, uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 1) {
      speak('', card.pair.label);
      return;
    }

    const first = memoryDeck.find((c) => c.uid === nextFlipped[0]);
    if (!first) return;
    if (first.pair.id === card.pair.id) {
      const nextMatched = [...matchedIds, first.uid, card.uid];
      setMatchedIds(nextMatched);
      setFlippedIds([]);

      const totalCardsAllRounds = game.pairs.length * 2;
      const roundCardIds = new Set(memoryDeck.map((c) => c.uid));
      const roundMatchedCount = nextMatched.filter((id) => roundCardIds.has(id)).length;

      if (nextMatched.length >= totalCardsAllRounds) {
        celebrateAndAdvance(
          `Cocok! Pasangan ${card.pair.label}.`,
          `Cocok! Pasangan ${card.pair.label}.`,
          card.pair.id,
          finishGame,
          1350
        );
      } else if (roundMatchedCount >= memoryDeck.length) {
        celebrateAndAdvance(
          `Cocok! Pasangan ${card.pair.label}. Ayo lanjut ronde berikutnya!`,
          `Ronde ${memRound + 1} selesai! Lanjut ronde berikutnya ya.`,
          card.pair.id,
          () => {
            setMemRound((r) => r + 1);
            setFlippedIds([]);
            setFeedback('idle');
            setFeedbackText('');
            setLocked(false);
          },
          1350
        );
      } else {
        setFeedback('correct');
        setFeedbackText(`Cocok! Pasangan ${card.pair.label}.`);
        setFireworkBurstId((n) => n + 1);
        if (!muted) {
          playGentleChime('success');
          speak('', `Cocok! Pasangan ${card.pair.label}.`);
        }
      }
    } else {
      setLocked(true);
      setFeedback('retry');
      setFeedbackText('Belum sama, ingat letaknya ya!');
      if (!muted) playGentleChime('retry');
      scheduleAdvance(() => {
        setFlippedIds([]);
        setLocked(false);
        setFeedback('idle');
      }, 900);
    }
  };

  const handleActionNext = () => {
    if (game.category !== 'action' || locked) return;
    setActionRunning(false);
    if (stepIdx + 1 >= game.steps.length) {
      celebrateAndAdvance('Hebat sekali! Semua langkah berhasil!', 'Hebat! Semua langkah selesai!', 'action-done', finishGame, 1250);
    } else {
      const next = stepIdx + 1;
      celebrateAndAdvance(
        'Hebat sekali! Yuk lanjut langkah berikutnya.',
        'Keren! Siap ke langkah berikutnya.',
        'action-step',
        () => {
          setStepIdx(next);
          setFeedback('idle');
          setFeedbackText('');
          setLocked(false);
          setActionSecLeft(game.steps[next].seconds);
        },
        1250
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className={`text-[11px] font-bold ${game.accentText}`}>
            {game.curriculum} · {ARENA_CATEGORY_LABELS[game.category]} · {game.ageLabel}
          </div>
          <h2 className="text-xl font-bold text-[#264653] leading-tight mt-0.5 flex items-center gap-2">
            <span className="truncate">{game.title}</span>
            {isCompleted && <CheckCircle2 className="w-5 h-5 text-[#2A9D8F] shrink-0" />}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!muted) stopSpeech();
            setVoiceLoading(false);
            setMuted((m) => !m);
          }}
          aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
          className="w-11 h-11 rounded-2xl bg-white border border-[#EAE2D3] flex items-center justify-center shrink-0 cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-5 h-5 text-[#6B848E]" />
          ) : (
            <Volume2 className="w-5 h-5 text-[#2A9D8F]" />
          )}
        </button>
      </div>

      {/* Game Storybook Cover Banner */}
      <div className="relative h-32 w-full rounded-3xl overflow-hidden border border-[#EAE2D3] bg-[#F7F3EB]">
        <img
          src={getArenaGameImage(game)}
          alt={game.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D353F]/80 via-[#1D353F]/20 to-transparent" />
        <p className="absolute bottom-3 left-4 right-4 text-xs font-semibold text-white/95 leading-snug line-clamp-2">
          {game.subtitle}
        </p>
      </div>

      {/* Voice Mode Bar */}
      {!muted && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#F7F3EB] border border-[#EAE2D3]">
          <div className="flex items-center gap-2 min-w-0">
            {voiceLoading ? (
              <Loader2 className="w-3.5 h-3.5 text-[#2A9D8F] animate-spin shrink-0" />
            ) : (
              <Sparkles className={`w-3.5 h-3.5 shrink-0 ${useAiVoice ? 'text-[#2A9D8F]' : 'text-[#6B848E]'}`} />
            )}
            <span className="text-[11px] font-semibold text-[#35515C] truncate">
              {voiceLoading
                ? 'Menyiapkan suara alami...'
                : voiceMode === 'local'
                ? 'Suara MP3 Lokal'
                : useAiVoice
                ? 'Suara AI Alami (ID/EN)'
                : 'Hemat Lokal (Perangkat)'}
            </span>
          </div>
          <button
            type="button"
            onClick={toggleAiVoice}
            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border shrink-0 cursor-pointer transition-colors ${
              useAiVoice
                ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white'
                : 'bg-white border-[#D6CBB8] text-[#45606A]'
            }`}
          >
            {useAiVoice ? 'AI Alami' : 'Hemat Lokal'}
          </button>
        </div>
      )}

      {voiceNotice && !muted && (
        <div className="rounded-xl bg-[#FCF5DE] border border-[#E8D595] px-3 py-2 text-[11px] font-semibold text-[#7A5D12]">
          {voiceNotice}
        </div>
      )}

      {/* Completion State */}
      {finished ? (
        <section className="relative overflow-hidden rounded-3xl bg-white border border-[#C2E3DC] p-6 text-center space-y-4 animate-pop-in">
          <FireworkBurst burstId={fireworkBurstId} />
          <div className="w-16 h-16 rounded-3xl bg-[#E6F4F1] text-[#2A9D8F] flex items-center justify-center mx-auto">
            <PartyPopper className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-[#264653]">Hebat Sekali!</h3>
            <p className="text-sm text-[#526E79]">
              Permainan <strong>{game.title}</strong> selesai dimainkan.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={resetGame}
              className="h-12 rounded-2xl bg-[#F7F3EB] hover:bg-[#EDE5D7] text-[#264653] text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Main Lagi</span>
            </button>
            <button
              type="button"
              onClick={onPickNext}
              className="h-12 rounded-2xl bg-[#2A9D8F] hover:bg-[#218075] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      ) : (
        <section className="relative overflow-hidden rounded-3xl bg-white border border-[#EAE2D3] p-5 space-y-4">
          <FireworkBurst burstId={fireworkBurstId} />
          {/* Calm progress indicator across 10–15 items */}
          <div className="h-2 w-full rounded-full bg-[#EFE7D8] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2A9D8F] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {/* === QUIZ ENGINE === */}
          {game.category === 'quiz' && (() => {
            const q = game.questions[stepIdx];
            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#526E79]">
                  <span>Pertanyaan {stepIdx + 1} / {game.questions.length}</span>
                  <button
                    type="button"
                    onClick={() => speak(q.audioSrc, q.prompt)}
                    className="inline-flex items-center gap-1 font-bold text-[#1E756B] cursor-pointer"
                  >
                    {voiceLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                    Bacakan
                  </button>
                </div>
                <p className="text-[17px] font-bold text-[#264653] leading-snug">{q.prompt}</p>
                <div className="space-y-2.5">
                  {q.options.map((o) => {
                    const isCelebrated = celebratedKey === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => handleQuizPick(o.id, o.label)}
                        className={`w-full min-h-[64px] px-4 py-3 rounded-2xl border-2 flex items-center justify-between gap-3 text-left transition-all active:scale-[0.98] cursor-pointer ${
                          isCelebrated
                            ? 'bg-[#E6F4F1] border-[#2A9D8F] ring-2 ring-[#E9C46A]/80 animate-gentle-bounce'
                            : 'bg-[#FFFDF9] hover:bg-[#E6F4F1]/60 border-[#EAE2D3] hover:border-[#2A9D8F]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <GameElementArt
                            label={o.label}
                            color={o.color}
                            objectKind={o.objectKind}
                            size={48}
                          />
                          <span className="text-[15px] font-bold text-[#264653] leading-snug">{o.label}</span>
                        </div>
                        {isCelebrated ? (
                          <CheckCircle2 className="w-5 h-5 text-[#2A9D8F] shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-[#8A9EA6] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* === COUNTING ENGINE === */}
          {game.category === 'counting' && (() => {
            const r = game.rounds[stepIdx];
            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#526E79]">
                  <span>Ronde {stepIdx + 1} / {game.rounds.length}</span>
                  <button
                    type="button"
                    onClick={() => speak(r.audioSrc, r.prompt)}
                    className="inline-flex items-center gap-1 font-bold text-[#1E756B] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    Bacakan
                  </button>
                </div>
                <p className="text-[17px] font-bold text-[#264653]">{r.prompt}</p>
                <div className="rounded-2xl bg-[#FFFDF9] border border-[#EAE2D3] p-4 flex items-center justify-center min-h-[116px]">
                  <CountableObjects kind={r.objectKind} count={r.count} />
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {r.choices.map((val) => {
                    const isCelebrated = celebratedKey === String(val);
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleCountPick(val)}
                        className={`h-16 rounded-2xl text-2xl font-bold tabular-nums border-2 transition-all active:scale-[0.96] cursor-pointer ${
                          isCelebrated
                            ? 'bg-[#2A9D8F] text-white border-[#218075] ring-2 ring-[#E9C46A]/80 animate-gentle-bounce'
                            : 'bg-[#E6F4F1] hover:bg-[#2A9D8F] hover:text-white text-[#264653] border-[#C2E3DC]'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* === SORTING ENGINE === */}
          {game.category === 'sorting' && (() => {
            const remaining = game.items.filter((it) => !sortDone.includes(it.id));
            const current = remaining[0];
            return (
              <div className="space-y-4">
                <div className="text-xs text-[#526E79] text-center tabular-nums">
                  Tersisa {remaining.length} dari {game.items.length} benda
                </div>
                {current && (
                  <div
                    className={`rounded-2xl border-2 p-5 text-center space-y-2.5 transition-all ${
                      celebratedKey
                        ? 'bg-[#E6F4F1]/60 border-[#2A9D8F] animate-gentle-bounce'
                        : 'bg-[#FFFDF9] border-[#EAE2D3]'
                    }`}
                  >
                    <div className="mx-auto flex items-center justify-center">
                      <GameElementArt label={current.label} color={current.color} size={76} />
                    </div>
                    <div className="text-xl font-bold text-[#264653]">{current.label}</div>
                    <button
                      type="button"
                      onClick={() => speak('', `${current.label}, masuk kelompok yang mana?`)}
                      className="text-xs font-semibold text-[#1E756B] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {voiceLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      Dengar nama
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleSortPick('A')}
                    className={`min-h-[84px] p-3 rounded-2xl border-2 text-center transition-all active:scale-[0.97] cursor-pointer ${game.groupA.bg} ${
                      celebratedKey === 'A'
                        ? 'border-[#2A9D8F] ring-2 ring-[#E9C46A]/80 animate-gentle-bounce'
                        : 'border-transparent hover:border-[#264653]/30'
                    }`}
                  >
                    <div className={`text-sm font-bold ${game.groupA.text}`}>{game.groupA.label}</div>
                    <div className="text-[11px] text-[#526E79] mt-0.5">{game.groupA.hint}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSortPick('B')}
                    className={`min-h-[84px] p-3 rounded-2xl border-2 text-center transition-all active:scale-[0.97] cursor-pointer ${game.groupB.bg} ${
                      celebratedKey === 'B'
                        ? 'border-[#2A9D8F] ring-2 ring-[#E9C46A]/80 animate-gentle-bounce'
                        : 'border-transparent hover:border-[#264653]/30'
                    }`}
                  >
                    <div className={`text-sm font-bold ${game.groupB.text}`}>{game.groupB.label}</div>
                    <div className="text-[11px] text-[#526E79] mt-0.5">{game.groupB.hint}</div>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* === PATTERN ENGINE === */}
          {game.category === 'pattern' && (() => {
            const p = game.puzzles[stepIdx];
            const isSolved = Boolean(celebratedKey);
            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#526E79]">
                  <span>Pola {stepIdx + 1} / {game.puzzles.length}</span>
                  <button
                    type="button"
                    onClick={() => speak(p.audioSrc, p.prompt)}
                    className="inline-flex items-center gap-1 font-bold text-[#1E756B] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    Bacakan
                  </button>
                </div>
                <p className="text-sm font-bold text-[#264653]">{p.prompt}</p>
                <div className="rounded-2xl bg-[#FFFDF9] border border-[#EAE2D3] p-3 flex items-center justify-center gap-1.5 flex-wrap">
                  {p.sequence.map((tok, idx) => (
                    <div key={idx} className="w-11 h-11 rounded-xl bg-white border border-[#EAE2D3] flex items-center justify-center">
                      <PatternShapeSvg token={tok} size={28} />
                    </div>
                  ))}
                  <div
                    className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center text-lg font-bold transition-all ${
                      isSolved
                        ? 'border-[#2A9D8F] bg-[#E6F4F1] ring-2 ring-[#E9C46A]/80 animate-gentle-bounce'
                        : 'border-dashed border-[#2A9D8F] bg-[#E6F4F1]/60 text-[#1E756B]'
                    }`}
                  >
                    {isSolved ? <PatternShapeSvg token={p.answer} size={28} /> : '?'}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {p.options.map((tok, idx) => {
                    const tokKey = `${tok.label}|${tok.color}`;
                    const isCelebrated = celebratedKey === tokKey;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handlePatternPick(tok)}
                        className={`min-h-[82px] p-2 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 active:scale-[0.96] cursor-pointer transition-all ${
                          isCelebrated
                            ? 'bg-[#E6F4F1] border-[#2A9D8F] ring-2 ring-[#E9C46A]/80 animate-gentle-bounce'
                            : 'bg-[#FFFDF9] hover:bg-[#E6F4F1] border-[#EAE2D3] hover:border-[#2A9D8F]'
                        }`}
                      >
                        <PatternShapeSvg token={tok} size={32} />
                        <span className="text-[10px] font-semibold text-[#526E79] text-center leading-tight">
                          {tok.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* === MEMORY ENGINE === */}
          {game.category === 'memory' && (
            <div className="space-y-3">
              <div className="text-xs text-[#526E79] text-center tabular-nums">
                Ronde {memRound + 1} / {memTotalRounds} · Ditemukan {Math.floor(matchedIds.length / 2)} / {game.pairs.length} pasang
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {memoryDeck.map((card) => {
                  const isOpen = flippedIds.includes(card.uid) || matchedIds.includes(card.uid);
                  const isMatched = matchedIds.includes(card.uid);
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      onClick={() => handleFlipCard(card.uid)}
                      className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all active:scale-[0.96] cursor-pointer ${
                        isMatched
                          ? 'bg-[#E6F4F1] border-[#2A9D8F]'
                          : isOpen
                          ? 'bg-white border-[#F4A261]'
                          : 'bg-[#264653] border-[#264653] text-[#E9C46A]'
                      }`}
                    >
                      {isOpen ? (
                        <>
                          <GameElementArt
                            label={card.pair.label}
                            color={card.pair.color}
                            objectKind={card.pair.objectKind}
                            size={54}
                          />
                          <span className="text-[10px] font-bold text-[#264653] text-center px-1 leading-tight">
                            {card.pair.label}
                          </span>
                        </>
                      ) : (
                        <span className="text-2xl font-bold">?</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* === ACTION CO-PLAY ENGINE === */}
          {game.category === 'action' && (() => {
            const st = game.steps[stepIdx];
            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#526E79]">
                  <span>Langkah {stepIdx + 1} / {game.steps.length}</span>
                  <button
                    type="button"
                    onClick={() => speak(st.audioSrc, `${st.title}. ${st.instruction}`)}
                    className="inline-flex items-center gap-1 font-bold text-[#1E756B] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    Bacakan
                  </button>
                </div>
                <div className="rounded-2xl bg-[#FEF1E4]/70 border border-[#F3DBC2] p-5 text-center space-y-2.5">
                  {game.id === 'ag-082' ? (
                    <PosePohonStepArt stepTitle={st.title} />
                  ) : (
                    <div className="mx-auto flex items-center justify-center">
                      <GameElementArt label={st.title} fallbackLabel={game.title} color="#F4A261" size={72} />
                    </div>
                  )}
                  <h3 className="text-lg font-bold text-[#264653]">{st.title}</h3>
                  <p className="text-[15px] leading-relaxed text-[#35515C]">{st.instruction}</p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (actionRunning) {
                          setActionRunning(false);
                        } else {
                          setActionSecLeft(actionSecLeft > 0 ? actionSecLeft : st.seconds);
                          setActionRunning(true);
                          speak(st.audioSrc, `${st.title}. ${st.instruction}`);
                        }
                      }}
                      className="h-10 px-4 rounded-xl bg-white border border-[#E8CAA8] text-xs font-bold text-[#B25E21] tabular-nums cursor-pointer"
                    >
                      {actionRunning
                        ? `Jeda · ${actionSecLeft} dtk`
                        : actionSecLeft > 0 && actionSecLeft < st.seconds
                        ? `Lanjut · ${actionSecLeft} dtk`
                        : `Mulai Hitungan (${st.seconds} dtk)`}
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#275A54] bg-[#E6F4F1] border border-[#C2E3DC] rounded-xl px-3 py-2">
                  <strong>Tips orang tua:</strong> {game.realWorldTip}
                </p>
                <button
                  type="button"
                  onClick={handleActionNext}
                  className="w-full h-12 rounded-2xl bg-[#2A9D8F] hover:bg-[#218075] text-white text-sm font-bold cursor-pointer"
                >
                  {stepIdx + 1 >= game.steps.length ? 'Selesai Bermain!' : 'Lanjut ke Langkah Berikutnya'}
                </button>
              </div>
            );
          })()}

          {/* Gentle feedback */}
          {feedback !== 'idle' && feedbackText && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-semibold text-center animate-pop-in ${
                feedback === 'correct'
                  ? 'bg-[#E6F4F1] text-[#1E756B]'
                  : 'bg-[#FEF1E4] text-[#B25E21]'
              }`}
            >
              {feedbackText}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
