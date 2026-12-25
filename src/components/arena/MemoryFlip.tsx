import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw } from 'lucide-react';
import { playGentleChime, queuePrefetchAiVoices, speakText, stopSpeech } from '../../utils/speech';
import { FireworkBurst } from './FireworkBurst';
import { GameElementArt } from './GameElementArt';

interface MemorySymbol {
  key: string;
  label: string;
  color: string;
}

const SYMBOLS: MemorySymbol[] = [
  { key: 'sun', label: 'Matahari', color: '#E09F2E' },
  { key: 'leaf', label: 'Daun', color: '#2A9D8F' },
  { key: 'fish', label: 'Ikan', color: '#4B82A8' },
  { key: 'bird', label: 'Burung', color: '#D97A32' },
];

interface DeckCard {
  id: string;
  symbol: MemorySymbol;
}

function buildDeck(): DeckCard[] {
  const chosen = [...SYMBOLS].sort(() => Math.random() - 0.5).slice(0, 3);
  const deck: DeckCard[] = [];
  chosen.forEach((symbol) => {
    deck.push({ id: `${symbol.key}-a`, symbol });
    deck.push({ id: `${symbol.key}-b`, symbol });
  });
  return deck.sort(() => Math.random() - 0.5);
}

export function MemoryFlip() {
  const [deck, setDeck] = useState<DeckCard[]>(() => buildDeck());
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [lockBoard, setLockBoard] = useState(false);
  const [fireworkBurstId, setFireworkBurstId] = useState(0);
  const [roundSeed, setRoundSeed] = useState(0);
  const retryTimerRef = useRef<number | null>(null);

  const isAllDone = matchedKeys.length === 3;

  useEffect(() => {
    speakText('Yuk ketuk dua kartu untuk mencari gambar yang sama!', { lang: 'id-ID' });
    const uniqueLabels = Array.from(new Set(deck.map((c) => c.symbol.label)));
    const voiceOpts = { lang: 'id-ID' as const, voice: 'Kore' as const, quality: 'standard' as const };
    queuePrefetchAiVoices(uniqueLabels.map((label) => ({ text: label, options: voiceOpts })));
  }, [roundSeed, deck]);

  useEffect(() => {
    return () => {
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
      stopSpeech();
    };
  }, []);

  const handleFlip = (card: DeckCard) => {
    if (lockBoard) return;
    if (flippedIds.includes(card.id)) return;
    if (matchedKeys.includes(card.symbol.key)) return;

    playGentleChime('tap');
    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 1) {
      speakText(card.symbol.label, { lang: 'id-ID' });
      return;
    }

    const firstCard = deck.find((c) => c.id === nextFlipped[0]);
    if (!firstCard) return;

    if (firstCard.symbol.key === card.symbol.key) {
      const nextMatched = [...matchedKeys, card.symbol.key];
      setMatchedKeys(nextMatched);
      setFlippedIds([]);
      setFireworkBurstId((n) => n + 1);
      playGentleChime(nextMatched.length === 3 ? 'complete' : 'success');
      speakText(
        nextMatched.length === 3
          ? `Hore! Semua pasangan ${card.symbol.label} berhasil ditemukan!`
          : `Cocok! Dua gambar ${card.symbol.label}.`,
        { lang: 'id-ID' }
      );
    } else {
      setLockBoard(true);
      playGentleChime('retry');
      speakText(`Ini ${card.symbol.label}, belum sama ya. Coba ingat letaknya.`, {
        lang: 'id-ID',
      });
      retryTimerRef.current = window.setTimeout(() => {
        retryTimerRef.current = null;
        setFlippedIds([]);
        setLockBoard(false);
      }, 950);
    }
  };

  const handleRestart = () => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    stopSpeech();
    setDeck(buildDeck());
    setFlippedIds([]);
    setMatchedKeys([]);
    setLockBoard(false);
    setFireworkBurstId(0);
    setRoundSeed((s) => s + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold text-[#B25E21]">Reggio & EYFS · Memori</span>
          <h2 className="text-xl font-bold text-[#264653] leading-tight">
            Sound & Memory Flip
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#FEF1E4] text-[#B25E21] text-xs font-bold tabular-nums">
          {matchedKeys.length}/3 pasang
        </span>
      </div>

      <p className="text-xs text-[#526E79]">
        Ketuk dua kartu untuk mencari gambar kembar dengan tenang bersama si kecil.
      </p>

      {isAllDone && (
        <div className="rounded-3xl bg-[#E6F4F1] border border-[#BBDED6] p-5 text-center space-y-2 animate-pop-in">
          <CheckCircle2 className="w-10 h-10 text-[#2A9D8F] mx-auto" />
          <div className="text-base font-bold text-[#264653]">Hebat! Semua Kembar Ketemu</div>
          <button
            type="button"
            onClick={handleRestart}
            className="h-10 px-4 rounded-xl bg-[#2A9D8F] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Acak Kartu Baru</span>
          </button>
        </div>
      )}

      <div className="relative overflow-hidden rounded-3xl p-1">
        <FireworkBurst burstId={fireworkBurstId} />
        <div className="grid grid-cols-3 gap-3">
          {deck.map((card) => {
            const isMatched = matchedKeys.includes(card.symbol.key);
            const isRevealed = isMatched || flippedIds.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleFlip(card)}
                className={`aspect-square rounded-3xl border-2 flex flex-col items-center justify-center gap-1 transition-all active:scale-[0.96] cursor-pointer ${
                  isMatched
                    ? 'bg-[#E6F4F1] border-[#2A9D8F]'
                    : isRevealed
                    ? 'bg-white border-[#F4A261]'
                    : 'bg-[#F7F3EB] border-[#E4DAC7] hover:border-[#2A9D8F]/50'
                }`}
              >
                {isRevealed ? (
                  <>
                    <GameElementArt
                      label={card.symbol.label}
                      color={card.symbol.color}
                      size={58}
                    />
                    <span className="text-[11px] font-bold text-[#264653]">
                      {card.symbol.label}
                    </span>
                  </>
                ) : (
                  <HelpCircle className="w-8 h-8 text-[#9E937D]" strokeWidth={1.8} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {!isAllDone && (
        <button
          type="button"
          onClick={handleRestart}
          className="w-full h-11 rounded-2xl bg-[#F7F3EB] text-[#264653] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Ulangi Permainan</span>
        </button>
      )}
    </div>
  );
}
