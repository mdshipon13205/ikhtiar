import type { Habit, JournalEntry, MoodType, MySelfState } from '../types/myself';

export const MOOD_OPTIONS: MoodType[] = ['Calm', 'Focused', 'Energized', 'Reflective', 'Tired'];

export const REFLECTION_PROMPTS: string[] = [
  'What gave me quiet energy today, and what drained it?',
  'If I could simplify tomorrow to one meaningful action, what would it be?',
  'What am I avoiding right now that deserves gentle attention?',
  'Which small moment from today do I want to remember a year from now?',
  'How did my actions today align with the values I care about most?',
];

export const DEFAULT_AVATAR_URL = '/src/assets/images/avatar_myself_profile_1796492532666.jpg';
export const HERO_DESK_URL = '/src/assets/images/hero_morning_desk_1796492533043.jpg';

export function getDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return getDateKey(dt);
}

export function getLastNDays(
  count: number,
  anchor: Date = new Date()
): { dateKey: string; dayShort: string; dayNum: string }[] {
  const result: { dateKey: string; dayShort: string; dayNum: string }[] = [];
  const weekdayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
  for (let i = count - 1; i >= 0; i -= 1) {
    const dt = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - i);
    result.push({
      dateKey: getDateKey(dt),
      dayShort: weekdayFmt.format(dt).slice(0, 2),
      dayNum: String(dt.getDate()),
    });
  }
  return result;
}

export function formatLongDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(dt);
}

export function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(dt);
}

