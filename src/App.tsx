import { useEffect, useState } from 'react';
import type {
  ActiveView,
  DailyCheckIn,
  MoodType,
  MySelfState,
  PersonalGoal,
  PersonalProfile,
} from './types/myself';
import {
  createInitialState,
  getDateKey,
  validateAndParseBackup,
} from './utils/myselfLogic';
import { HeaderNav } from './components/HeaderNav';
import { TodayView } from './components/TodayView';
import { JournalView } from './components/JournalView';
import { HabitsView } from './components/HabitsView';
import { IdentityView } from './components/IdentityView';
import { NewEntryModal } from './components/NewEntryModal';

const STORAGE_KEY = 'myself_app_state_v1';

function loadSavedState(): MySelfState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = validateAndParseBackup(raw);
    return parsed ?? createInitialState();
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [state, setState] = useState<MySelfState>(() => loadSavedState());
  const [activeView, setActiveView] = useState<ActiveView>('today');
  const [isNewEntryOpen, setIsNewEntryOpen] = useState(false);
  const [modalPrompt, setModalPrompt] = useState<string | undefined>(undefined);

  const todayKey = getDateKey();

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const handleSaveCheckIn = (
    payload: Omit<DailyCheckIn, 'dateKey' | 'updatedAt'>
  ) => {
    setState((prev) => ({
      ...prev,
      checkIns: {
        ...prev.checkIns,
        [todayKey]: {
          ...payload,
          dateKey: todayKey,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  };

  const handleToggleHabitDate = (habitId: string, dateKey: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) => {
        if (habit.id !== habitId) return habit;
        const exists = habit.completedDates.includes(dateKey);
        return {
          ...habit,
          completedDates: exists
            ? habit.completedDates.filter((d) => d !== dateKey)
            : [...habit.completedDates, dateKey],
        };
      }),
    }));
  };

  const handleAddHabit = (name: string, cadence: 'Daily' | 'Weekdays') => {
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          id: `habit-${Date.now()}`,
          name,
          cadence,
          completedDates: [],
          createdAt: todayKey,
        },
      ],
    }));
  };

  const handleDeleteHabit = (habitId: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
  };

  const handleSaveJournalEntry = (entry: {
    title: string;
    body: string;
    mood: MoodType;
    prompt?: string;
  }) => {
    setState((prev) => ({
      ...prev,
      journal: [
        {
          id: `entry-${Date.now()}`,
          title: entry.title,
          body: entry.body,
          mood: entry.mood,
          prompt: entry.prompt,
          dateKey: todayKey,
          createdAt: new Date().toISOString(),
        },
        ...prev.journal,
      ],
    }));
  };

  const handleDeleteJournalEntry = (entryId: string) => {
    setState((prev) => ({
      ...prev,
      journal: prev.journal.filter((e) => e.id !== entryId),
    }));
  };

  const handleUpdateProfile = (profile: PersonalProfile) => {
    setState((prev) => ({
      ...prev,
      profile,
    }));
  };

  const handleAddGoal = (title: string, horizon: string) => {
    setState((prev) => ({
      ...prev,
      goals: [
        {
          id: `goal-${Date.now()}`,
          title,
          horizon,
          progress: 0,
          status: 'Active',
        },
        ...prev.goals,
      ],
    }));
  };

  const handleUpdateGoal = (goalId: string, patch: Partial<PersonalGoal>) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === goalId ? { ...g, ...patch } : g)),
    }));
  };

  const handleDeleteGoal = (goalId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
    }));
  };

  const handleOpenNewEntry = (prompt?: string) => {
    setModalPrompt(prompt);
    setIsNewEntryOpen(true);
  };

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#111827]">
      <HeaderNav
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenNewEntry={() => handleOpenNewEntry(undefined)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-8 pb-24 md:pb-14">
        {activeView === 'today' ? (
          <TodayView
            todayKey={todayKey}
            profile={state.profile}
            checkIn={state.checkIns[todayKey]}
            habits={state.habits}
            journal={state.journal}
            goals={state.goals}
            onSaveCheckIn={handleSaveCheckIn}
            onToggleHabitToday={(habitId) =>
              handleToggleHabitDate(habitId, todayKey)
            }
            onNavigate={handleNavigate}
            onReflectWithPrompt={(prompt) => handleOpenNewEntry(prompt)}
          />
        ) : null}

        {activeView === 'journal' ? (
          <JournalView
            entries={state.journal}
            onOpenNewEntry={() => handleOpenNewEntry(undefined)}
            onDeleteEntry={handleDeleteJournalEntry}
          />
        ) : null}

        {activeView === 'habits' ? (
          <HabitsView
            todayKey={todayKey}
            habits={state.habits}
            onToggleHabitDate={handleToggleHabitDate}
            onAddHabit={handleAddHabit}
            onDeleteHabit={handleDeleteHabit}
          />
        ) : null}

        {activeView === 'identity' ? (
          <IdentityView
            todayKey={todayKey}
            state={state}
            onUpdateProfile={handleUpdateProfile}
            onAddGoal={handleAddGoal}
            onUpdateGoal={handleUpdateGoal}
            onDeleteGoal={handleDeleteGoal}
            onRestoreBackup={(nextState) => setState(nextState)}
            onResetDemo={() => setState(createInitialState())}
          />
        ) : null}
      </main>

      <footer className="hidden md:block border-t border-[#E5E7EB] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-[#6B7280]">
          <span>MySelf · Personal Reflection Space</span>
          <span>Stored privately on this device</span>
        </div>
      </footer>

      <NewEntryModal
        isOpen={isNewEntryOpen}
        initialPrompt={modalPrompt}
        onClose={() => {
          setIsNewEntryOpen(false);
          setModalPrompt(undefined);
        }}
        onSave={handleSaveJournalEntry}
      />
    </div>
  );
}
