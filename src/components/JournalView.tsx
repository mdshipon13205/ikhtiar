import { useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import type { JournalEntry, MoodType } from '../types/myself';
import {
  filterJournalEntries,
  formatLongDate,
  MOOD_OPTIONS,
} from '../utils/myselfLogic';

interface JournalViewProps {
  entries: JournalEntry[];
  onOpenNewEntry: () => void;
  onDeleteEntry: (id: string) => void;
}

export function JournalView({
  entries,
  onOpenNewEntry,
  onDeleteEntry,
}: JournalViewProps) {
  const [query, setQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<MoodType | 'All'>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredEntries = filterJournalEntries(entries, query, moodFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#111827]">
            Private Journal
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Your written archive of thoughts, observations, and turning points.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewEntry}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Write Reflection</span>
        </button>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="journal-search" className="sr-only">
            Search journal entries
          </label>
          <input
            id="journal-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reflections by title or keyword..."
            className="w-full pl-10 pr-4 py-2 text-sm text-[#111827] bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg focus:outline-none focus:bg-white focus:border-[#0F766E]"
          />
        </div>

        <div
          role="group"
          aria-label="Filter journal entries by mood"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(['All', ...MOOD_OPTIONS] as const).map((option) => {
            const active = moodFilter === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setMoodFilter(option)}
                aria-pressed={active}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#111827] text-white'
                    : 'bg-[#F7F8FA] text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-12 text-center space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#111827]">
            {entries.length === 0
              ? 'No journal entries yet'
              : 'No matching reflections'}
          </h2>
          <p className="text-sm text-[#4B5563] max-w-md mx-auto">
            {entries.length === 0
              ? 'Begin capturing your daily thoughts, quiet observations, or answers to guided prompts.'
              : 'Try clearing your search keyword or switching the mood filter.'}
          </p>
          {entries.length === 0 ? (
            <button
              type="button"
              onClick={onOpenNewEntry}
              className="mt-2 px-4 py-2 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg cursor-pointer"
            >
              Write First Entry
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setMoodFilter('All');
              }}
              className="mt-2 px-4 py-2 text-sm font-medium text-[#111827] bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg hover:bg-[#EEF1F4] cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEntries.map((entry) => {
            const isConfirming = confirmDeleteId === entry.id;
            return (
              <article
                key={entry.id}
                className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#4B5563] tabular-nums">
                      {formatLongDate(entry.dateKey)} · {entry.mood}
                    </p>
                    <h2 className="font-display text-xl font-semibold text-[#111827]">
                      {entry.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteEntry(entry.id);
                            setConfirmDeleteId(null);
                          }}
                          aria-label={`Confirm delete entry '${entry.title}'`}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        aria-label={`Delete entry '${entry.title}'`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#6B7280] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {entry.prompt ? (
                  <p className="text-xs text-[#4B5563] italic">
                    Prompt: &ldquo;{entry.prompt}&rdquo;
                  </p>
                ) : null}

                <p className="text-sm sm:text-[15px] text-[#1F2937] leading-relaxed whitespace-pre-line max-w-[72ch]">
                  {entry.body}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
