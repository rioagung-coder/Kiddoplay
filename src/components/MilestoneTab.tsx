import { useMemo } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { MilestoneGroup, UserProfile } from '../types';
import { getMilestonesByAge } from '../data/milestones';
import { getAgeLabel } from '../utils/storage';

interface MilestoneTabProps {
  profile: UserProfile;
  checkedIds: string[];
  onToggleMilestone: (id: string) => void;
  onOpenProfileModal: () => void;
}

const GROUPS: MilestoneGroup[] = [
  'Motorik',
  'Bahasa & Komunikasi',
  'Sosial & Kemandirian',
];

export function MilestoneTab({
  profile,
  checkedIds,
  onToggleMilestone,
  onOpenProfileModal,
}: MilestoneTabProps) {
  const milestones = useMemo(
    () => getMilestonesByAge(profile.ageGroup),
    [profile.ageGroup]
  );

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);
  const completedCount = milestones.filter((m) => checkedSet.has(m.id)).length;
  const percentage =
    milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0;

  return (
    <div className="px-4 pt-5 pb-24 space-y-5">
      {/* Header */}
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[24px] leading-tight font-bold text-[#264653]">
            Milestone {profile.childName}
          </h1>
          <p className="text-xs text-[#526E79] mt-0.5">
            Pantau tumbuh kembang sesuai tahap usia
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenProfileModal}
          className="min-h-[40px] px-3 rounded-xl bg-white border border-[#EAE2D3] hover:border-[#2A9D8F] text-xs font-semibold text-[#264653] flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <span>{getAgeLabel(profile.ageGroup)}</span>
          <ChevronRight className="w-3.5 h-3.5 text-[#526E79]" />
        </button>
      </header>

      {/* Progress Card */}
      <section className="rounded-3xl bg-white border border-[#EAE2D3] p-5">
        <div className="flex items-end justify-between gap-3 mb-3">
          <div>
            <div className="text-xs font-medium text-[#526E79]">Pencapaian Saat Ini</div>
            <div className="text-3xl font-bold text-[#264653] tabular-nums leading-tight mt-0.5">
              {percentage}%
            </div>
          </div>
          <div className="text-right text-xs text-[#526E79] tabular-nums">
            <strong className="text-[#2A9D8F] text-sm">{completedCount}</strong> dari{' '}
            {milestones.length} poin tercapai
          </div>
        </div>

        <div className="w-full h-3 rounded-full bg-[#F2ECE0] overflow-hidden">
          <div
            className="h-full bg-[#2A9D8F] rounded-full transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="text-xs leading-relaxed text-[#6B848E] mt-3">
          Setiap anak tumbuh dengan ritme uniknya sendiri. Ceklis ini adalah panduan ringan di
          rumah, bukan alat diagnosis medis.
        </p>
      </section>

      {/* Grouped Checklists */}
      <div className="space-y-5">
        {GROUPS.map((group) => {
          const items = milestones.filter((m) => m.group === group);
          const groupDone = items.filter((m) => checkedSet.has(m.id)).length;
          return (
            <section key={group} className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-base font-bold text-[#264653]">{group}</h2>
                <span className="text-xs font-semibold text-[#526E79] tabular-nums">
                  {groupDone}/{items.length}
                </span>
              </div>

              <div className="rounded-3xl bg-white border border-[#EAE2D3] overflow-hidden divide-y divide-[#F0E9DC]">
                {items.map((item) => {
                  const checked = checkedSet.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleMilestone(item.id)}
                      className={`w-full p-4 min-h-[64px] text-left flex items-start gap-3.5 transition-colors cursor-pointer ${
                        checked ? 'bg-[#F2FAF8]' : 'hover:bg-[#FFFBF2]'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          checked
                            ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white'
                            : 'bg-white border-[#C9BFA9]'
                        }`}
                        aria-hidden="true"
                      >
                        {checked && <Check className="w-4 h-4" strokeWidth={3} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-[14.5px] font-semibold leading-snug ${
                            checked ? 'text-[#218075]' : 'text-[#264653]'
                          }`}
                        >
                          {item.title}
                        </div>
                        <div className="text-xs leading-relaxed text-[#6B848E] mt-1">
                          Tips: {item.tip}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
