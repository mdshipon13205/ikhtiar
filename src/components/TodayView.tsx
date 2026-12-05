import { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Circle, RefreshCw } from 'lucide-react';
import type {
  ActiveView,
  DailyCheckIn,
  Habit,
  JournalEntry,
  MoodType,
  PersonalGoal,
  PersonalProfile,
} from '../types/myself';
import {
  calculateHabitStreak,
  formatLongDate,
  formatShortDate,
  getTodayHabitStats,
  HERO_DESK_URL,
  MOOD_OPTIONS,
  REFLECTION_PROMPTS,
} from '../utils/myselfLogic';
import { ResilientImage } from './ResilientImage';

interface TodayViewProps {
  todayKey: string;
  profile: PersonalProfile;
  checkIn?: DailyCheckIn;
  habits: Habit[];
  journal: JournalEntry[];
  goals: PersonalGoal[];
  onSaveCheckIn: (payload: Omit<DailyCheckIn, 'dateKey' | 'updatedAt'>) => void;
  onToggleHabitToday: (habitId: string) => void;
  onNavigate: (view: ActiveView) => void;
  onReflectWithPrompt: (prompt: string) => void;
}

export function TodayView({
  todayKey,
  profile,
  checkIn,
  habits,
  journal,
  goals,
  onSaveCheckIn,
  onToggleHabitToday,
  onNavigate,
  onReflectWithPrompt,
}: TodayViewProps) {
  const [mood, setMood] = useState<MoodType>(checkIn?.mood ?? 'Calm');
  const [energy, setEnergy] = useState<number>(checkIn?.energy ?? 4);
  const [intention, setIntention] = useState<string>(checkIn?.intention ?? '');
  const [gratitude, setGratitude] = useState<string>(checkIn?.gratitude ?? '');
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [checkInError, setCheckInError] = useState<string>('');
  const [promptIndex, setPromptIndex] = useState<number>(0);

  useEffect(() => {
    setMood(checkIn?.mood ?? 'Calm');
    setEnergy(checkIn?.energy ?? 4);
    setIntention(checkIn?.intention ?? '');
    setGratitude(checkIn?.gratitude ?? '');
  }, [checkIn, todayKey]);

  const habitStats = getTodayHabitStats(habits, todayKey);
  const bestStreak = habits.reduce((max, h) => {
    const s = calculateHabitStreak(h.completedDates, todayKey);
    return s > max ? s : max;
  }, 0);
  const activeGoals = goals.filter((g) => g.status === 'Active');
  const recentEntries = journal.slice(0, 2);
  const firstName = profile.name.trim().split(' ')[0] || 'Friend';
  const currentPrompt = REFLECTION_PROMPTS[promptIndex];

  const handleCheckInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedIntention = intention.trim();
    if (!trimmedIntention) {
      setCheckInError('Write a brief intention for today before saving.');
      return;
    }
    setCheckInError('');
    onSaveCheckIn({
      mood,
      energy,
      intention: trimmedIntention,
      gratitude: gratitude.trim(),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#4B5563] tabular-nums">
              {formatLongDate(todayKey)} · Personal Space
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111827] text-balance">
              Good day, {firstName}.
            </h1>
            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-xl">
              {profile.headline} · {profile.location}
            </p>
          </div>

          <form onSubmit={handleCheckInSubmit} className="mt-6 pt-6 border-t border-[#E5E7EB] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <span className="block text-xs font-medium text-[#4B5563] mb-2">
                  Current state of mind
                </span>
                <div role="group" aria-label="Current mood" className="flex flex-wrap gap-1.5">
                  {MOOD_OPTIONS.map((option) => {
                    const active = mood === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setMood(option)}
                        aria-pressed={active}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#111827] text-white border-[#111827]'
                            : 'bg-[#F7F8FA] text-[#4B5563] border-[#E5E7EB] hover:text-[#111827]'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#4B5563] mb-2">
                  Energy level (1–5)
                </span>
                <div role="group" aria-label="Energy level" className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((level) => {
                    const active = energy === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setEnergy(level)}
                        aria-pressed={active}
                        aria-label={`Energy level ${level} of 5`}
                        className={`w-9 h-9 text-xs font-mono tabular-nums font-medium rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F766E] text-white border-[#0F766E]'
                            : 'bg-[#F7F8FA] text-[#4B5563] border-[#E5E7EB] hover:text-[#111827]'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="today-intention"
                  className="block text-xs font-medium text-[#4B5563] mb-1.5"
                >
                  Today&apos;s main intention
                </label>
                <textarea
                  id="today-intention"
                  rows={2}
                  value={intention}
                  onChange={(e) => {
                    setIntention(e.target.value);
                    if (checkInError) setCheckInError('');
                  }}
                  placeholder="What matters most today?"
                  className="w-full px-3.5 py-2 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E] resize-none leading-snug"
                />
              </div>

              <div>
                <label
                  htmlFor="today-gratitude"
                  className="block text-xs font-medium text-[#4B5563] mb-1.5"
                >
                  One quiet gratitude
                </label>
                <textarea
                  id="today-gratitude"
                  rows={2}
                  value={gratitude}
                  onChange={(e) => setGratitude(e.target.value)}
                  placeholder="Something small you appreciate"
                  className="w-full px-3.5 py-2 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E] resize-none leading-snug"
                />
              </div>
            </div>

            {checkInError ? (
              <p role="alert" className="text-xs font-medium text-[#DC2626]">
                {checkInError}
              </p>
            ) : null}

            <div className="flex items-center justify-between gap-4 pt-1">
              <div className="text-xs text-[#4B5563]" aria-live="polite">
                {savedNotice ? (
                  <span className="inline-flex items-center gap-1.5 text-[#0F766E] font-medium">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Check-in saved for today
                  </span>
                ) : checkIn ? (
                  <span>
                    Last logged: {checkIn.mood} · Energy {checkIn.energy}/5
                  </span>
                ) : (
                  <span>Not logged yet today</span>
                )}
              </div>

              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save Check-in
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#E5E7EB] min-h-[260px]">
          <ResilientImage
            src={HERO_DESK_URL}
            alt="Minimalist study desk with an open journal notebook in morning daylight"
            className="w-full h-full lg:h-full object-cover"
            fallbackLabel="Personal Study Space"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-6">
            <p className="text-xs font-medium text-white/80 mb-1">
              Guiding principle
            </p>
            <p className="font-display text-lg text-white leading-snug">
              &ldquo;{profile.values[0] || 'Clarity over speed'}&rdquo;
            </p>
          </div>
        </div>
      </section>

      <section
        aria-label="Personal snapshot metrics"
        className="bg-white border border-[#E5E7EB] rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E7EB]"
      >
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#4B5563]">Today&apos;s Habits</p>
          <p
            data-testid="today-habit-count"
            className="mt-1.5 text-2xl font-semibold text-[#111827] tabular-nums"
          >
            {habitStats.completed} of {habitStats.total}
          </p>
          <p className="mt-1 text-xs text-[#4B5563] tabular-nums">
            {habitStats.percent}% complete today
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#4B5563]">Active Best Streak</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#111827] tabular-nums">
            {bestStreak} {bestStreak === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-[#4B5563]">Consecutive daily ritual</p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#4B5563]">Journal Archive</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#111827] tabular-nums">
            {journal.length} {journal.length === 1 ? 'entry' : 'entries'}
          </p>
          <p className="mt-1 text-xs text-[#4B5563]">Private written notes</p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#4B5563]">Active Goals</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#111827] tabular-nums">
            {activeGoals.length} in focus
          </p>
          <p className="mt-1 text-xs text-[#4B5563]">
            {goals.filter((g) => g.status === 'Completed').length} completed
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#111827]">
                  Daily Rituals
                </h2>
                <p className="text-xs text-[#4B5563] mt-0.5">
                  Check off the practices that keep your day grounded.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('habits')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:text-[#115E59] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Manage habits</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {habits.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-[#4B5563]">
                  No daily habits yet. Add one to begin tracking consistency.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('habits')}
                  className="mt-3 px-4 py-2 text-xs font-medium text-white bg-[#0F766E] rounded-lg cursor-pointer"
                >
                  Add First Habit
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[#E5E7EB]">
                {habits.map((habit) => {
                  const isDone = habit.completedDates.includes(todayKey);
                  const streak = calculateHabitStreak(habit.completedDates, todayKey);
                  return (
                    <li key={habit.id}>
                      <button
                        type="button"
                        onClick={() => onToggleHabitToday(habit.id)}
                        aria-pressed={isDone}
                        aria-label={`Toggle habit '${habit.name}' for today`}
                        className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#F7F8FA] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {isDone ? (
                            <CheckCircle2
                              className="w-5 h-5 text-[#0F766E] shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              className="w-5 h-5 text-[#9CA3AF] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`text-sm font-medium truncate ${
                              isDone ? 'line-through text-[#6B7280]' : 'text-[#111827]'
                            }`}
                          >
                            {habit.name}
                          </span>
                        </div>

                        <span className="text-xs text-[#4B5563] tabular-nums whitespace-nowrap shrink-0">
                          {streak}d streak · {habit.cadence}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
              <h2 className="font-display text-xl font-semibold text-[#111827]">
                Active Horizons
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('identity')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:text-[#115E59] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Update goals</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {activeGoals.length === 0 ? (
              <p className="py-6 text-sm text-[#4B5563]">
                No active goals right now. Set a personal milestone in Identity.
              </p>
            ) : (
              <ul className="divide-y divide-[#E5E7EB]">
                {activeGoals.map((goal) => (
                  <li key={goal.id} className="py-4 space-y-2">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-sm font-medium text-[#111827]">
                        {goal.title}
                      </span>
                      <span className="text-xs text-[#4B5563] tabular-nums whitespace-nowrap shrink-0">
                        {goal.horizon} · {goal.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#EEF1F4] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0F766E] transition-all duration-200"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-[#111827]">
                Prompt for Reflection
              </h2>
              <button
                type="button"
                onClick={() =>
                  setPromptIndex((prev) => (prev + 1) % REFLECTION_PROMPTS.length)
                }
                aria-label="Cycle reflection prompt"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#4B5563] hover:text-[#111827] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="font-display text-lg text-[#111827] leading-relaxed">
              &ldquo;{currentPrompt}&rdquo;
            </p>

            <button
              type="button"
              onClick={() => onReflectWithPrompt(currentPrompt)}
              className="w-full py-2.5 px-4 text-sm font-medium text-[#0F766E] bg-[#0F766E]/8 hover:bg-[#0F766E]/14 rounded-lg transition-colors cursor-pointer"
            >
              Reflect on this prompt
            </button>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
              <h2 className="font-display text-xl font-semibold text-[#111827]">
                Recent Notes
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:text-[#115E59] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open journal</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {recentEntries.length === 0 ? (
              <p className="py-6 text-sm text-[#4B5563]">
                Your journal is empty. Write your first note to see it here.
              </p>
            ) : (
              <div className="divide-y divide-[#E5E7EB]">
                {recentEntries.map((entry) => (
                  <article key={entry.id} className="py-4 space-y-1.5">
                    <p className="text-xs text-[#4B5563] tabular-nums">
                      {formatShortDate(entry.dateKey)} · {entry.mood}
                    </p>
                    <h3 className="text-sm font-semibold text-[#111827]">
                      {entry.title}
                    </h3>
                    <p className="text-sm text-[#4B5563] line-clamp-3 leading-relaxed">
                      {entry.body}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
