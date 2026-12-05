import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { Habit } from '../types/myself';
import {
  calculateHabitStreak,
  calculateWindowCompletionRate,
  getLastNDays,
  getTodayHabitStats,
} from '../utils/myselfLogic';

interface HabitsViewProps {
  todayKey: string;
  habits: Habit[];
  onToggleHabitDate: (habitId: string, dateKey: string) => void;
  onAddHabit: (name: string, cadence: 'Daily' | 'Weekdays') => void;
  onDeleteHabit: (habitId: string) => void;
}

export function HabitsView({
  todayKey,
  habits,
  onToggleHabitDate,
  onAddHabit,
  onDeleteHabit,
}: HabitsViewProps) {
  const [name, setName] = useState('');
  const [cadence, setCadence] = useState<'Daily' | 'Weekdays'>('Daily');
  const [formError, setFormError] = useState('');

  const days = getLastNDays(7);
  const dateKeys = days.map((d) => d.dateKey);
  const todayStats = getTodayHabitStats(habits, todayKey);
  const sevenDayRate = calculateWindowCompletionRate(habits, dateKeys);
  const longestStreak = habits.reduce((max, h) => {
    const s = calculateHabitStreak(h.completedDates, todayKey);
    return s > max ? s : max;
  }, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError('Enter a habit name before adding.');
      return;
    }
    onAddHabit(trimmed, cadence);
    setName('');
    setCadence('Daily');
    setFormError('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#111827]">
          Daily Rituals &amp; Habits
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Small, repeatable actions tracked across the past seven days.
        </p>
      </div>

      <section className="bg-white border border-[#E5E7EB] rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB]">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#4B5563]">Today&apos;s Progress</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#111827] tabular-nums">
            {todayStats.completed} / {todayStats.total}
          </p>
          <p className="mt-1 text-xs text-[#4B5563] tabular-nums">
            {todayStats.percent}% done today
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#4B5563]">7-Day Consistency</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#111827] tabular-nums">
            {sevenDayRate}%
          </p>
          <p className="mt-1 text-xs text-[#4B5563]">Across all active rituals</p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#4B5563]">Top Active Streak</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#111827] tabular-nums">
            {longestStreak} {longestStreak === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-[#4B5563]">Current uninterrupted run</p>
        </div>
      </section>

      <section className="bg-white border border-[#E5E7EB] rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold text-[#111827] mb-4">
          Add a New Habit
        </h2>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <div className="flex-1">
            <label
              htmlFor="new-habit-name"
              className="block text-xs font-medium text-[#4B5563] mb-1.5"
            >
              Habit description
            </label>
            <input
              id="new-habit-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="e.g., Read 20 pages before sleep"
              className="w-full px-3.5 py-2.5 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div className="sm:w-40">
            <label
              htmlFor="new-habit-cadence"
              className="block text-xs font-medium text-[#4B5563] mb-1.5"
            >
              Cadence
            </label>
            <select
              id="new-habit-cadence"
              value={cadence}
              onChange={(e) =>
                setCadence(e.target.value as 'Daily' | 'Weekdays')
              }
              className="w-full px-3 py-2.5 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E]"
            >
              <option value="Daily">Daily</option>
              <option value="Weekdays">Weekdays</option>
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Habit</span>
          </button>
        </form>

        {formError ? (
          <p role="alert" className="mt-2 text-xs font-medium text-[#DC2626]">
            {formError}
          </p>
        ) : null}
      </section>

      <section className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden">
        {habits.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-[#4B5563]">
              You have no tracked habits yet. Add your first daily ritual above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F7F8FA]">
                  <th className="py-3.5 pl-6 pr-4 text-xs font-medium text-[#4B5563]">
                    Habit
                  </th>
                  {days.map((d) => (
                    <th
                      key={d.dateKey}
                      className="py-3 px-2 text-center text-xs font-medium text-[#4B5563] tabular-nums"
                    >
                      <span className="block text-[11px] text-[#6B7280]">
                        {d.dayShort}
                      </span>
                      <span
                        className={`inline-block mt-0.5 ${
                          d.dateKey === todayKey
                            ? 'text-[#0F766E] font-semibold'
                            : 'text-[#111827]'
                        }`}
                      >
                        {d.dayNum}
                      </span>
                    </th>
                  ))}
                  <th className="py-3.5 px-4 text-right text-xs font-medium text-[#4B5563] whitespace-nowrap">
                    Streak
                  </th>
                  <th className="py-3.5 pl-2 pr-6 text-right text-xs font-medium text-[#4B5563]">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5E7EB]">
                {habits.map((habit) => {
                  const streak = calculateHabitStreak(habit.completedDates, todayKey);
                  return (
                    <tr key={habit.id} className="hover:bg-[#F7F8FA]/60">
                      <td className="py-4 pl-6 pr-4">
                        <p className="text-sm font-medium text-[#111827]">
                          {habit.name}
                        </p>
                        <p className="text-xs text-[#4B5563] mt-0.5">
                          {habit.cadence}
                        </p>
                      </td>

                      {days.map((day) => {
                        const checked = habit.completedDates.includes(day.dateKey);
                        return (
                          <td key={day.dateKey} className="py-3 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => onToggleHabitDate(habit.id, day.dateKey)}
                              aria-pressed={checked}
                              aria-label={`Toggle '${habit.name}' for ${day.dateKey}`}
                              className={`w-9 h-9 mx-auto rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                                checked
                                  ? 'bg-[#0F766E] border-[#0F766E] text-white'
                                  : 'bg-white border-[#D1D5DB] text-transparent hover:border-[#0F766E]'
                              }`}
                            >
                              <Check className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </td>
                        );
                      })}

                      <td className="py-4 px-4 text-right text-sm font-mono tabular-nums text-[#111827] whitespace-nowrap">
                        {streak}d
                      </td>

                      <td className="py-4 pl-2 pr-6 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteHabit(habit.id)}
                          aria-label={`Delete habit '${habit.name}'`}
                          className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[#6B7280] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
