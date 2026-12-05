export type MoodType = 'Calm' | 'Focused' | 'Energized' | 'Reflective' | 'Tired';

export type ActiveView = 'today' | 'journal' | 'habits' | 'identity';

export interface DailyCheckIn {
  dateKey: string;
  mood: MoodType;
  energy: number; // 1 to 5
  intention: string;
  gratitude: string;
  updatedAt: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  body: string;
  mood: MoodType;
  prompt?: string;
  createdAt: string;
  dateKey: string;
}

export interface Habit {
  id: string;
  name: string;
  cadence: 'Daily' | 'Weekdays';
  completedDates: string[];
  createdAt: string;
}

export interface PersonalGoal {
  id: string;
  title: string;
  horizon: string;
  progress: number; // 0 to 100
  status: 'Active' | 'Completed';
}

export interface PersonalProfile {
  name: string;
  headline: string;
  location: string;
  bio: string;
  avatarUrl: string;
  values: string[];
}

export interface MySelfState {
  profile: PersonalProfile;
  checkIns: Record<string, DailyCheckIn>;
  journal: JournalEntry[];
  habits: Habit[];
  goals: PersonalGoal[];
}
