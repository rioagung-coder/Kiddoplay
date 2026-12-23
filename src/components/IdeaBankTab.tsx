import { useMemo, useState } from 'react';
import { Lock, Search, X } from 'lucide-react';
import {
  Activity,
  ActivityCategory,
  ActivitySituation,
  AgeGroup,
  CurriculumType,
} from '../types';
import { ACTIVITIES } from '../data/activities';
import { ActivityCard } from './ActivityCard';

interface IdeaBankTabProps {
  ageGroup: AgeGroup;
  completedIds: Set<string>;
  isPremium: boolean;
  onToggleComplete: (activity: Activity) => void;
  onOpenPaywall: (reason: string) => void;
}

const CURRICULUMS: Array<'Semua' | CurriculumType> = [
  'Semua',
  'Montessori',
  'Reggio Emilia',
  'EYFS',
];

const CATEGORIES: Array<'Semua' | ActivityCategory> = [
  'Semua',
  'Sensorik',
  'Motorik Halus',
  'Motorik Kasar',
  'Bahasa',
  'Kemandirian',
];

const SITUATIONS: Array<'Semua' | ActivitySituation> = [
  'Semua',
  'Tanpa Persiapan',
  'Di Dalam Mobil',
  'Saat Hujan',
];

export function IdeaBankTab({
  ageGroup,
  completedIds,
  isPremium,
  onToggleComplete,
  onOpenPaywall,
}: IdeaBankTabProps) {
  const [query, setQuery] = useState('');
  const [curriculum, setCurriculum] = useState<'Semua' | CurriculumType>('Semua');
  const [category, setCategory] = useState<'Semua' | ActivityCategory>('Semua');
  const [situation, setSituation] = useState<'Semua' | ActivitySituation>('Semua');
  const [ageScope, setAgeScope] = useState<'child' | 'all'>('all');

  const filteredActivities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ACTIVITIES.filter((item) => {
      if (ageScope === 'child' && item.ageGroup !== ageGroup) return false;
      if (curriculum !== 'Semua' && item.curriculum !== curriculum) return false;
      if (category !== 'Semua' && item.category !== category) return false;
      if (situation !== 'Semua' && item.situation !== situation) return false;
      if (q) {
        const haystack = [
          item.title,
          item.curriculum,
          item.curriculumFocus,
          item.category,
          item.situation,
          ...item.materials,
          item.benefit,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [ageGroup, ageScope, curriculum, category, situation, query]);

  const clearFilters = () => {
    setQuery('');
    setCurriculum('Semua');
    setCategory('Semua');
    setSituation('Semua');
    setAgeScope('all');
  };

  const hasActiveFilters =
    query ||
    curriculum !== 'Semua' ||
    category !== 'Semua' ||
    situation !== 'Semua' ||
    ageScope !== 'all';

  return (
    <div className="px-4 pt-5 pb-24 space-y-4">
      {/* Header */}
      <header className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[24px] leading-tight font-bold text-[#264653]">Bank Ide Main</h1>
          <p className="text-xs text-[#526E79] mt-0.5 tabular-nums">
            {ACTIVITIES.length} ide · Montessori, Reggio & EYFS
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F2ECE0] rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setAgeScope('child')}
            className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
              ageScope === 'child'
                ? 'bg-white text-[#264653] shadow-xs'
                : 'text-[#526E79]'
            }`}
          >
            Sesuai Usia
          </button>
          <button
            type="button"
            onClick={() => setAgeScope('all')}
            className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
              ageScope === 'all'
                ? 'bg-white text-[#264653] shadow-xs'
                : 'text-[#526E79]'
            }`}
          >
            Semua
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#6B848E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari ide, kurikulum, atau bahan..."
          className="w-full h-12 pl-11 pr-10 rounded-2xl bg-white border border-[#DFD5C3] text-sm text-[#264653] placeholder:text-[#8FA2AA] focus:outline-none focus:border-[#2A9D8F] focus:ring-3 focus:ring-[#2A9D8F]/15"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Hapus pencarian"
            className="w-8 h-8 flex items-center justify-center rounded-full text-[#6B848E] hover:bg-[#F7F3EB] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Curriculum Filter Chips */}
      <section aria-label="Filter kurikulum">
        <div className="text-xs font-semibold text-[#526E79] mb-2">Kurikulum</div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          {CURRICULUMS.map((curr) => {
            const active = curriculum === curr;
            return (
              <button
                key={curr}
                type="button"
                onClick={() => setCurriculum(curr)}
                className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold border transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#264653] border-[#264653] text-white'
                    : 'bg-white border-[#EAE2D3] text-[#264653] hover:border-[#264653]/50'
                }`}
              >
                {curr}
              </button>
            );
          })}
        </div>
      </section>

      {/* Category Filter Chips */}
      <section aria-label="Filter kategori">
        <div className="text-xs font-semibold text-[#526E79] mb-2">Kategori</div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold border transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white'
                    : 'bg-white border-[#EAE2D3] text-[#264653] hover:border-[#2A9D8F]/50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Situation Filter Chips */}
      <section aria-label="Filter situasi">
        <div className="text-xs font-semibold text-[#526E79] mb-2">Situasi</div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          {SITUATIONS.map((sit) => {
            const active = situation === sit;
            const isSpecial = sit === 'Di Dalam Mobil' || sit === 'Saat Hujan';
            return (
              <button
                key={sit}
                type="button"
                onClick={() => setSituation(sit)}
                className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold border transition-all shrink-0 cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#F4A261] border-[#F4A261] text-[#264653]'
                    : 'bg-white border-[#EAE2D3] text-[#264653] hover:border-[#F4A261]'
                }`}
              >
                <span>{sit}</span>
                {isSpecial && !isPremium && <Lock className="w-3 h-3 opacity-70" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Count Line */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-xs font-medium text-[#526E79] tabular-nums">
          Menampilkan {filteredActivities.length} aktivitas
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-[#2A9D8F] hover:underline cursor-pointer"
          >
            Reset filter
          </button>
        )}
      </div>

      {/* Results */}
      {filteredActivities.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EAE2D3] p-8 text-center">
          <p className="text-base font-bold text-[#264653] mb-1">Belum ketemu ide yang cocok</p>
          <p className="text-sm text-[#526E79] mb-4">
            Coba kata kunci lain seperti Montessori, kardus, sendok, atau hapus filter yang aktif.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="h-11 px-5 rounded-xl bg-[#2A9D8F] text-white text-sm font-bold cursor-pointer"
          >
            Tampilkan Semua Ide
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredActivities.map((activity) => {
            const locked = Boolean(activity.isPremiumLocked && !isPremium);
            return (
              <div key={activity.id} className="space-y-1">
                {ageScope === 'all' && (
                  <div className="px-1 text-[11px] font-medium text-[#6B848E]">
                    {activity.ageGroup === 'batita' ? 'Batita 1–3 th' : 'Pra-Sekolah 3–5 th'}
                  </div>
                )}
                <ActivityCard
                  activity={activity}
                  isCompleted={completedIds.has(activity.id)}
                  onToggleComplete={onToggleComplete}
                  locked={locked}
                  onUnlockClick={() =>
                    onOpenPaywall(
                      `Aktivitas "${activity.title}" (${activity.curriculum}) termasuk koleksi Akses Penuh Kiddo Play.`
                    )
                  }
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
