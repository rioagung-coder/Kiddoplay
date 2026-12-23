import { useEffect, useMemo, useRef, useState } from 'react';
import { PartyPopper } from 'lucide-react';
import { Activity, AgeGroup, AppState, ArenaTimeLimit, TabId } from './types';
import {
  clearChatHistory,
  DEFAULT_STATE,
  getStreakDays,
  getTodayIso,
  getWeeklyMinutes,
  loadState,
  saveState,
} from './utils/storage';
import { playGentleChime, stopSpeech } from './utils/speech';
import { LoginGateView } from './components/LoginGateView';
import { OnboardingView } from './components/OnboardingView';
import { BottomNav } from './components/BottomNav';
import { TodayTab } from './components/TodayTab';
import { ArenaTab } from './components/ArenaTab';
import { IdeaBankTab } from './components/IdeaBankTab';
import { MilestoneTab } from './components/MilestoneTab';
import { JournalTab } from './components/JournalTab';
import { ConfirmResetModal, ProfileModal } from './components/ProfileModal';
import { ChangePinModal, ConfirmLogoutModal } from './components/SecurityModals';
import { PaywallSheet } from './components/PaywallSheet';
import { ParentalGateModal } from './components/ParentalGateModal';
import { AdminPanelView } from './components/AdminPanelView';
import { ChildDevChatDrawer } from './components/ChildDevChatDrawer';

const PRAISE_MESSAGES = [
  'Keren! Waktu main tanpa layar bertambah.',
  'Mantap, Ayah & Bunda! Momen berharga tercipta.',
  'Hore! Si kecil makin terlatih hari ini.',
  'Luar biasa! Satu misi selesai dengan ceria.',
];

