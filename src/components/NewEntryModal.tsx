import { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import type { MoodType } from '../types/myself';
import { MOOD_OPTIONS, REFLECTION_PROMPTS } from '../utils/myselfLogic';

interface NewEntryModalProps {
  isOpen: boolean;
  initialPrompt?: string;
  onClose: () => void;
  onSave: (entry: {
    title: string;
    body: string;
    mood: MoodType;
    prompt?: string;
  }) => void;
}

export function NewEntryModal({
  isOpen,
  initialPrompt,
  onClose,
  onSave,
}: NewEntryModalProps) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mood, setMood] = useState<MoodType>('Calm');
  const [promptIndex, setPromptIndex] = useState(0);
  const [usePrompt, setUsePrompt] = useState(Boolean(initialPrompt));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setBody('');
      setMood('Calm');
      setError('');
      if (initialPrompt) {
        const idx = REFLECTION_PROMPTS.indexOf(initialPrompt);
        setPromptIndex(idx >= 0 ? idx : 0);
        setUsePrompt(true);
      } else {
        setUsePrompt(false);
      }
    }
  }, [isOpen, initialPrompt]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activePrompt = usePrompt ? REFLECTION_PROMPTS[promptIndex] : undefined;

  const handleCyclePrompt = () => {
    setUsePrompt(true);
    setPromptIndex((prev) => (prev + 1) % REFLECTION_PROMPTS.length);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();
    if (!trimmedTitle) {
      setError('Please enter a short title for this reflection.');
      return;
    }
    if (!trimmedBody) {
      setError('Please write a few words before saving your reflection.');
      return;
    }
    onSave({
      title: trimmedTitle,
      body: trimmedBody,
      mood,
      prompt: activePrompt,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-entry-modal-title"
        className="w-full max-w-xl bg-white border border-[#E5E7EB] rounded-2xl shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
          <h2
            id="new-entry-modal-title"
            className="font-display text-xl font-semibold text-[#111827]"
          >
            Write a Reflection
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reflection dialog"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#4B5563] hover:text-[#111827] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 bg-[#F7F8FA] border border-[#E5E7EB] rounded-xl p-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#4B5563]">
                {usePrompt ? 'Guided prompt' : 'Optional prompt'}
              </p>
              <p className="text-sm text-[#111827] leading-relaxed">
                {usePrompt
                  ? activePrompt
                  : 'Write freely, or choose a gentle question to begin.'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCyclePrompt}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111827] bg-white border border-[#E5E7EB] rounded-lg hover:bg-[#F3F4F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{usePrompt ? 'Next prompt' : 'Use prompt'}</span>
              </button>
              {usePrompt ? (
                <button
                  type="button"
                  onClick={() => setUsePrompt(false)}
                  className="px-2.5 py-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] cursor-pointer"
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="modal-entry-title"
              className="block text-sm font-medium text-[#111827] mb-1.5"
            >
              Title
            </label>
            <input
              id="modal-entry-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Quiet morning clarity"
              className="w-full px-3.5 py-2.5 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-[#111827] mb-1.5">
              Mood
            </span>
            <div
              role="group"
              aria-label="Select mood for reflection"
              className="flex flex-wrap gap-2"
            >
              {MOOD_OPTIONS.map((option) => {
                const selected = mood === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setMood(option)}
                    aria-pressed={selected}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:text-[#111827] hover:border-[#D1D5DB]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="modal-entry-body"
              className="block text-sm font-medium text-[#111827] mb-1.5"
            >
              Reflection
            </label>
            <textarea
              id="modal-entry-body"
              rows={5}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (error) setError('');
              }}
              placeholder="Write what feels true today..."
              className="w-full px-3.5 py-2.5 text-sm text-[#111827] bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E] resize-y leading-relaxed"
            />
          </div>

          {error ? (
            <p role="alert" className="text-sm text-[#DC2626] font-medium">
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E5E7EB]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#4B5563] hover:text-[#111827] rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg transition-colors cursor-pointer"
            >
              Save Reflection
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
