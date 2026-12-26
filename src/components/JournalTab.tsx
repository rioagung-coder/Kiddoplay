import { useMemo, useState, FormEvent } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  ExternalLink,
  KeyRound,
  LogOut,
  Phone,
  RotateCcw,
  ShieldCheck,
  SunMedium,
  Timer,
  UserPen,
} from 'lucide-react';
import { ArenaTimeLimit, CurriculumType, UserProfile } from '../types';
import { ACTIVITIES, APP_IMAGES, CURRICULUM_LIST } from '../data/activities';
import { getMilestonesByAge } from '../data/milestones';
import {
  BONUS_EBOOK_URL,
  CHECKOUT_PLACEHOLDER_URL,
  DEMO_ACCESS_CODE,
  formatDurationIndo,
  getAgeLabel,
  getCurriculumStyle,
  maskWhatsappNumber,
  PRICE_TEXT,
} from '../utils/storage';

interface JournalTabProps {
  profile: UserProfile;
  whatsappNumber: string;
  completedActivityIds: string[];
  weeklyMinutes: number;
  streakDays: number;
  checkedMilestoneIds: string[];
  isPremium: boolean;
  arenaTimeLimitMinutes: ArenaTimeLimit;
  onRequestChangeArenaLimit: (nextLimit: ArenaTimeLimit) => void;
  onUnlockSuccess: () => void;
  onOpenProfileModal: () => void;
  onOpenChangePinModal: () => void;
  onOpenLogoutModal: () => void;
  onOpenResetModal: () => void;
}

const TIME_LIMIT_OPTIONS: ArenaTimeLimit[] = [5, 10, 15];

