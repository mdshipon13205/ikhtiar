import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateHabitStreak,
  calculateWindowCompletionRate,
  clampProgress,
  createInitialState,
  filterJournalEntries,
  getDateKey,
  getLastNDays,
  getTodayHabitStats,
  shiftDateKey,
  validateAndParseBackup,
} from './myselfLogic';

test('getDateKey and shiftDateKey handle local dates deterministically', () => {
  const sample = new Date(2026, 11, 5); // Dec 5, 2026
  assert.equal(getDateKey(sample), '2026-12-05');
  assert.equal(shiftDateKey('2026-12-05', -1), '2026-12-04');
  assert.equal(shiftDateKey('2026-12-01', -1), '2026-11-30');
});

test('getLastNDays returns ordered calendar window ending on anchor', () => {
  const anchor = new Date(2026, 11, 5);
  const days = getLastNDays(7, anchor);
  assert.equal(days.length, 7);
  assert.equal(days[0].dateKey, '2026-11-29');
  assert.equal(days[6].dateKey, '2026-12-05');
});

test('calculateHabitStreak counts consecutive days including yesterday fallback', () => {
  assert.equal(calculateHabitStreak([], '2026-12-05'), 0);
  assert.equal(
    calculateHabitStreak(['2026-12-05', '2026-12-04', '2026-12-03'], '2026-12-05'),
    3
  );
  // Today not logged yet, yesterday and prior day logged -> streak of 2
  assert.equal(
    calculateHabitStreak(['2026-12-04', '2026-12-03', '2026-12-01'], '2026-12-05'),
    2
  );
  // Gap at yesterday and today -> streak broken
  assert.equal(calculateHabitStreak(['2026-12-03', '2026-12-02'], '2026-12-05'), 0);
});

test('getTodayHabitStats and calculateWindowCompletionRate compute accurate percentages', () => {
  const state = createInitialState(new Date(2026, 11, 5));
  const todayStats = getTodayHabitStats(state.habits, '2026-12-05');
  assert.equal(todayStats.total, 4);
  assert.equal(todayStats.completed, 1);
  assert.equal(todayStats.percent, 25);

  const windowRate = calculateWindowCompletionRate(
    [
      { id: 'h1', name: 'A', cadence: 'Daily', completedDates: ['2026-12-05', '2026-12-04'], createdAt: '2026-12-01' },
      { id: 'h2', name: 'B', cadence: 'Daily', completedDates: ['2026-12-05'], createdAt: '2026-12-01' },
    ],
    ['2026-12-04', '2026-12-05']
  );
  assert.equal(windowRate, 75);
});

test('filterJournalEntries filters by search query and mood accurately', () => {
  const state = createInitialState(new Date(2026, 11, 5));
  assert.equal(filterJournalEntries(state.journal, '', 'All').length, 3);
  assert.equal(filterJournalEntries(state.journal, 'notebook', 'All').length, 1);
  assert.equal(filterJournalEntries(state.journal, '', 'Calm').length, 1);
  assert.equal(filterJournalEntries(state.journal, 'espresso', 'Reflective').length, 0);
});

test('clampProgress and validateAndParseBackup safeguard user data', () => {
  assert.equal(clampProgress(-15), 0);
  assert.equal(clampProgress(140), 100);
  assert.equal(clampProgress(42.6), 43);

  const initial = createInitialState(new Date(2026, 11, 5));
  const serialized = JSON.stringify(initial);
  const restored = validateAndParseBackup(serialized);
  assert.ok(restored !== null);
  assert.equal(restored?.profile.name, initial.profile.name);

  assert.equal(validateAndParseBackup('not json'), null);
  assert.equal(validateAndParseBackup('{"foo": "bar"}'), null);
});
