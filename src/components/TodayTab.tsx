import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Clock3, Flame, Lock } from 'lucide-react';
import { Activity, UserProfile } from '../types';
import { getDailyMissions, TOTAL_MISSION_DAYS } from '../data/activities';
import {
  formatDurationIndo,
  FREE_DAYS_LIMIT,
  getAgeLabel,
  getGreetingTime,
  PRICE_TEXT,
} from '../utils/storage';
import { ActivityCard } from './ActivityCard';

interface TodayTabProps {
  profile: UserProfile;
  selectedDay: number;
  onSelectDay: (day: number) => void;
  streakDays: number;
  weeklyMinutes: number;
  completedIds: Set<string>;
  completedCountByDay: Record<number, number>;
  isPremium: boolean;
  onToggleComplete: (activity: Activity) => void;
  onOpenProfileModal: () => void;
  onOpenPaywall: (reason: string) => void;
}

const DAY_LIST = Array.from({ length: TOTAL_MISSION_DAYS }, (_, i) => i + 1);
const WEEK_RANGES = [
  { label: 'Mgg 1', start: 1, end: 7 },
  { label: 'Mgg 2', start: 8, end: 14 },
  { label: 'Mgg 3', start: 15, end: 21 },
  { label: 'Mgg 4', start: 22, end: TOTAL_MISSION_DAYS },
];

