import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Loader2, Send, Sparkles, Trash2 } from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS, CAREER_PATHS } from '../data/careerContent';
import type { AppState, MentorMessage, NavPage } from '../types';
import { computeDerivedStats } from '../utils/storage';

interface MentorPanelProps {
  state: AppState;
  geminiConfigured: boolean;
  variant: 'sidebar' | 'full';
  pendingPrompt?: string | null;
  onConsumePendingPrompt?: () => void;
  onSendMessage: (text: string) => Promise<void>;
  onClearHistory: () => void;
  onNavigate: (page: NavPage, topicId?: string) => void;
  isSending: boolean;
  errorBanner: string;
}

const QUICK_CHIPS = [
  'What should I learn next?',
  'Explain this simply',
  'Quiz me on my last topic',
  'Show opportunities for me',
  'Review my roadmap',
];

export const MentorPanel: React.FC<MentorPanelProps> = ({
  state,
  geminiConfigured,
  variant,
  pendingPrompt,
  onConsumePendingPrompt,
  onSendMessage,
  onClearHistory,
  onNavigate,
  isSending,
  errorBanner,
}) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const stats = computeDerivedStats(state);
  const { profile, mentorMessages } = state;

  useEffect(() => {
    if (pendingPrompt && onConsumePendingPrompt) {
      onConsumePendingPrompt();
      void onSendMessage(pendingPrompt);
    }
  }, [pendingPrompt, onConsumePendingPrompt, onSendMessage]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [mentorMessages.length, isSending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput('');
    void onSendMessage(trimmed);
  };

  const isFull = variant === 'full';

  return (
    <section
      aria-label="CareerOS AI Mentor"
      className={`careeros-surface flex flex-col bg-white border border-[#E0E7FF] overflow-hidden ${
        isFull
          ? 'rounded-3xl min-h-[72vh] shadow-[0_12px_32px_-20px_rgba(79,70,229,0.2)]'
          : 'rounded-3xl h-full shadow-[0_12px_32px_-20px_rgba(79,70,229,0.18)]'
      }`}
    >
      {/* Header */}
      <div className="px-4 py-3.5 bg-gradient-to-r from-[#F5F7FF] to-[#EFEAFF] border-b border-[#E0E7FF] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/src/assets/images/mentor_emblem_1796283426190.jpg"
            alt="CareerOS Mentor Emblem"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-xl object-cover border border-[#C7D2FE] shrink-0"
          />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#1E1B4B] truncate">CareerOS Mentor</h2>
            <p className="text-[11px] font-medium text-[#4F46E5] truncate">
              {geminiConfigured ? 'Gemini AI Connected' : 'Local Demo Mentor'} ·{' '}
              {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
            </p>
          </div>
        </div>

        {mentorMessages.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            title="Clear conversation"
            aria-label="Clear mentor conversation"
            className="p-2 rounded-full text-[#64748B] hover:text-[#B91C1C] hover:bg-white/80 transition-colors shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Context Summary Strip */}
      <div className="px-4 py-2 bg-[#FAFBFF] border-b border-[#EEF2FF] text-[11px] text-[#475569] flex flex-wrap items-center justify-between gap-2">
        <span className="truncate">
          Track: <strong className="text-[#312E81]">{CAREER_PATHS[profile.selectedPathId].shortTitle}</strong>
        </span>
        <span className="tabular-nums shrink-0">
          {stats.completedTopics}/{stats.totalTopics} topics · {stats.progressPercent}%
        </span>
      </div>

      {/* Messages Area */}
      <div
        ref={scrollRef}
        className={`flex-1 overflow-y-auto p-4 space-y-3 ${
          isFull ? 'max-h-[54vh]' : 'max-h-[430px] xl:max-h-none'
        }`}
      >
        {mentorMessages.length === 0 ? (
          <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#4338CA]">
              <Sparkles className="w-3.5 h-3.5" />
              Personalized Guidance Ready
            </div>
            <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
              Hi {profile.name || 'there'}! I know your {ACADEMIC_LEVEL_LABELS[profile.academicLevel]} profile, your{' '}
              {CAREER_PATHS[profile.selectedPathId].shortTitle} roadmap, and your recent activity. Ask a question or tap a quick prompt below.
            </p>
            {!geminiConfigured && (
              <p className="text-[11px] text-[#64748B]">
                Running in Local Demo Mentor mode (no live Gemini key configured). Responses still adapt directly to your saved progress.
              </p>
            )}
          </div>
        ) : (
          mentorMessages.map((msg: MentorMessage) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-[#4F46E5] text-white rounded-br-sm'
                      : 'bg-[#F5F7FF] text-[#1E1B4B] border border-[#E0E7FF] rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                  {!isUser && msg.suggestedAction && (
                    <div className="mt-2.5 pt-2 border-t border-[#E0E7FF]">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(msg.suggestedAction!.page, msg.suggestedAction!.topicId)
                        }
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#4338CA] border border-[#C7D2FE] hover:bg-[#EEF2FF]"
                      >
                        {msg.suggestedAction.label}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                <span className="mt-1 text-[10px] text-[#94A3B8] px-1">
                  {isUser
                    ? 'You'
                    : msg.mode === 'gemini'
                    ? 'CareerOS (Gemini)'
                    : 'CareerOS (Local Demo)'}{' '}
                  · {new Date(msg.timestampISO).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-[#4F46E5] px-2 py-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Thinking through your {ACADEMIC_LEVEL_LABELS[profile.academicLevel]} context...</span>
          </div>
        )}
      </div>

      {errorBanner && (
        <div
          role="status"
          className="mx-4 mb-2 px-3 py-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[11px] text-[#92400E]"
        >
          {errorBanner}
        </div>
      )}

      {/* Suggested Action Chips */}
      <div className="px-4 pt-2 pb-1 flex flex-wrap gap-1.5 border-t border-[#EEF2FF] bg-[#FAFBFF]">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={isSending}
            onClick={() => void onSendMessage(chip)}
            className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white text-[#4338CA] border border-[#C7D2FE] hover:bg-[#EEF2FF] disabled:opacity-50 transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-[#EEF2FF] flex items-center gap-2">
        <label htmlFor={`mentor-input-${variant}`} className="sr-only">
          Ask CareerOS Mentor
        </label>
        <input
          id={`mentor-input-${variant}`}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isSending}
          placeholder="Ask about topics, quizzes, or your plan..."
          className="flex-1 px-3.5 py-2 rounded-full border border-[#CBD5E1] bg-[#F8FAFF] text-xs sm:text-sm text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
        />
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          aria-label="Send message to CareerOS"
          className="p-2.5 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white hover:from-[#4338CA] hover:to-[#6D28D9] disabled:opacity-40 transition-all shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </section>
  );
};
