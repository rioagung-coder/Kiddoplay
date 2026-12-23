export type AgeGroup = 'batita' | 'prasekolah';

export type CurriculumType = 'Montessori' | 'Reggio Emilia' | 'EYFS';

export type ActivityCategory =
  | 'Sensorik'
  | 'Motorik Halus'
  | 'Motorik Kasar'
  | 'Bahasa'
  | 'Kemandirian';

export type ActivitySituation =
  | 'Tanpa Persiapan'
  | 'Di Dalam Mobil'
  | 'Saat Hujan'
  | 'Rumahan';

export type ActivityDuration = 15 | 30;

export type MilestoneGroup =
  | 'Motorik'
  | 'Bahasa & Komunikasi'
  | 'Sosial & Kemandirian';

export type TabId = 'today' | 'arena' | 'ideas' | 'milestone' | 'report';

export type ArenaTimeLimit = 5 | 10 | 15;

export type ActivityThumbnailKey =
  | 'sensory'
  | 'motor'
  | 'banner'
  | 'grossMotor'
  | 'languageStory'
  | 'practicalLife'
  | 'carTravel'
  | 'rainyWater'
  | 'creativeCraft'
  | 'onboarding';

export interface Activity {
  id: string;
  title: string;
  ageGroup: AgeGroup;
  curriculum: CurriculumType;
  curriculumFocus: string;
  category: ActivityCategory;
  situation: ActivitySituation;
  duration: ActivityDuration;
  daySlot: number; // 1–7 untuk penjadwalan misi harian
  materials: string[];
  steps: string[];
  benefit: string;
  isPremiumLocked?: boolean;
  thumbnail?: ActivityThumbnailKey;
}

export interface MilestoneItem {
  id: string;
  ageGroup: AgeGroup;
  group: MilestoneGroup;
  title: string;
  tip: string;
}

export interface UserProfile {
  childName: string;
  ageGroup: AgeGroup;
  createdAt: string;
}

export interface CompletionEntry {
  activityId: string;
  duration: number;
  completedAt: string; // YYYY-MM-DD
  dayNumber: number;
}

export interface AppState {
  profile: UserProfile | null;
  completedActivities: CompletionEntry[];
  checkedMilestoneIds: string[];
  isPremium: boolean;
  whatsappNumber: string;
  userPin: string;
  selectedDay: number;
  arenaTimeLimitMinutes: ArenaTimeLimit;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: string;
}