export function JournalTab({
  profile,
  whatsappNumber,
  completedActivityIds,
  weeklyMinutes,
  streakDays,
  checkedMilestoneIds,
  isPremium,
  arenaTimeLimitMinutes,
  onRequestChangeArenaLimit,
  onUnlockSuccess,
  onOpenProfileModal,
  onOpenChangePinModal,
  onOpenLogoutModal,
  onOpenResetModal,
}: JournalTabProps) {
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [showCheckoutNote, setShowCheckoutNote] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bannerFailed, setBannerFailed] = useState(false);

  const completedSet = useMemo(() => new Set(completedActivityIds), [completedActivityIds]);

  const milestones = getMilestonesByAge(profile.ageGroup);
  const checkedSet = new Set(checkedMilestoneIds);
  const milestoneDone = milestones.filter((m) => checkedSet.has(m.id)).length;
  const milestonePercent =
    milestones.length > 0 ? Math.round((milestoneDone / milestones.length) * 100) : 0;

  const curriculumChartData = useMemo(() => {
    return CURRICULUM_LIST.map((curr: CurriculumType) => {
      const totalInCurr = ACTIVITIES.filter((a) => a.curriculum === curr).length;
      const doneInCurr = ACTIVITIES.filter(
        (a) => a.curriculum === curr && completedSet.has(a.id)
      ).length;
      const percent = totalInCurr > 0 ? Math.round((doneInCurr / totalInCurr) * 100) : 0;
      const shortName = curr === 'Reggio Emilia' ? 'Reggio' : curr;
      return {
        name: shortName,
        fullName: curr,
        percent,
        done: doneInCurr,
        total: totalInCurr,
        color: getCurriculumStyle(curr).chartColor,
      };
    });
  }, [completedSet]);

  const totalCompletedActivities = completedActivityIds.length;

  const handleCopySummary = async () => {
    const currLines = curriculumChartData
      .map((d) => `  - ${d.fullName}: ${d.percent}% (${d.done}/${d.total})`)
      .join('\n');
    const summaryText = `Laporan Belajar ${profile.childName} (${getAgeLabel(
      profile.ageGroup
    )}):\n• ${totalCompletedActivities} aktivitas selesai\n• ${formatDurationIndo(
      weeklyMinutes
    )} bermain minggu ini\n• ${streakDays} hari streak\n• ${milestonePercent}% milestone tercapai\n\nKeseimbangan Kurikulum:\n${currLines}\n\n— Kiddo Play`;
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Abaikan jika izin clipboard tidak tersedia
    }
  };

  const handleApplyCode = (e: FormEvent) => {
    e.preventDefault();
    if (code.trim().toUpperCase() === DEMO_ACCESS_CODE) {
      setCodeError('');
      setCode('');
      onUnlockSuccess();
    } else {
      setCodeError('Kode belum cocok. Gunakan kode demo: KIDDOPLAY2026');
    }
  };

  return (
    <div className="px-4 pt-5 pb-24 space-y-5">
      {/* Header */}
      <header>
        <h1 className="text-[24px] leading-tight font-bold text-[#264653]">Laporan</h1>
        <p className="text-xs text-[#526E79] mt-0.5">
          Keseimbangan kurikulum, pengaturan waktu layar, dan akses penuh
        </p>
      </header>

      {/* Screenshot-Ready Weekly Summary Card */}
      <section
        aria-label="Ringkasan mingguan"
        className="rounded-3xl bg-gradient-to-br from-[#264653] via-[#284E5C] to-[#216964] text-white p-5 shadow-md shadow-[#264653]/15"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#F4A261] text-[#264653] flex items-center justify-center shrink-0">
              <SunMedium className="w-4 h-4" strokeWidth={2.5} />
            </div>
            <div>
              <div className="text-[11px] text-[#C7DCE0] font-medium">Ringkasan Mingguan</div>
              <div className="text-sm font-bold leading-tight">Kiddo Play</div>
            </div>
          </div>
          <span className="text-xs text-[#E9C46A] font-semibold">
            {getAgeLabel(profile.ageGroup)}
          </span>
        </div>

        <h2 className="text-[26px] leading-tight font-bold mb-4">{profile.childName}</h2>

        <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-white/15">
          <div>
            <div className="text-2xl font-bold tabular-nums leading-none">
              {totalCompletedActivities}
            </div>
            <div className="text-[11px] text-[#CBE0E3] mt-1.5 leading-snug">
              Aktivitas selesai
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold tabular-nums text-[#E9C46A] leading-none">
              {weeklyMinutes}
            </div>
            <div className="text-[11px] text-[#CBE0E3] mt-1.5 leading-snug">
              Menit bebas layar
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold tabular-nums text-[#7ED4C8] leading-none">
              {milestonePercent}%
            </div>
            <div className="text-[11px] text-[#CBE0E3] mt-1.5 leading-snug">
              Milestone tercapai
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-white/15 flex items-center justify-between gap-2 text-xs">
          <span className="text-[#DCE9EC] tabular-nums">
            Total minggu ini:{' '}
            <strong className="text-white">{formatDurationIndo(weeklyMinutes)}</strong> · Streak{' '}
            {streakDays} hari
          </span>
        </div>
      </section>

      {/* Recharts Curriculum Balance Chart */}
      <section className="rounded-3xl bg-white border border-[#EAE2D3] p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#264653]">Keseimbangan Kurikulum</h2>
            <p className="text-xs text-[#6B848E] mt-0.5">
              Persentase aktivitas selesai di tiap kurikulum
            </p>
          </div>
          <span className="text-xs font-semibold text-[#526E79] tabular-nums shrink-0">
            {totalCompletedActivities}/{ACTIVITIES.length} ide
          </span>
        </div>

        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={curriculumChartData}
              margin={{ top: 10, right: 8, left: -24, bottom: 0 }}
            >
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#264653', fontSize: 12, fontWeight: 600 }}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6B848E', fontSize: 11 }}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                cursor={{ fill: 'rgba(234, 226, 211, 0.35)' }}
                contentStyle={{
                  backgroundColor: '#264653',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#FFFDF9',
                  fontSize: '12px',
                }}
                formatter={(value, _name, props) => {
                  const payload = props?.payload as
                    | { done: number; total: number; fullName: string }
                    | undefined;
                  return [
                    `${value ?? 0}% (${payload?.done ?? 0}/${payload?.total ?? 0})`,
                    payload?.fullName ?? '',
                  ];
                }}
              />
              <Bar dataKey="percent" radius={[12, 12, 4, 4]} maxBarSize={54}>
                {curriculumChartData.map((entry) => (
                  <Cell key={entry.fullName} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F0E9DC]">
          {curriculumChartData.map((item) => (
            <div key={item.fullName} className="text-center">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#526E79]">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate">{item.name}</span>
              </div>
              <div className="text-sm font-bold text-[#264653] tabular-nums mt-0.5">
                {item.percent}%
              </div>
              <div className="text-[10.5px] text-[#6B848E] tabular-nums">
                {item.done}/{item.total}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Arena Main Screen-Time Limit Settings (Parental Gate protected) */}
      <section className="rounded-3xl bg-white border border-[#EAE2D3] p-5 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FEF1E4] text-[#C87A2B] flex items-center justify-center shrink-0">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#264653]">Batas Waktu Arena Main</h2>
              <p className="text-xs text-[#6B848E] inline-flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2A9D8F]" />
                Dilindungi Parental Gate
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {TIME_LIMIT_OPTIONS.map((minutes) => {
            const active = arenaTimeLimitMinutes === minutes;
            return (
              <button
                key={minutes}
                type="button"
                onClick={() => onRequestChangeArenaLimit(minutes)}
                className={`h-12 rounded-2xl border text-sm font-bold transition-all cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white shadow-sm shadow-[#2A9D8F]/20'
                    : 'bg-[#FFFDF9] border-[#EAE2D3] text-[#264653] hover:border-[#2A9D8F]/60'
                }`}
              >
                {minutes} Menit
              </button>
            );
          })}
        </div>
      </section>

      {/* Share / Copy Summary */}
      <button
        type="button"
        onClick={handleCopySummary}
        className="w-full h-12 rounded-2xl bg-white border border-[#EAE2D3] hover:border-[#2A9D8F] text-[#264653] text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-4 h-4 text-[#2A9D8F]" strokeWidth={2.6} />
            <span className="text-[#218075]">Ringkasan tersalin! Siap kirim ke pasangan</span>
          </>
        ) : (
          <>
            <Copy className="w-4 h-4 text-[#526E79]" />
            <span>Salin Laporan untuk Pasangan</span>
          </>
        )}
      </button>

      {/* Bonus Ebook Download */}
      <section
        aria-label="Bonus Ebook"
        className="rounded-3xl bg-gradient-to-br from-[#FFFBF2] to-[#FEF1E4] border border-[#F0D2B2] p-5 space-y-3.5"
      >
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F4A261] text-[#264653] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" strokeWidth={2.3} />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#264653]">Bonus Ebook Eksklusif</h2>
            <p className="text-xs text-[#6B543E] leading-relaxed mt-0.5">
              Unduh koleksi bonus ebook panduan bermain & tumbuh kembang anak dari Google Drive.
            </p>
          </div>
        </div>

        <a
          href={BONUS_EBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-12 rounded-2xl bg-[#2A9D8F] hover:bg-[#218075] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm shadow-[#2A9D8F]/20 transition-all active:scale-[0.99]"
        >
          <Download className="w-4 h-4" strokeWidth={2.4} />
          <span>Download Bonus Ebook</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-85" />
        </a>
      </section>

      {/* Unlock Akses Penuh Module (Rp 99.000) */}
      {isPremium ? (
        <section className="rounded-3xl bg-[#E6F4F1] border border-[#B2D9D2] p-5">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#2A9D8F] text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#264653]">Akses Penuh Aktif Selamanya</h3>
              <p className="text-sm text-[#38605A] leading-relaxed mt-1">
                Terima kasih telah menemani tumbuh kembang {profile.childName} dengan kurikulum
                Montessori, Reggio Emilia, dan EYFS.
              </p>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-3xl bg-white border border-[#F0D2B2] overflow-hidden">
          <div className="aspect-[16/9] w-full bg-[#FEF1E4] overflow-hidden border-b border-[#F3E1CC]">
            {!bannerFailed ? (
              <img
                src={APP_IMAGES.premiumBanner}
                alt="Perlengkapan bermain kreatif anak di rumah bebas gadget"
                referrerPolicy="no-referrer"
                onError={() => setBannerFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Crown className="w-10 h-10 text-[#F4A261]" />
              </div>
            )}
          </div>

          <div className="p-5 space-y-4">
            <div>
              <div className="text-xs font-semibold text-[#C87A2B] mb-1">
                Sekali Bayar · Tanpa Langganan
              </div>
              <h3 className="text-xl font-bold text-[#264653] leading-snug">
                Buka Akses Kiddo Play Selamanya
              </h3>
            </div>

            <ul className="space-y-2 text-sm text-[#3A5661]">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#2A9D8F] shrink-0" strokeWidth={2.6} />
                <span>60+ ide aktivitas Montessori, Reggio Emilia & EYFS</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#2A9D8F] shrink-0" strokeWidth={2.6} />
                <span>Semua filter situasi: Di Dalam Mobil, Saat Hujan & Tanpa Persiapan</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#2A9D8F] shrink-0" strokeWidth={2.6} />
                <span>Akses seumur hidup untuk semua jadwal Hari ke-4 dan seterusnya</span>
              </li>
            </ul>

            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FEF1E4]">
              <div>
                <div className="text-[11px] font-medium text-[#7F5432]">Harga Jual Putus</div>
                <div className="text-2xl font-bold text-[#264653] tabular-nums">{PRICE_TEXT}</div>
              </div>
              <button
                type="button"
                onClick={() => setShowCheckoutNote((prev) => !prev)}
                className="h-11 px-5 rounded-xl bg-[#F4A261] hover:bg-[#E7914D] text-[#264653] text-sm font-bold inline-flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Beli Sekarang</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>

            {showCheckoutNote && (
              <div className="p-3 rounded-xl bg-[#FCF5DE] border border-[#E9D796] text-xs leading-relaxed text-[#5E4A16]">
                Link checkout eksternal (Lynk.id / Mayar):{' '}
                <span className="font-semibold break-all">{CHECKOUT_PLACEHOLDER_URL}</span>.
                Untuk uji coba demo sekarang, masukkan kode{' '}
                <span className="font-bold">KIDDOPLAY2026</span> di bawah ini.
              </div>
            )}

            <form onSubmit={handleApplyCode} className="pt-3 border-t border-[#F0E9DC]">
              <label
                htmlFor="journal-access-code"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#264653] mb-2"
              >
                <KeyRound className="w-4 h-4 text-[#2A9D8F]" />
                <span>Punya Kode Akses?</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="journal-access-code"
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (codeError) setCodeError('');
                  }}
                  placeholder="Masukkan kode (KIDDOPLAY2026)"
                  className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-[#FFFDF9] border border-[#DFD5C3] text-sm text-[#264653] uppercase tracking-wide placeholder:normal-case placeholder:tracking-normal placeholder:text-[#8FA2AA] focus:outline-none focus:border-[#2A9D8F]"
                />
                <button
                  type="submit"
                  className="h-11 px-4 rounded-xl bg-[#2A9D8F] hover:bg-[#218075] text-white text-sm font-bold cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Aktifkan
                </button>
              </div>
              {codeError && (
                <p className="mt-1.5 text-xs font-medium text-[#C85A32]">{codeError}</p>
              )}
            </form>
          </div>
        </section>
      )}

      {/* Akun & Keamanan Akses */}
      <section className="rounded-3xl bg-white border border-[#EAE2D3] overflow-hidden divide-y divide-[#F0E9DC]">
        <div className="px-4 py-3.5 bg-[#FFFBF2] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#E6F4F1] text-[#2A9D8F] flex items-center justify-center shrink-0">
              <Phone className="w-[18px] h-[18px]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#526E79]">
                Akun & Keamanan Akses
              </div>
              <div className="text-sm font-bold text-[#264653] tabular-nums truncate">
                {maskWhatsappNumber(whatsappNumber)}
              </div>
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#1E756B] bg-[#E6F4F1] border border-[#C2E3DC] px-2.5 py-0.5 rounded-lg shrink-0 whitespace-nowrap">
            Aktif
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenChangePinModal}
          className="w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FFFBF2] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FCF5DE] text-[#A8821D] flex items-center justify-center shrink-0">
              <KeyRound className="w-[18px] h-[18px]" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#264653]">Ubah PIN Akses</div>
              <div className="text-xs text-[#6B848E]">
                Dipakai juga untuk verifikasi Parental Gate
              </div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenProfileModal}
          className="w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FFFBF2] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E6F4F1] text-[#2A9D8F] flex items-center justify-center shrink-0">
              <UserPen className="w-[18px] h-[18px]" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#264653]">Ganti Nama / Kelompok Usia</div>
              <div className="text-xs text-[#6B848E]">
                Saat ini: {profile.childName} · {getAgeLabel(profile.ageGroup)}
              </div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenLogoutModal}
          className="w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FFF7F2] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FEF1E4] text-[#B25E21] flex items-center justify-center shrink-0">
              <LogOut className="w-[18px] h-[18px]" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#B25E21]">Keluar (Log Out)</div>
              <div className="text-xs text-[#6B848E]">
                Kembali ke layar masuk WhatsApp & PIN
              </div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenResetModal}
          className="w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FFF7F2] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FDECE6] text-[#C85A32] flex items-center justify-center shrink-0">
              <RotateCcw className="w-[18px] h-[18px]" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#C85A32]">Reset Semua Data</div>
              <div className="text-xs text-[#6B848E]">Hapus progres lokal & ulangi onboarding</div>
            </div>
          </div>
        </button>
      </section>
    </div>
  );
}
