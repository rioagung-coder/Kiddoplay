import { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, Volume2 } from 'lucide-react';
import { PHONICS_CATEGORIES, PhonicsCardItem, PhonicsCategoryId } from '../../data/arenaData';
import {
  ANIMAL_HABITAT_FILTERS,
  ANIMAL_PHONICS_ITEMS,
  AnimalHabitatId,
  AnimalPhonicsItem,
} from '../../data/phonicsAnimals';
import {
  WORD_PHONICS_ITEMS,
  WORD_TOPIC_FILTERS,
  WordPhonicsItem,
  WordTopicId,
} from '../../data/phonicsWords';
import { isSpeechSupported, playAudio, stopSpeech } from '../../utils/speech';
import { IllustratedIconTile, matchIllustratedIcon } from './IllustratedIconTile';
import { CountableObjects, PhonicsObjectArt } from './PhonicsObjectArt';

export function PhonicsStudio() {
  const [activeCat, setActiveCat] = useState<PhonicsCategoryId>('letters');
  const [lang, setLang] = useState<'id' | 'en'>('id');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const [animalHabitat, setAnimalHabitat] = useState<AnimalHabitatId>('all');
  const [animalQuery, setAnimalQuery] = useState('');
  const [wordTopic, setWordTopic] = useState<WordTopicId>('all');
  const [wordQuery, setWordQuery] = useState('');

  useEffect(() => {
    playAudio('', 'Yuk ketuk kartu untuk mendengar suaranya!', {
      lang: 'id-ID',
      rate: 0.94,
    });
    return () => stopSpeech();
  }, []);

  const currentCategory =
    PHONICS_CATEGORIES.find((c) => c.id === activeCat) ?? PHONICS_CATEGORIES[0];

  const filteredAnimals = useMemo(() => {
    const q = animalQuery.trim().toLowerCase();
    return ANIMAL_PHONICS_ITEMS.filter((item) => {
      const matchHabitat = animalHabitat === 'all' || item.habitat === animalHabitat;
      const matchQuery =
        !q ||
        item.labelId.toLowerCase().includes(q) ||
        item.labelEn.toLowerCase().includes(q) ||
        item.soundLabel.toLowerCase().includes(q);
      return matchHabitat && matchQuery;
    });
  }, [animalHabitat, animalQuery]);

  const filteredWords = useMemo(() => {
    const q = wordQuery.trim().toLowerCase();
    return WORD_PHONICS_ITEMS.filter((item) => {
      const matchTopic = wordTopic === 'all' || item.topic === wordTopic;
      const matchQuery =
        !q ||
        item.labelId.toLowerCase().includes(q) ||
        item.labelEn.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q);
      return matchTopic && matchQuery;
    });
  }, [wordTopic, wordQuery]);

  const visibleItems: PhonicsCardItem[] =
    activeCat === 'animals'
      ? filteredAnimals
      : activeCat === 'words'
      ? filteredWords
      : currentCategory.items;

  const handleTapCard = (item: PhonicsCardItem) => {
    setNoticeMsg(null);
    let fallbackText = lang === 'id' ? item.speakId : item.speakEn;
    const audioFile = lang === 'id' ? item.audioSrc : item.audioSrcEn || item.audioSrc;

    if (activeCat === 'animals') {
      const a = item as AnimalPhonicsItem;
      fallbackText = lang === 'id' ? a.speakId : a.speakEn;
    } else if (activeCat === 'words') {
      const w = item as WordPhonicsItem;
      fallbackText = lang === 'id' ? w.speakBilingualId : w.speakBilingualEn;
    }

    setLoadingId(null);
    setSpeakingId(item.id);
    playAudio(audioFile, fallbackText, {
      lang: lang === 'id' ? 'id-ID' : 'en-US',
      rate: activeCat === 'animals' ? 0.96 : 0.9,
      pitch: activeCat === 'animals' ? 1.12 : 1.04,
      onStart: () => {
        setLoadingId(null);
        setSpeakingId(item.id);
      },
      onEnd: () => {
        setLoadingId((curr) => (curr === item.id ? null : curr));
        setSpeakingId((curr) => (curr === item.id ? null : curr));
      },
      onError: (msg) => {
        setNoticeMsg(msg);
        setLoadingId((curr) => (curr === item.id ? null : curr));
        setSpeakingId((curr) => (curr === item.id ? null : curr));
      },
    });
  };

  const gridClass =
    activeCat === 'letters'
      ? 'grid grid-cols-3 gap-2.5'
      : 'grid grid-cols-2 gap-3';

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold text-[#7F6111]">EYFS · Communication</span>
          <h2 className="text-xl font-bold text-[#264653] leading-tight">
            Sound & Phonics Studio
          </h2>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F2ECE0] rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setLang('id')}
            className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold cursor-pointer ${
              lang === 'id' ? 'bg-white text-[#264653] shadow-xs' : 'text-[#526E79]'
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold cursor-pointer ${
              lang === 'en' ? 'bg-white text-[#264653] shadow-xs' : 'text-[#526E79]'
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* Category Chips with totals */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
        {PHONICS_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              stopSpeech();
              setSpeakingId(null);
              setLoadingId(null);
              setNoticeMsg(null);
              setActiveCat(cat.id);
            }}
            className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold border transition-all shrink-0 cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeCat === cat.id
                ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white'
                : 'bg-white border-[#EAE2D3] text-[#264653]'
            }`}
          >
            <span>{cat.label}</span>
            <span
              className={`text-[10px] font-bold tabular-nums ${
                activeCat === cat.id ? 'text-white/85' : 'text-[#6B848E]'
              }`}
            >
              {cat.items.length}
            </span>
          </button>
        ))}
      </div>

      {/* Sub-filter & search for Animals (58 items) */}
      {activeCat === 'animals' && (
        <div className="space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B848E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={animalQuery}
              onChange={(e) => setAnimalQuery(e.target.value)}
              placeholder="Cari hewan (mis. Gajah, Kucing, Owl...)"
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-[#EAE2D3] text-sm text-[#264653] placeholder:text-[#8A9EA6] focus:outline-none focus:border-[#2A9D8F]"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
            {ANIMAL_HABITAT_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAnimalHabitat(f.id)}
                className={`min-h-[32px] px-3 rounded-full text-[11px] font-semibold border transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                  animalHabitat === f.id
                    ? 'bg-[#264653] border-[#264653] text-white'
                    : 'bg-[#F7F3EB] border-[#E4DAC8] text-[#45606A]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sub-filter & search for Words ID/EN (58 items) */}
      {activeCat === 'words' && (
        <div className="space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B848E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={wordQuery}
              onChange={(e) => setWordQuery(e.target.value)}
              placeholder="Cari kosakata ID atau Inggris..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-[#EAE2D3] text-sm text-[#264653] placeholder:text-[#8A9EA6] focus:outline-none focus:border-[#2A9D8F]"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
            {WORD_TOPIC_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setWordTopic(f.id)}
                className={`min-h-[32px] px-3 rounded-full text-[11px] font-semibold border transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                  wordTopic === f.id
                    ? 'bg-[#264653] border-[#264653] text-white'
                    : 'bg-[#F7F3EB] border-[#E4DAC8] text-[#45606A]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {!isSpeechSupported() && (
        <p className="text-xs text-[#7F5432] bg-[#FEF1E4] border border-[#F2CFA8] rounded-xl p-3">
          Peramban ini tidak mendukung suara otomatis. Orang tua tetap bisa membacakan kartu
          dengan suara hangat bersama si kecil.
        </p>
      )}

      {noticeMsg && (
        <p className="text-xs leading-relaxed text-[#6E5418] bg-[#FCF5DE] border border-[#E9D796] rounded-xl px-3 py-2">
          {noticeMsg}
        </p>
      )}

      <p className="text-xs text-[#526E79]">
        {activeCat === 'letters' && 'Lengkap A–Z! Ketuk huruf untuk mendengar pelafalannya.'}
        {activeCat === 'numbers' && 'Ajak si kecil menunjuk & menghitung objek satu per satu.'}
        {activeCat === 'colors' && 'Kenalkan 14 warna lengkap bersama benda nyata di sekitarnya.'}
        {activeCat === 'animals' &&
          `Tersedia ${filteredAnimals.length} hewan dengan suara ekspresif (${lang === 'id' ? 'ID' : 'EN'}).`}
        {activeCat === 'words' &&
          `Ketuk kartu (${filteredWords.length} kata) untuk mendengar pelafalan Bahasa Indonesia + artinya dalam Bahasa Inggris.`}
      </p>

      {/* Interactive Card Grid */}
      {visibleItems.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EAE2D3] p-6 text-center text-sm text-[#526E79]">
          Belum ada kartu yang cocok dengan pencarianmu.
        </div>
      ) : (
        <div className={gridClass}>
          {visibleItems.map((item) => {
            const isSpeaking = speakingId === item.id;
            const isLoading = loadingId === item.id;
            const animalItem = activeCat === 'animals' ? (item as AnimalPhonicsItem) : null;
            const wordItem = activeCat === 'words' ? (item as WordPhonicsItem) : null;
            const matchedTile =
              activeCat === 'animals' || activeCat === 'words'
                ? matchIllustratedIcon(item.labelId) ?? matchIllustratedIcon(item.labelEn)
                : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTapCard(item)}
                className={`${
                  activeCat === 'letters' ? 'min-h-[104px] p-3' : 'min-h-[126px] p-3.5'
                } rounded-3xl border-2 text-left flex flex-col justify-between transition-all active:scale-[0.97] cursor-pointer ${
                  isSpeaking
                    ? 'bg-[#E6F4F1] border-[#2A9D8F] shadow-sm'
                    : `${item.tint} border-[#EAE2D3] hover:border-[#2A9D8F]/50`
                }`}
              >
                {/* Top visual row */}
                <div className="flex items-start justify-between gap-2 w-full">
                  {activeCat === 'colors' && item.swatchHex && item.objectKind ? (
                    <div className="flex items-center gap-2">
                      <span
                        className="w-8 h-8 rounded-full border border-[#264653]/15 shrink-0"
                        style={{ backgroundColor: item.swatchHex }}
                      />
                      <PhonicsObjectArt kind={item.objectKind} size={42} />
                    </div>
                  ) : activeCat === 'numbers' ? (
                    <span
                      className="text-3xl font-bold text-[#264653] leading-none tabular-nums"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {item.symbol}
                    </span>
                  ) : animalItem && matchedTile ? (
                    <IllustratedIconTile id={matchedTile} size={52} />
                  ) : wordItem ? (
                    <div className="flex items-center gap-2">
                      {matchedTile && <IllustratedIconTile id={matchedTile} size={46} />}
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#264653] border border-[#264653]/10">
                        {wordItem.hint}
                      </span>
                    </div>
                  ) : (
                    <span
                      className={`${
                        activeCat === 'letters' ? 'text-[30px]' : 'text-3xl'
                      } font-bold text-[#264653] leading-none`}
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {item.symbol}
                    </span>
                  )}

                  {isLoading ? (
                    <Loader2 className="w-4 h-4 shrink-0 text-[#2A9D8F] animate-spin" />
                  ) : (
                    <Volume2
                      className={`w-4 h-4 shrink-0 ${
                        isSpeaking ? 'text-[#2A9D8F]' : 'text-[#6B848E]'
                      }`}
                    />
                  )}
                </div>

                {/* Countable objects for Numbers */}
                {activeCat === 'numbers' && item.count && item.objectKind && (
                  <div className="my-2">
                    <CountableObjects kind={item.objectKind} count={item.count} />
                  </div>
                )}

                {/* Label row */}
                <div className={activeCat === 'numbers' ? '' : 'mt-2.5'}>
                  {wordItem ? (
                    <>
                      <div className="text-[15px] font-bold text-[#264653] leading-snug">
                        {lang === 'id' ? wordItem.labelId : wordItem.labelEn}
                      </div>
                      <div className="text-xs font-semibold text-[#1E756B] mt-0.5">
                        {lang === 'id' ? `EN: ${wordItem.labelEn}` : `ID: ${wordItem.labelId}`}
                      </div>
                    </>
                  ) : animalItem ? (
                    <>
                      <div className="text-sm font-bold text-[#264653] leading-snug">
                        {lang === 'id' ? animalItem.labelId : animalItem.labelEn}
                      </div>
                      <div className="text-[11px] font-medium text-[#526E79] mt-0.5">
                        {lang === 'id' ? animalItem.labelEn : animalItem.labelId}
                      </div>
                      <div className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-white/80 text-[10px] font-bold text-[#B25E21]">
                        {animalItem.soundLabel}
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        className={`${
                          activeCat === 'letters' ? 'text-xs' : 'text-sm'
                        } font-bold text-[#264653] leading-snug truncate`}
                      >
                        {lang === 'id' ? item.labelId : item.labelEn}
                      </div>
                      <div className="text-[11px] text-[#526E79] mt-0.5 truncate">
                        {activeCat === 'letters'
                          ? `${item.labelEn} · /${item.hint}/`
                          : activeCat === 'colors'
                          ? `${lang === 'id' ? item.labelEn : item.labelId} · ${item.hint}`
                          : `${lang === 'id' ? item.labelEn : item.labelId} · ${item.hint}`}
                      </div>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
