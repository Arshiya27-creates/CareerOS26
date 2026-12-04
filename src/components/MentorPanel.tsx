import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, Minus, Sparkles, Trash2 } from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS, CAREER_PATHS } from '../data/careerContent';
import type { AppState, MentorMessage, NavPage } from '../types';
import { computeDerivedStats } from '../utils/storage';
import { CuteRobotAgent } from './CuteAgentIllustrations';

interface MentorPanelProps {
  state: AppState;
  geminiConfigured: boolean;
  variant: 'sidebar' | 'full';
  activePage?: NavPage;
  pendingPrompt?: string | null;
  onConsumePendingPrompt?: () => void;
  onSendMessage: (text: string) => Promise<void>;
  onClearHistory: () => void;
  onNavigate: (page: NavPage, topicId?: string) => void;
  onMinimize?: () => void;
  isSending: boolean;
  errorBanner: string;
}

function getContextualQuickChips(activePage: NavPage | undefined, isFirstYearOrBeginner: boolean): string[] {
  const pageChip =
    activePage === 'explorer'
      ? 'Which career path fits me?'
      : activePage === 'learn'
      ? 'Explain this topic simply'
      : activePage === 'planner'
      ? "How should I start today's task?"
      : activePage === 'goals'
      ? 'Suggest realistic goal timelines'
      : activePage === 'opportunities'
      ? 'How do internships & hackathons work?'
      : activePage === 'roadmap'
      ? 'Review my roadmap'
      : null;

  const baseChips = isFirstYearOrBeginner
    ? [
        'What should I learn next?',
        'Explain tech terms simply',
        'Suggest a beginner project',
        'Which courses should I start?',
        'Show opportunities for me',
      ]
    : [
        'What should I learn next?',
        'Suggest an internship-ready project',
        'Quiz me on my last topic',
        'Show opportunities for me',
        'Review my roadmap',
      ];

  if (!pageChip) return baseChips;
  return [pageChip, ...baseChips.filter((c) => c !== pageChip)].slice(0, 5);
}

const WELCOME_TOPICS = [
  'Career options after B.Tech.',
  'Programming languages and technical skills.',
  'Internships and hackathons.',
  'Courses and certifications.',
  'Building projects & learning roadmaps.',
  'Future career opportunities.',
];