type PendingGateAction =
  | { type: 'unlock_arena' }
  | { type: 'reset_timer' }
  | { type: 'set_limit'; minutes: ArenaTimeLimit }
  | { type: 'open_report_settings' };

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showChangePinModal, setShowChangePinModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [paywallReason, setPaywallReason] = useState<string | null>(null);
  const [pendingGate, setPendingGate] = useState<PendingGateAction | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const [chatResetCounter, setChatResetCounter] = useState(0);
  const toastTimerRef = useRef<number | null>(null);

  const [secondsRemaining, setSecondsRemaining] = useState<number>(
    () => state.arenaTimeLimitMinutes * 60
  );
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const isLockedByTimer = secondsRemaining === 0;

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (!isTimerRunning) return;
    const id = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          stopSpeech();
          playGentleChime('complete');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTimerRunning]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      stopSpeech();
    };
  }, []);

  const showToast = (message: string) => {
    setToastText(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastText(null);
    }, 2600);
  };

  const completedActivityIds = useMemo(
    () => state.completedActivities.map((entry) => entry.activityId),
    [state.completedActivities]
  );

  const completedIds = useMemo(() => new Set(completedActivityIds), [completedActivityIds]);

  const completedTodayIds = useMemo(
    () =>
      new Set(
        state.completedActivities
          .filter((entry) => entry.dayNumber === state.selectedDay)
          .map((entry) => entry.activityId)
      ),
    [state.completedActivities, state.selectedDay]
  );

  const completedCountByDay = useMemo(() => {
    const map: Record<number, number> = {};
    for (const entry of state.completedActivities) {
      map[entry.dayNumber] = (map[entry.dayNumber] ?? 0) + 1;
    }
    return map;
  }, [state.completedActivities]);

  const weeklyMinutes = useMemo(() => getWeeklyMinutes(state), [state]);
  const streakDays = useMemo(() => getStreakDays(state), [state]);

  const handleLoginSuccess = (whatsappNumber: string, pin: string) => {
    setState((prev) => ({
      ...prev,
      isPremium: true,
      whatsappNumber,
      userPin: pin,
    }));
    showToast('Akses berhasil dibuka! Selamat datang di Kiddo Play.');
  };

  const handleOnboardingComplete = (childName: string, ageGroup: AgeGroup) => {
    setState((prev) => ({
      ...prev,
      profile: {
        childName,
        ageGroup,
        createdAt: getTodayIso(),
      },
      isPremium: true,
    }));
    setSecondsRemaining(state.arenaTimeLimitMinutes * 60);
    setIsTimerRunning(false);
    setActiveTab('today');
    showToast(`Selamat datang, ${childName}! Yuk mulai petualangan hari ini.`);
  };

  const handleUpdateProfile = (childName: string, ageGroup: AgeGroup) => {
    setState((prev) => ({
      ...prev,
      profile: prev.profile
        ? { ...prev.profile, childName, ageGroup }
        : { childName, ageGroup, createdAt: getTodayIso() },
    }));
    showToast('Profil anak berhasil diperbarui.');
  };

  const handleSaveNewPin = (newPin: string) => {
    setState((prev) => ({
      ...prev,
      userPin: newPin,
    }));
    showToast('PIN Akses baru berhasil disimpan.');
  };

  const handleLogoutConfirm = () => {
    stopSpeech();
    setIsTimerRunning(false);
    setShowLogoutModal(false);
    setState((prev) => ({
      ...prev,
      isPremium: false,
    }));
    setActiveTab('today');
  };

  const handleToggleActivityComplete = (activity: Activity, scopeDay?: number) => {
    setState((prev) => {
      const targetDay = scopeDay ?? prev.selectedDay;
      const exists =
        typeof scopeDay === 'number'
          ? prev.completedActivities.some(
              (c) => c.activityId === activity.id && c.dayNumber === targetDay
            )
          : prev.completedActivities.some((c) => c.activityId === activity.id);

      if (exists) {
        return {
          ...prev,
          completedActivities:
            typeof scopeDay === 'number'
              ? prev.completedActivities.filter(
                  (c) => !(c.activityId === activity.id && c.dayNumber === targetDay)
                )
              : prev.completedActivities.filter((c) => c.activityId !== activity.id),
        };
      }
      const nextMsg = PRAISE_MESSAGES[prev.completedActivities.length % PRAISE_MESSAGES.length];
      showToast(`${nextMsg} (+${activity.duration} menit)`);
      return {
        ...prev,
        completedActivities: [
          ...prev.completedActivities,
          {
            activityId: activity.id,
            duration: activity.duration,
            completedAt: getTodayIso(),
            dayNumber: targetDay,
          },
        ],
      };
    });
  };

  const handleToggleMilestone = (milestoneId: string) => {
    setState((prev) => {
      const has = prev.checkedMilestoneIds.includes(milestoneId);
      return {
        ...prev,
        checkedMilestoneIds: has
          ? prev.checkedMilestoneIds.filter((id) => id !== milestoneId)
          : [...prev.checkedMilestoneIds, milestoneId],
      };
    });
  };

  const handleUnlockSuccess = () => {
    setState((prev) => ({ ...prev, isPremium: true }));
    showToast('Akses Penuh berhasil dibuka! Selamat bermain tanpa batas.');
  };

  const handleResetData = () => {
    stopSpeech();
    setIsTimerRunning(false);
    setSecondsRemaining(DEFAULT_STATE.arenaTimeLimitMinutes * 60);
    setState(DEFAULT_STATE);
    clearChatHistory();
    setChatResetCounter((prev) => prev + 1);
    setShowResetModal(false);
    setActiveTab('today');
  };

  const handleSelectTab = (tab: TabId) => {
    if (activeTab === 'arena' && tab !== 'arena') {
      stopSpeech();
      setIsTimerRunning(false);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGateSuccess = () => {
    if (!pendingGate) return;
    if (pendingGate.type === 'unlock_arena' || pendingGate.type === 'reset_timer') {
      setSecondsRemaining(state.arenaTimeLimitMinutes * 60);
      setIsTimerRunning(false);
      showToast(`Waktu Arena Main direset ke ${state.arenaTimeLimitMinutes} menit.`);
    } else if (pendingGate.type === 'set_limit') {
      const mins = pendingGate.minutes;
      setState((prev) => ({ ...prev, arenaTimeLimitMinutes: mins }));
      setSecondsRemaining(mins * 60);
      setIsTimerRunning(false);
      showToast(`Batas waktu Arena Main diubah ke ${mins} menit.`);
    } else if (pendingGate.type === 'open_report_settings') {
      setActiveTab('report');
    }
    setPendingGate(null);
  };

  const gateMeta = pendingGate
    ? pendingGate.type === 'unlock_arena'
      ? {
          title: 'Buka Kembali Arena Main',
          description:
            'Verifikasi dengan PIN Akses atau soal matematika untuk membuka ulang layar.',
        }
      : pendingGate.type === 'set_limit'
      ? {
          title: `Ubah Batas ke ${pendingGate.minutes} Menit`,
          description:
            'Verifikasi orang tua diperlukan sebelum mengubah batas waktu layar Arena Main.',
        }
      : pendingGate.type === 'reset_timer'
      ? {
          title: 'Reset Timer Arena Main',
          description:
            'Verifikasi singkat agar durasi waktu layar tetap sesuai kesepakatan orang tua.',
        }
      : {
          title: 'Atur Batas Waktu',
          description:
            'Verifikasi singkat sebelum membuka pengaturan batas waktu layar di tab Laporan.',
        }
    : null;

  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
    return <AdminPanelView />;
  }

  return (
    <div className="min-h-screen w-full flex justify-center">
      <div className="w-full max-w-md min-h-screen md:min-h-[calc(100vh-3rem)] md:my-6 bg-[#FFFDF9] md:rounded-[2rem] md:shadow-[0_24px_60px_-20px_rgba(38,70,83,0.18)] md:border md:border-[#EAE2D3] relative overflow-x-clip">
        {!state.isPremium ? (
          <LoginGateView
            savedWhatsapp={state.whatsappNumber}
            onLoginSuccess={handleLoginSuccess}
          />
        ) : !state.profile ? (
          <OnboardingView onComplete={handleOnboardingComplete} />
        ) : (
          <>
            <main>
              {activeTab === 'today' && (
                <TodayTab
                  profile={state.profile}
                  selectedDay={state.selectedDay}
                  onSelectDay={(day) => setState((prev) => ({ ...prev, selectedDay: day }))}
                  streakDays={streakDays}
                  weeklyMinutes={weeklyMinutes}
                  completedIds={completedTodayIds}
                  completedCountByDay={completedCountByDay}
                  isPremium={state.isPremium}
                  onToggleComplete={(activity) =>
                    handleToggleActivityComplete(activity, state.selectedDay)
                  }
                  onOpenProfileModal={() => setShowProfileModal(true)}
                  onOpenPaywall={(reason) => setPaywallReason(reason)}
                />
              )}

              {activeTab === 'arena' && (
                <ArenaTab
                  childName={state.profile.childName}
                  timeLimitMinutes={state.arenaTimeLimitMinutes}
                  secondsRemaining={secondsRemaining}
                  isTimerRunning={isTimerRunning}
                  isLockedByTimer={isLockedByTimer}
                  onToggleTimer={() => setIsTimerRunning((prev) => !prev)}
                  onResetTimerRequest={() => setPendingGate({ type: 'reset_timer' })}
                  onChangeLimitRequest={() => setPendingGate({ type: 'open_report_settings' })}
                  onUnlockWithGate={() => setPendingGate({ type: 'unlock_arena' })}
                  onGoToToday={() => handleSelectTab('today')}
                />
              )}

              {activeTab === 'ideas' && (
                <IdeaBankTab
                  ageGroup={state.profile.ageGroup}
                  completedIds={completedIds}
                  isPremium={state.isPremium}
                  onToggleComplete={handleToggleActivityComplete}
                  onOpenPaywall={(reason) => setPaywallReason(reason)}
                />
              )}

              {activeTab === 'milestone' && (
                <MilestoneTab
                  profile={state.profile}
                  checkedIds={state.checkedMilestoneIds}
                  onToggleMilestone={handleToggleMilestone}
                  onOpenProfileModal={() => setShowProfileModal(true)}
                />
              )}

              {activeTab === 'report' && (
                <JournalTab
                  profile={state.profile}
                  whatsappNumber={state.whatsappNumber}
                  completedActivityIds={completedActivityIds}
                  weeklyMinutes={weeklyMinutes}
                  streakDays={streakDays}
                  checkedMilestoneIds={state.checkedMilestoneIds}
                  isPremium={state.isPremium}
                  arenaTimeLimitMinutes={state.arenaTimeLimitMinutes}
                  onRequestChangeArenaLimit={(minutes) =>
                    minutes !== state.arenaTimeLimitMinutes
                      ? setPendingGate({ type: 'set_limit', minutes })
                      : undefined
                  }
                  onUnlockSuccess={handleUnlockSuccess}
                  onOpenProfileModal={() => setShowProfileModal(true)}
                  onOpenChangePinModal={() => setShowChangePinModal(true)}
                  onOpenLogoutModal={() => setShowLogoutModal(true)}
                  onOpenResetModal={() => setShowResetModal(true)}
                />
              )}
            </main>

            <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />

            <ChildDevChatDrawer
              profile={state.profile}
              completedActivitiesCount={state.completedActivities.length}
              checkedMilestonesCount={state.checkedMilestoneIds.length}
              weeklyMinutes={weeklyMinutes}
              streakDays={streakDays}
              resetCounter={chatResetCounter}
            />
          </>
        )}

        {/* Toast Appreciation Feedback */}
        {toastText && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[416px] z-50 pointer-events-none"
          >
            <div className="bg-[#264653] text-white px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2.5 text-sm font-medium animate-pop-in">
              <PartyPopper className="w-5 h-5 text-[#E9C46A] shrink-0" />
              <span className="leading-snug">{toastText}</span>
            </div>
          </div>
        )}

        {/* Modals */}
        {showProfileModal && state.profile && (
          <ProfileModal
            profile={state.profile}
            onSave={handleUpdateProfile}
            onClose={() => setShowProfileModal(false)}
          />
        )}

        {showChangePinModal && (
          <ChangePinModal
            whatsappNumber={state.whatsappNumber}
            currentPin={state.userPin}
            onSaveNewPin={handleSaveNewPin}
            onClose={() => setShowChangePinModal(false)}
          />
        )}

        {showLogoutModal && (
          <ConfirmLogoutModal
            onConfirm={handleLogoutConfirm}
            onClose={() => setShowLogoutModal(false)}
          />
        )}

        {showResetModal && (
          <ConfirmResetModal
            onConfirm={handleResetData}
            onClose={() => setShowResetModal(false)}
          />
        )}

        {paywallReason !== null && (
          <PaywallSheet
            reasonText={paywallReason}
            onUnlockSuccess={handleUnlockSuccess}
            onClose={() => setPaywallReason(null)}
          />
        )}

        {pendingGate && gateMeta && (
          <ParentalGateModal
            title={gateMeta.title}
            description={gateMeta.description}
            userPin={state.userPin}
            onSuccess={handleGateSuccess}
            onClose={() => setPendingGate(null)}
          />
        )}
      </div>
    </div>
  );
}