export function calculateHabitStreak(
  completedDates: string[],
  anchorDateKey: string = getDateKey()
): number {
  if (completedDates.length === 0) return 0;
  const completedSet = new Set(completedDates);

  let cursor = anchorDateKey;
  if (!completedSet.has(cursor)) {
    const yesterday = shiftDateKey(anchorDateKey, -1);
    if (!completedSet.has(yesterday)) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  while (completedSet.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export function getTodayHabitStats(
  habits: Habit[],
  todayKey: string = getDateKey()
): { completed: number; total: number; percent: number } {
  const total = habits.length;
  if (total === 0) return { completed: 0, total: 0, percent: 0 };
  const completed = habits.filter((h) => h.completedDates.includes(todayKey)).length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

export function calculateWindowCompletionRate(habits: Habit[], dateKeys: string[]): number {
  if (habits.length === 0 || dateKeys.length === 0) return 0;
  const totalSlots = habits.length * dateKeys.length;
  let completedSlots = 0;
  for (const habit of habits) {
    const set = new Set(habit.completedDates);
    for (const key of dateKeys) {
      if (set.has(key)) completedSlots += 1;
    }
  }
  return Math.round((completedSlots / totalSlots) * 100);
}

export function filterJournalEntries(
  entries: JournalEntry[],
  query: string,
  moodFilter: MoodType | 'All'
): JournalEntry[] {
  const normalizedQuery = query.trim().toLowerCase();
  return entries.filter((entry) => {
    if (moodFilter !== 'All' && entry.mood !== moodFilter) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      entry.title.toLowerCase().includes(normalizedQuery) ||
      entry.body.toLowerCase().includes(normalizedQuery) ||
      (entry.prompt ? entry.prompt.toLowerCase().includes(normalizedQuery) : false)
    );
  });
}

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function createInitialState(anchor: Date = new Date()): MySelfState {
  const todayKey = getDateKey(anchor);
  const d1 = shiftDateKey(todayKey, -1);
  const d2 = shiftDateKey(todayKey, -2);
  const d3 = shiftDateKey(todayKey, -3);
  const d4 = shiftDateKey(todayKey, -4);
  const d5 = shiftDateKey(todayKey, -5);

  return {
    profile: {
      name: 'Clara Bennett',
      headline: 'Product Designer & Independent Writer',
      location: 'Portland, Oregon',
      bio: 'Building a slower, more deliberate daily rhythm. Focused on deep creative work in the mornings, long walks without headphones, and keeping honest written notes.',
      avatarUrl: DEFAULT_AVATAR_URL,
      values: ['Clarity over speed', 'Consistent craft', 'Unplugged evenings', 'Kind candor'],
    },
    checkIns: {
      [todayKey]: {
        dateKey: todayKey,
        mood: 'Focused',
        energy: 4,
        intention: 'Protect two uninterrupted morning hours for writing before checking messages.',
        gratitude: 'Crisp morning light through the east window and a quiet cup of coffee.',
        updatedAt: anchor.toISOString(),
      },
      [d1]: {
        dateKey: d1,
        mood: 'Calm',
        energy: 4,
        intention: 'Finish the architecture sketch and leave work at 5:30 PM.',
        gratitude: 'Long evening walk after the rain cleared.',
        updatedAt: anchor.toISOString(),
      },
    },
    journal: [
      {
        id: 'entry-1',
        title: 'Leaving room for unhurried thinking',
        body: 'Noticed how much sharper my decisions feel when I spend the first thirty minutes of the day with a paper notebook instead of an inbox. When every hour is booked, small problems feel urgent; when there is margin, priorities sort themselves.',
        mood: 'Reflective',
        prompt: REFLECTION_PROMPTS[0],
        dateKey: d1,
        createdAt: `${d1}T08:40:00.000Z`,
      },
      {
        id: 'entry-2',
        title: 'Midweek rhythm check',
        body: 'Keeping commitments smaller made this week feel sustainable. Saying no to two optional meetings opened up an entire afternoon to refine the prototype without rushing.',
        mood: 'Calm',
        prompt: REFLECTION_PROMPTS[4],
        dateKey: d3,
        createdAt: `${d3}T19:15:00.000Z`,
      },
      {
        id: 'entry-3',
        title: 'Afternoon energy reset',
        body: 'A twenty-minute walk around the neighborhood completely cleared the afternoon fog. Note to self: step outside before reaching for a third espresso.',
        mood: 'Energized',
        dateKey: d5,
        createdAt: `${d5}T15:20:00.000Z`,
      },
    ],
    habits: [
      {
        id: 'habit-1',
        name: 'Morning walk without phone',
        cadence: 'Daily',
        completedDates: [d5, d4, d3, d2, d1, todayKey],
        createdAt: d5,
      },
      {
        id: 'habit-2',
        name: 'Write 250 words in notebook',
        cadence: 'Daily',
        completedDates: [d4, d3, d1],
        createdAt: d5,
      },
      {
        id: 'habit-3',
        name: 'Read 20 pages before sleep',
        cadence: 'Daily',
        completedDates: [d5, d3, d2, d1],
        createdAt: d5,
      },
      {
        id: 'habit-4',
        name: 'Screens off by 9:30 PM',
        cadence: 'Weekdays',
        completedDates: [d4, d2, d1],
        createdAt: d5,
      },
    ],
    goals: [
      {
        id: 'goal-1',
        title: 'Publish twelve personal essays this year',
        horizon: 'Q4 2026',
        progress: 67,
        status: 'Active',
      },
      {
        id: 'goal-2',
        title: 'Run a comfortable 10K without time pressure',
        horizon: 'Spring 2027',
        progress: 45,
        status: 'Active',
      },
      {
        id: 'goal-3',
        title: 'Establish a screen-free Sunday morning ritual',
        horizon: 'Ongoing',
        progress: 100,
        status: 'Completed',
      },
    ],
  };
}

export function validateAndParseBackup(rawJson: string): MySelfState | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<MySelfState>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.profile || typeof parsed.profile.name !== 'string') return null;
    if (!Array.isArray(parsed.journal) || !Array.isArray(parsed.habits) || !Array.isArray(parsed.goals)) {
      return null;
    }
    if (!parsed.checkIns || typeof parsed.checkIns !== 'object') return null;

    return {
      profile: {
        name: parsed.profile.name,
        headline: String(parsed.profile.headline ?? ''),
        location: String(parsed.profile.location ?? ''),
        bio: String(parsed.profile.bio ?? ''),
        avatarUrl:
          typeof parsed.profile.avatarUrl === 'string' && parsed.profile.avatarUrl.trim()
            ? parsed.profile.avatarUrl
            : DEFAULT_AVATAR_URL,
        values: Array.isArray(parsed.profile.values)
          ? parsed.profile.values.map((v) => String(v))
          : [],
      },
      checkIns: parsed.checkIns,
      journal: parsed.journal,
      habits: parsed.habits,
      goals: parsed.goals.map((g) => ({
        ...g,
        progress: clampProgress(g.progress),
      })),
    };
  } catch {
    return null;
  }
}
