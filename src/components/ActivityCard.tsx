import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock3,
  HeartHandshake,
  Lock,
  Package,
} from 'lucide-react';
import { Activity } from '../types';
import { getActivityImageSrc } from '../data/activities';
import { getCurriculumStyle } from '../utils/storage';

interface ActivityCardProps {
  activity: Activity;
  isCompleted: boolean;
  onToggleComplete: (activity: Activity) => void;
  locked?: boolean;
  onUnlockClick?: () => void;
  showThumbnail?: boolean;
  defaultExpanded?: boolean;
}

export function ActivityCard({
  activity,
  isCompleted,
  onToggleComplete,
  locked = false,
  onUnlockClick,
  showThumbnail = true,
  defaultExpanded = false,
}: ActivityCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [justCompleted, setJustCompleted] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const curriculumStyle = getCurriculumStyle(activity.curriculum);
  const thumbnailSrc = getActivityImageSrc(activity);

  const handleToggle = () => {
    if (locked) {
      onUnlockClick?.();
      return;
    }
    const nextState = !isCompleted;
    onToggleComplete(activity);
    if (nextState) {
      setJustCompleted(true);
      setTimeout(() => setJustCompleted(false), 320);
    }
  };

  return (
    <article
      className={`relative rounded-3xl border transition-all overflow-hidden ${
        isCompleted
          ? 'bg-[#F2FAF8] border-[#BCE0D9]'
          : 'bg-white border-[#EAE2D3]'
      } ${justCompleted ? 'animate-gentle-bounce' : ''}`}
    >
      <div className={locked ? 'blur-[2.5px] select-none pointer-events-none opacity-65' : ''}>
        {showThumbnail && !thumbFailed && (
          <div className="aspect-[16/9] w-full overflow-hidden bg-[#F7F3EB] border-b border-[#EAE2D3]">
            <img
              src={thumbnailSrc}
              alt={activity.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setThumbFailed(true)}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-4 sm:p-5">
          {/* Curriculum badge & completion indicator */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-[11px] font-bold whitespace-nowrap shrink-0 ${curriculumStyle.bg} ${curriculumStyle.text} ${curriculumStyle.border}`}
              >
                {activity.curriculum}
              </span>
              <span className="text-xs font-medium text-[#526E79] truncate">
                {activity.curriculumFocus}
              </span>
            </div>
            {isCompleted && (
              <span className="text-xs font-bold text-[#218075] shrink-0 whitespace-nowrap">
                Selesai
              </span>
            )}
          </div>

          {/* Quiet unboxed metadata line */}
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#6B848E] min-w-0 mb-1.5">
            <span className="truncate">{activity.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums">
              <Clock3 className="w-3.5 h-3.5" />
              {activity.duration} menit
            </span>
            {activity.situation !== 'Rumahan' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{activity.situation}</span>
              </>
            )}
          </div>

          {/* Title */}
          <h3 className="text-[18px] leading-snug font-bold text-[#264653] mb-3">
            {activity.title}
          </h3>

          {/* Materials */}
          <div className="flex items-start gap-2.5 text-[13.5px] text-[#45606A] mb-3.5">
            <Package className="w-4 h-4 text-[#F4A261] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="font-semibold text-[#264653]">Bahan: </span>
              <span>{activity.materials.join(', ')}</span>
            </div>
          </div>

          {/* Expandable Steps */}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F7F3EB] hover:bg-[#EFE8DB] text-[#264653] text-[13.5px] font-semibold flex items-center justify-between transition-colors cursor-pointer"
            aria-expanded={expanded}
          >
            <span>{expanded ? 'Sembunyikan Langkah Main' : 'Lihat Langkah Main & Manfaat'}</span>
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-[#526E79] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#526E79] shrink-0" />
            )}
          </button>

          {expanded && (
            <div className="mt-3.5 pt-3.5 border-t border-[#EAE2D3] space-y-3.5 animate-pop-in">
              <div>
                <div className="text-xs font-bold text-[#264653] mb-2">Langkah Singkat</div>
                <ol className="space-y-2">
                  {activity.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-[#3E5863]">
                      <span className="w-5 h-5 rounded-full bg-[#E6F4F1] text-[#218075] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#FCF5DE] text-[13px] leading-relaxed text-[#544618]">
                <HeartHandshake className="w-4 h-4 text-[#C89419] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Manfaat: </span>
                  {activity.benefit}
                </div>
              </div>
            </div>
          )}

          {/* Action button */}
          <div className="mt-3.5">
            <button
              type="button"
              onClick={handleToggle}
              className={`w-full h-12 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer ${
                isCompleted
                  ? 'bg-[#E6F4F1] text-[#218075] border border-[#B2D9D2] hover:bg-[#D8EEE9]'
                  : 'bg-[#2A9D8F] text-white hover:bg-[#218075] shadow-sm shadow-[#2A9D8F]/20'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-5 h-5" strokeWidth={2.3} />
                  <span>Hebat, Sudah Selesai!</span>
                </>
              ) : (
                <>
                  <Circle className="w-[18px] h-[18px]" strokeWidth={2.2} />
                  <span>Tandai Selesai</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Lock overlay for premium items */}
      {locked && (
        <button
          type="button"
          onClick={onUnlockClick}
          className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFFDF9]/55 p-5 text-center cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#FEF1E4] border border-[#F2CFA8] text-[#C87A2B] flex items-center justify-center mb-2 shadow-sm">
            <Lock className="w-5 h-5" />
          </div>
          <span className="text-sm font-bold text-[#264653]">Misi Khusus Akses Penuh</span>
          <span className="text-xs text-[#526E79] mt-0.5">
            Ketuk untuk membuka selamanya
          </span>
        </button>
      )}
    </article>
  );
}
