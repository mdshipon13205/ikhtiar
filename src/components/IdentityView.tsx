import { useRef, useState } from 'react';
import { Check, Download, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { MySelfState, PersonalGoal, PersonalProfile } from '../types/myself';
import { clampProgress, validateAndParseBackup } from '../utils/myselfLogic';
import { ResilientImage } from './ResilientImage';

interface IdentityViewProps {
  todayKey: string;
  state: MySelfState;
  onUpdateProfile: (profile: PersonalProfile) => void;
  onAddGoal: (title: string, horizon: string) => void;
  onUpdateGoal: (goalId: string, patch: Partial<PersonalGoal>) => void;
  onDeleteGoal: (goalId: string) => void;
  onRestoreBackup: (nextState: MySelfState) => void;
  onResetDemo: () => void;
}

export function IdentityView({
  todayKey,
  state,
  onUpdateProfile,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onRestoreBackup,
  onResetDemo,
}: IdentityViewProps) {
  const { profile, goals } = state;

  const [name, setName] = useState(profile.name);
  const [headline, setHeadline] = useState(profile.headline);
  const [location, setLocation] = useState(profile.location);
  const [bio, setBio] = useState(profile.bio);
  const [profileError, setProfileError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  const [newValue, setNewValue] = useState('');
  const [valueError, setValueError] = useState('');

  const [goalTitle, setGoalTitle] = useState('');
  const [goalHorizon, setGoalHorizon] = useState('');
  const [goalError, setGoalError] = useState('');

  const [backupMessage, setBackupMessage] = useState('');
  const [backupError, setBackupError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setProfileError('Your name cannot be empty.');
      return;
    }
    setProfileError('');
    onUpdateProfile({
      ...profile,
      name: trimmedName,
      headline: headline.trim(),
      location: location.trim(),
      bio: bio.trim(),
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2400);
  };

  const handleAddValue = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newValue.trim();
    if (!trimmed) {
      setValueError('Enter a core value or principle.');
      return;
    }
    if (profile.values.some((v) => v.toLowerCase() === trimmed.toLowerCase())) {
      setValueError('That principle is already listed.');
      return;
    }
    onUpdateProfile({
      ...profile,
      values: [...profile.values, trimmed],
    });
    setNewValue('');
    setValueError('');
  };

  const handleRemoveValue = (valueToRemove: string) => {
    onUpdateProfile({
      ...profile,
      values: profile.values.filter((v) => v !== valueToRemove),
    });
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = goalTitle.trim();
    if (!trimmedTitle) {
      setGoalError('Enter a goal title.');
      return;
    }
    onAddGoal(trimmedTitle, goalHorizon.trim() || 'Ongoing');
    setGoalTitle('');
    setGoalHorizon('');
    setGoalError('');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `myself-backup-${todayKey}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBackupError('');
    setBackupMessage(`Exported backup for ${todayKey}.`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = validateAndParseBackup(text);
      if (!restored) {
        setBackupMessage('');
        setBackupError('Invalid backup file format.');
      } else {
        onRestoreBackup(restored);
        setName(restored.profile.name);
        setHeadline(restored.profile.headline);
        setLocation(restored.profile.location);
        setBio(restored.profile.bio);
        setBackupError('');
        setBackupMessage('Personal backup restored successfully.');
      }
    } catch {
      setBackupMessage('');
      setBackupError('Could not read the selected file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#111827]">
          Personal Identity
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Who you are, the principles you live by, and the horizons you are working toward.
        </p>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#E5E7EB]">
            <ResilientImage
              src={profile.avatarUrl}
              alt={`Portrait of ${profile.name}`}
              className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-[#E5E7EB]"
              fallbackLabel={profile.name.slice(0, 2).toUpperCase()}
            />
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#111827]">
                {profile.name}
              </h2>
              <p className="text-sm text-[#4B5563] mt-0.5">
                {profile.headline} · {profile.location}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-medium text-[#4B5563] mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (profileError) setProfileError('');
                  }}
                  className="w-full px-3.5 py-2.5 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-location"
                  className="block text-xs font-medium text-[#4B5563] mb-1.5"
                >
                  Location
                </label>
                <input
                  id="profile-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-headline"
                className="block text-xs font-medium text-[#4B5563] mb-1.5"
              >
                Role or personal headline
              </label>
              <input
                id="profile-headline"
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label
                htmlFor="profile-bio"
                className="block text-xs font-medium text-[#4B5563] mb-1.5"
              >
                Personal statement
              </label>
              <textarea
                id="profile-bio"
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E] leading-relaxed resize-y"
              />
            </div>

            {profileError ? (
              <p role="alert" className="text-xs font-medium text-[#DC2626]">
                {profileError}
              </p>
            ) : null}

            <div className="flex items-center justify-between gap-4 pt-2">
              <div className="text-xs text-[#0F766E]" aria-live="polite">
                {profileSaved ? (
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Profile updated
                  </span>
                ) : null}
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg transition-colors cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#111827]">
                Core Principles
              </h2>
              <p className="text-xs text-[#4B5563] mt-0.5">
                Anchors that guide how you spend time and attention.
              </p>
            </div>

            <form onSubmit={handleAddValue} className="flex items-center gap-2">
              <label htmlFor="new-core-value" className="sr-only">
                New core principle
              </label>
              <input
                id="new-core-value"
                type="text"
                value={newValue}
                onChange={(e) => {
                  setNewValue(e.target.value);
                  if (valueError) setValueError('');
                }}
                placeholder="Add a principle..."
                className="flex-1 px-3.5 py-2 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Add
              </button>
            </form>

            {valueError ? (
              <p role="alert" className="text-xs font-medium text-[#DC2626]">
                {valueError}
              </p>
            ) : null}

            {profile.values.length === 0 ? (
              <p className="text-sm text-[#4B5563] py-2">
                No principles added yet.
              </p>
            ) : (
              <ul className="divide-y divide-[#E5E7EB]">
                {profile.values.map((val, idx) => (
                  <li
                    key={val}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <span className="text-sm text-[#111827]">
                      <span className="font-mono text-xs text-[#6B7280] mr-2 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {val}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveValue(val)}
                      aria-label={`Remove principle '${val}'`}
                      className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-[#6B7280] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#111827]">
                Data &amp; Portability
              </h2>
              <p className="text-xs text-[#4B5563] mt-0.5">
                All entries stay privately in your browser. Export or restore anytime.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#111827] bg-[#F7F8FA] border border-[#E5E7EB] hover:bg-[#EEF1F4] rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#111827] bg-[#F7F8FA] border border-[#E5E7EB] hover:bg-[#EEF1F4] rounded-lg transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Import JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
                aria-label="Import MySelf JSON backup"
              />

              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemo();
                      setConfirmReset(false);
                      setBackupMessage('Restored default starter data.');
                      setBackupError('');
                    }}
                    className="px-3 py-2 text-xs font-medium text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-2 text-xs font-medium text-[#4B5563] bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#4B5563] hover:text-[#DC2626] bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Starter Data</span>
                </button>
              )}
            </div>

            {backupMessage ? (
              <p className="text-xs text-[#0F766E] font-medium" aria-live="polite">
                {backupMessage}
              </p>
            ) : null}
            {backupError ? (
              <p role="alert" className="text-xs text-[#DC2626] font-medium">
                {backupError}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#111827]">
              Personal Goals &amp; Milestones
            </h2>
            <p className="text-sm text-[#4B5563] mt-0.5">
              Track steady progress without urgency.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleAddGoal}
          className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <div className="flex-1">
            <label
              htmlFor="new-goal-title"
              className="block text-xs font-medium text-[#4B5563] mb-1.5"
            >
              Goal title
            </label>
            <input
              id="new-goal-title"
              type="text"
              value={goalTitle}
              onChange={(e) => {
                setGoalTitle(e.target.value);
                if (goalError) setGoalError('');
              }}
              placeholder="e.g., Run a half marathon"
              className="w-full px-3.5 py-2.5 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div className="sm:w-44">
            <label
              htmlFor="new-goal-horizon"
              className="block text-xs font-medium text-[#4B5563] mb-1.5"
            >
              Time horizon
            </label>
            <input
              id="new-goal-horizon"
              type="text"
              value={goalHorizon}
              onChange={(e) => setGoalHorizon(e.target.value)}
              placeholder="e.g., Autumn 2027"
              className="w-full px-3.5 py-2.5 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Goal</span>
          </button>
        </form>

        {goalError ? (
          <p role="alert" className="text-xs font-medium text-[#DC2626]">
            {goalError}
          </p>
        ) : null}

        {goals.length === 0 ? (
          <p className="text-sm text-[#4B5563] py-4">
            No personal goals added yet.
          </p>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {goals.map((goal) => (
              <div
                key={goal.id}
                className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <p className="text-xs text-[#4B5563]">
                    {goal.horizon} · {goal.status}
                  </p>
                  <p
                    className={`text-base font-medium ${
                      goal.status === 'Completed'
                        ? 'line-through text-[#6B7280]'
                        : 'text-[#111827]'
                    }`}
                  >
                    {goal.title}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = clampProgress(goal.progress - 10);
                        onUpdateGoal(goal.id, {
                          progress: next,
                          status: next >= 100 ? 'Completed' : 'Active',
                        });
                      }}
                      aria-label={`Decrease progress for '${goal.title}'`}
                      className="w-8 h-8 flex items-center justify-center text-xs font-mono font-medium bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg hover:bg-[#EEF1F4] cursor-pointer"
                    >
                      -10
                    </button>
                    <span className="w-12 text-center text-sm font-mono tabular-nums font-medium text-[#111827]">
                      {goal.progress}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = clampProgress(goal.progress + 10);
                        onUpdateGoal(goal.id, {
                          progress: next,
                          status: next >= 100 ? 'Completed' : 'Active',
                        });
                      }}
                      aria-label={`Increase progress for '${goal.title}'`}
                      className="w-8 h-8 flex items-center justify-center text-xs font-mono font-medium bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg hover:bg-[#EEF1F4] cursor-pointer"
                    >
                      +10
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateGoal(goal.id, {
                        status: goal.status === 'Completed' ? 'Active' : 'Completed',
                        progress: goal.status === 'Completed' ? goal.progress : 100,
                      })
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      goal.status === 'Completed'
                        ? 'bg-[#0F766E]/10 text-[#0F766E] border-[#0F766E]/30'
                        : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:text-[#111827]'
                    }`}
                  >
                    {goal.status === 'Completed' ? 'Completed' : 'Mark Complete'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteGoal(goal.id)}
                    aria-label={`Delete goal '${goal.title}'`}
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#6B7280] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