export function TodayTab({
  profile,
  selectedDay,
  onSelectDay,
  streakDays,
  weeklyMinutes,
  completedIds,
  completedCountByDay,
  isPremium,
  onToggleComplete,
  onOpenProfileModal,
  onOpenPaywall,
}: TodayTabProps) {
  const [durationFilter, setDurationFilter] = useState<'all' | 15 | 30>('all');
  const dayBtnRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  useEffect(() => {
    const el = dayBtnRefs.current[selectedDay];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [selectedDay]);

  const isDayLocked = selectedDay > FREE_DAYS_LIMIT && !isPremium;
  const missions = getDailyMissions(profile.ageGroup, selectedDay, durationFilter);
  const completedTodayCount = missions.filter((m) => completedIds.has(m.id)).length;
  const progressPct =
    missions.length > 0 ? Math.min(100, (completedTodayCount / missions.length) * 100) : 0;

  return (
    <div className="px-4 pt-5 pb-24 space-y-5">
      {/* Header Greeting */}
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#526E79]">{getGreetingTime()}, Ayah & Bunda</p>
          <h1 className="text-[24px] leading-tight font-bold text-[#264653] mt-0.5 truncate">
            Waktunya Main, {profile.childName}
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenProfileModal}
          className="min-h-[40px] px-3 rounded-xl bg-white border border-[#EAE2D3] hover:border-[#2A9D8F] text-xs font-semibold text-[#264653] flex items-center gap-1 shrink-0 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>{getAgeLabel(profile.ageGroup)}</span>
          <ChevronRight className="w-3.5 h-3.5 text-[#526E79]" />
        </button>
      </header>

      {/* Streak Bebas Layar Card */}
      <section className="rounded-3xl bg-[#264653] text-white p-5 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-[#2A9D8F]/25 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -left-6 -bottom-10 w-28 h-28 rounded-full bg-[#E9C46A]/15 pointer-events-none"
        />

        <div className="relative flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#F4A261] text-[#264653] flex items-center justify-center shrink-0">
              <Flame className="w-6 h-6" strokeWidth={2.3} />
            </div>
            <div>
              <div className="text-xs text-[#C7DCE0] font-medium">Streak Bebas Layar</div>
              <div className="text-2xl font-bold tabular-nums leading-tight mt-0.5">
                {streakDays} Hari
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs text-[#C7DCE0] font-medium">Minggu Ini</div>
            <div className="text-lg font-bold tabular-nums text-[#E9C46A] leading-tight mt-0.5">
              {formatDurationIndo(weeklyMinutes)}
            </div>
          </div>
        </div>

        <div className="relative mt-4 pt-3.5 border-t border-white/15 flex items-center justify-between gap-3">
          <span className="text-xs text-[#DCE9EC]">
            Progres misi Hari ke-{selectedDay}:{' '}
            <strong className="text-white tabular-nums">
              {completedTodayCount}/{missions.length}
            </strong>{' '}
            selesai
          </span>
          <div className="w-24 h-2 rounded-full bg-white/15 overflow-hidden shrink-0">
            <div
              className="h-full bg-[#E9C46A] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Day Scroller (Hari ke-1 sampai Hari ke-30) */}
      <section aria-label="Pilih hari misi" className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#264653]">Jadwal Misi 30 Hari</h2>
          <span className="text-xs text-[#526E79]">
            {isPremium ? '30 hari terbuka' : 'Hari 1–3 gratis'}
          </span>
        </div>

        {/* Week Quick-Jump Chips */}
        <div className="grid grid-cols-4 gap-1.5">
          {WEEK_RANGES.map((wk) => {
            const inWeek = selectedDay >= wk.start && selectedDay <= wk.end;
            return (
              <button
                key={wk.label}
                type="button"
                onClick={() => onSelectDay(wk.start)}
                className={`min-h-[34px] px-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                  inWeek
                    ? 'bg-[#264653] border-[#264653] text-white'
                    : 'bg-[#F7F3EB] border-[#E4DAC7] text-[#45606A] hover:border-[#2A9D8F]/50'
                }`}
              >
                {wk.label} ({wk.start}–{wk.end})
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
          {DAY_LIST.map((day) => {
            const active = selectedDay === day;
            const locked = day > FREE_DAYS_LIMIT && !isPremium;
            const dayDone = completedCountByDay[day] ?? 0;
            return (
              <button
                key={day}
                ref={(node) => {
                  dayBtnRefs.current[day] = node;
                }}
                type="button"
                onClick={() => onSelectDay(day)}
                className={`relative min-h-[58px] min-w-[74px] px-3 py-2 rounded-2xl border flex flex-col items-center justify-center shrink-0 transition-all cursor-pointer active:scale-[0.97] ${
                  active
                    ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white shadow-sm shadow-[#2A9D8F]/25'
                    : locked
                    ? 'bg-[#F7F3EB] border-[#E4DAC7] text-[#6E858E]'
                    : 'bg-white border-[#EAE2D3] text-[#264653] hover:border-[#2A9D8F]/50'
                }`}
              >
                {!locked && dayDone > 0 && (
                  <span
                    className={`absolute top-1.5 right-1.5 w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                      active ? 'bg-[#E9C46A] text-[#264653]' : 'bg-[#2A9D8F] text-white'
                    }`}
                    title={`${dayDone} misi selesai`}
                  >
                    <Check className="w-2.5 h-2.5" strokeWidth={3} />
                  </span>
                )}
                <span className="text-[11px] font-medium opacity-85">Hari</span>
                <span className="text-sm font-bold flex items-center gap-1 tabular-nums leading-tight">
                  <span>ke-{day}</span>
                  {locked && <Lock className="w-3 h-3" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Duration Filter */}
      <section className="flex items-center justify-between gap-3">
        <div className="text-sm font-bold text-[#264653] whitespace-nowrap">Durasi Main</div>
        <div className="flex items-center gap-1 p-1 bg-[#F2ECE0] rounded-xl">
          {[
            { value: 'all' as const, label: 'Semua' },
            { value: 15 as const, label: '15 Menit' },
            { value: 30 as const, label: '30 Menit' },
          ].map((opt) => {
            const active = durationFilter === opt.value;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => setDurationFilter(opt.value)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1 ${
                  active
                    ? 'bg-white text-[#264653] shadow-xs'
                    : 'text-[#526E79] hover:text-[#264653]'
                }`}
              >
                {opt.value !== 'all' && <Clock3 className="w-3 h-3" />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Day 4+ Paywall Banner when locked */}
      {isDayLocked && (
        <section className="rounded-3xl bg-[#FEF1E4] border border-[#F2CFA8] p-5 text-center animate-pop-in">
          <div className="w-12 h-12 rounded-2xl bg-[#F4A261] text-[#264653] flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-[#264653] mb-1.5">
            Misi Hari ke-{selectedDay} Terkunci
          </h3>
          <p className="text-sm text-[#6B5038] leading-relaxed mb-4">
            Ayah & Bunda sudah menikmati 3 hari gratis. Buka semua ide harian, filter perjalanan,
            dan akses seumur hidup dengan satu kali bayar.
          </p>
          <button
            type="button"
            onClick={() =>
              onOpenPaywall(
                `Buka misi Hari ke-${selectedDay} dan seluruh ide aktivitas Kiddo Play untuk ${profile.childName}.`
              )
            }
            className="w-full h-12 rounded-2xl bg-[#2A9D8F] hover:bg-[#218075] text-white text-sm font-bold shadow-sm shadow-[#2A9D8F]/20 active:scale-[0.98] transition-all cursor-pointer"
          >
            Buka Akses Selamanya ({PRICE_TEXT})
          </button>
        </section>
      )}

      {/* Daily Mission Cards (up to 10 missions) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#264653]">
            {missions.length} Misi Aktivitas Hari ke-{selectedDay}
          </h2>
          {!isDayLocked && (
            <span className="text-xs text-[#526E79] tabular-nums">
              {completedTodayCount} dari {missions.length} selesai
            </span>
          )}
        </div>

        <div className="space-y-4">
          {missions.map((activity) => (
            <ActivityCard
              key={`${selectedDay}-${activity.id}`}
              activity={activity}
              isCompleted={completedIds.has(activity.id)}
              onToggleComplete={onToggleComplete}
              locked={isDayLocked}
              showThumbnail={!isDayLocked}
              onUnlockClick={() =>
                onOpenPaywall(
                  `Buka misi Hari ke-${selectedDay} dan seluruh ide aktivitas Kiddo Play.`
                )
              }
            />
          ))}
        </div>
      </section>
    </div>
  );
}