export const MentorPanel: React.FC<MentorPanelProps> = ({
  state,
  geminiConfigured,
  variant,
  activePage,
  pendingPrompt,
  onConsumePendingPrompt,
  onSendMessage,
  onClearHistory,
  onNavigate,
  onMinimize,
  isSending,
  errorBanner,
}) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const stats = computeDerivedStats(state);
  const { profile, mentorMessages } = state;

  const isFirstYearOrBeginner =
    profile.academicLevel === 'btech_1' ||
    profile.academicLevel === '12th_mpc' ||
    profile.experienceLevel === 'beginner';

  const quickChips = getContextualQuickChips(activePage, isFirstYearOrBeginner);

  useEffect(() => {
    if (pendingPrompt && onConsumePendingPrompt) {
      onConsumePendingPrompt();
      void onSendMessage(pendingPrompt);
    }
  }, [pendingPrompt, onConsumePendingPrompt, onSendMessage]);

  const lastMsgLen = mentorMessages[mentorMessages.length - 1]?.content.length ?? 0;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [mentorMessages.length, lastMsgLen, isSending]);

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
      className={`careeros-surface careeros-glass flex flex-col overflow-hidden ${
        isFull
          ? 'rounded-[28px] h-[calc(100dvh-11rem)] lg:h-[calc(100vh-7rem)] min-h-[420px]'
          : 'rounded-[26px] h-full'
      }`}
    >
      {/* Header with animated mascot */}
      <div className="shrink-0 px-4 py-3.5 bg-gradient-to-r from-[#F6F5FF] via-[#EFF6FF]/90 to-[#EDE9FE]/85 border-b border-[#E5E2FF] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E0F2FE] to-[#EDE9FE] border border-[#D8D3FE] flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
            <CuteRobotAgent mood={isSending ? 'thinking' : 'happy'} className="w-9 h-9" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#1E1B4B] truncate">CareerOS AI Mentor</h2>
            <p className="text-[11px] font-medium text-[#5B4DF0] flex items-center gap-1.5 truncate">
              {geminiConfigured ? (
                <span>Live Gemini Mentor</span>
              ) : (
                <span>Local Demo Mentor</span>
              )}
              <span aria-hidden="true">·</span>
              <span className="truncate">{ACADEMIC_LEVEL_LABELS[profile.academicLevel]}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {mentorMessages.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              title="Clear conversation"
              aria-label="Clear mentor conversation"
              className="p-1.5 rounded-full text-[#64748B] hover:text-[#B91C1C] hover:bg-white/80 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          {onMinimize && (
            <button
              type="button"
              onClick={onMinimize}
              title="Minimize mentor chat"
              aria-label="Minimize mentor chat"
              className="p-1.5 rounded-full text-[#64748B] hover:text-[#1E1B4B] hover:bg-white/80 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Context Summary Strip */}
      <div className="shrink-0 px-4 py-2 bg-[#FAF9FF]/90 border-b border-[#EEF0FF] text-[11px] text-[#475569] flex flex-wrap items-center justify-between gap-2">
        <span className="truncate">
          Track: <strong className="text-[#312E81]">{CAREER_PATHS[profile.selectedPathId].shortTitle}</strong>
          {profile.branch ? ` · ${profile.branch}` : ''}
        </span>
        <span className="tabular-nums shrink-0">
          {stats.completedTopics}/{stats.totalTopics} topics · {stats.progressPercent}%
        </span>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
        {mentorMessages.length === 0 ? (
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#F4F8FF] via-[#F2EFFF] to-[#ECE9FE]/80 border border-[#DDD8FE] space-y-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-white/90 border border-white p-1.5 shadow-xs shrink-0">
                <CuteRobotAgent
                  mood="waving"
                  className={isFull ? 'w-20 h-20 sm:w-24 sm:h-24' : 'w-16 h-16'}
                />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-sm sm:text-base font-extrabold text-[#1E1B4B] leading-snug">
                  Hi{profile.name ? ` ${profile.name}` : ''}! I'm your CareerOS mentor. 💜
                </p>
                <p className="text-[11px] sm:text-xs font-medium text-[#5B4DF0] leading-snug">
                  {isFirstYearOrBeginner
                    ? `Beginner-friendly mode active for ${ACADEMIC_LEVEL_LABELS[profile.academicLevel]}.`
                    : `Technical & career guidance active for ${ACADEMIC_LEVEL_LABELS[profile.academicLevel]}.`}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs sm:text-sm text-[#1E1B4B]">
              <p className="font-semibold">You can ask me about:</p>
              <ul className="space-y-1 text-xs text-[#312E81] pl-4 list-disc">
                {WELCOME_TOPICS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="text-xs font-semibold text-[#4338CA] pt-1">
                {isFirstYearOrBeginner
                  ? "No question is too basic. I'll explain everything in simple language!"
                  : 'Ask anything—from project architecture & APIs to internships and roadmaps!'}
              </p>
            </div>

            {!geminiConfigured && (
              <p className="text-[11px] text-[#5B6082]">
                Local Demo Mentor active—answers adapt directly to your saved progress.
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
                <div className={`flex items-end gap-2 max-w-[94%] ${isUser ? 'flex-row-reverse' : ''}`}>
                  {!isUser && (
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#E0F2FE] to-[#EDE9FE] border border-[#D8D3FE] flex items-center justify-center shrink-0 mb-0.5">
                      <CuteRobotAgent mood="happy" animate={false} className="w-6 h-6" />
                    </div>
                  )}
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-gradient-to-r from-[#6C5DF6] to-[#8B7FF9] text-white rounded-br-sm shadow-xs'
                        : 'bg-[#ECE9FE]/75 text-[#1E1B4B] border border-[#DDD8FE] rounded-bl-sm'
                    }`}
                  >
                    {msg.content}
                    {!isUser && msg.suggestedAction && (
                      <div className="mt-2.5 pt-2 border-t border-[#D8D3FE]">
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate(msg.suggestedAction!.page, msg.suggestedAction!.topicId)
                          }
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#5B4DF0] border border-[#C7C2FA] hover:bg-[#F5F3FF]"
                        >
                          {msg.suggestedAction.label}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <span className={`mt-1 text-[10px] text-[#94A3B8] ${isUser ? 'px-1' : 'pl-10'}`}>
                  {isUser
                    ? 'You'
                    : msg.mode === 'gemini'
                    ? 'CareerOS Mentor (Gemini)'
                    : 'CareerOS Mentor (Local Demo)'}{' '}
                  · {new Date(msg.timestampISO).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex items-end gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#E0F2FE] to-[#EDE9FE] border border-[#D8D3FE] flex items-center justify-center shrink-0">
              <CuteRobotAgent mood="thinking" className="w-6 h-6" />
            </div>
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl rounded-bl-sm bg-[#F5F3FF] border border-[#DDD8FE] px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#5B4DF0]"
            >
              <div className="flex items-center gap-1" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-[#6C5DF6] careeros-typing-dot" />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#7C6AF6] careeros-typing-dot"
                  style={{ animationDelay: '0.18s' }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] careeros-typing-dot"
                  style={{ animationDelay: '0.36s' }}
                />
              </div>
              <span className="font-medium">
                {isFirstYearOrBeginner
                  ? 'Preparing a simple step-by-step answer...'
                  : `Thinking through your ${ACADEMIC_LEVEL_LABELS[profile.academicLevel]} context...`}
              </span>
            </div>
          </div>
        )}
      </div>

      {errorBanner && (
        <div
          role="status"
          className="shrink-0 mx-4 mb-2 px-3 py-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[11px] text-[#92400E]"
        >
          {errorBanner}
        </div>
      )}

      {/* Contextual Conversation Starters */}
      <div className="shrink-0 px-4 pt-2 pb-1.5 flex flex-wrap gap-1.5 border-t border-[#EEF0FF] bg-white/75">
        {quickChips.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={isSending}
            onClick={() => void onSendMessage(chip)}
            className="px-3 py-1 rounded-full text-[11px] font-medium bg-white text-[#5B4DF0] border border-[#C7C2FA] hover:bg-[#F5F3FF] disabled:opacity-50 transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input Pill Bar */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 p-3 bg-white/90 border-t border-[#EEF0FF] flex items-center gap-2"
      >
        <label htmlFor={`mentor-input-${variant}`} className="sr-only">
          Ask CareerOS Mentor
        </label>
        <div className="flex-1 flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#D8D3FE] bg-[#F7F6FF] focus-within:ring-2 focus-within:ring-[#6C5DF6]">
          <Sparkles className="w-3.5 h-3.5 text-[#7C6AF6] shrink-0" />
          <input
            id={`mentor-input-${variant}`}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isSending}
            placeholder={
              isFirstYearOrBeginner
                ? 'Ask anything—no question is too basic...'
                : 'Ask me anything about skills, projects, or careers...'
            }
            className="flex-1 bg-transparent text-xs sm:text-sm text-[#1E1B4B] placeholder:text-[#7B809A] focus:outline-none py-1"
          />
        </div>
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          aria-label="Send message to CareerOS"
          className="w-9 h-9 rounded-full bg-gradient-to-br from-[#7C6AF6] to-[#5B4DF0] text-white flex items-center justify-center hover:from-[#6C5DF6] hover:to-[#4F46E5] disabled:opacity-40 transition-all shadow-sm shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </form>
    </section>
  );
};
