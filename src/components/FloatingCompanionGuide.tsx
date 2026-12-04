import React, { useState } from 'react';
import { HelpCircle, MessageCircle, RotateCcw, Sparkles, X } from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS, CAREER_PATHS } from '../data/careerContent';
import type { AppState, NavPage } from '../types';
import { CuteRobotAgent } from './CuteAgentIllustrations';

interface FloatingCompanionGuideProps {
  activePage: NavPage;
  state: AppState;
  desktopMentorMinimized: boolean;
  onOpenMentorWithPrompt: (prompt: string) => void;
  onOpenMentorPanel: () => void;
  onReplayWelcomeTour: () => void;
}

interface PageTipContent {
  heading: string;
  tip: string;
  suggestedPrompt: string;
}

function getContextualPageTip(activePage: NavPage, state: AppState): PageTipContent {
  const { profile } = state;
  const isFirstYear =
    profile.academicLevel === 'btech_1' ||
    profile.academicLevel === '12th_mpc' ||
    profile.experienceLevel === 'beginner';
  const branchText = profile.branch || 'your branch';
  const pathTitle = CAREER_PATHS[profile.selectedPathId]?.shortTitle || 'career exploration';

  switch (activePage) {
    case 'home':
      return {
        heading: 'Dashboard Guide',
        tip: isFirstYear
          ? `Start with "Today's Next Study Task" or open Career Explorer if you're still deciding. Everything fits in ${profile.dailyStudyMinutes} min/day.`
          : `Check today's priority task, track your ${pathTitle} roadmap progress, or ask me for project ideas anytime.`,
        suggestedPrompt: 'What should I do next today on CareerOS?',
      };
    case 'explorer':
      return {
        heading: 'Career Explorer Tip',
        tip: `Tap any ${branchText} role to see everyday work, beginner projects, and approximate salaries—or select 2 roles to compare them side by side!`,
        suggestedPrompt: `Which career path in ${branchText} would suit a ${ACADEMIC_LEVEL_LABELS[profile.academicLevel]} student like me?`,
      };
    case 'learn':
      return {
        heading: 'Course & Lesson Guide',
        tip: isFirstYear
          ? `Read the short summary first, try the small hands-on task, and take the quick quiz—no prior coding background needed.`
          : `Review key concepts, finish the practice task, and pass the verification quiz to mark this skill complete.`,
        suggestedPrompt: 'Explain my current topic in simple language with a real example.',
      };
    case 'roadmap':
      return {
        heading: 'Flowchart Guide',
        tip: `This flowchart shows Today, Tomorrow, your Short-Term Goals, and your ${pathTitle} target—updating live whenever you edit goals or your timetable.`,
        suggestedPrompt: 'Review my current goals and timetable flow.',
      };
    case 'planner':
      return {
        heading: 'Study Plan Guide',
        tip: `Your timetable balances active goals across your study days. Missed a day? Tap Rebalance anytime without losing completed progress.`,
        suggestedPrompt: "How should I approach today's study tasks efficiently?",
      };
    case 'goals':
      return {
        heading: 'Goals & Timeline Tip',
        tip: `Pick how many days or months you want for each short-term goal, and update or keep your long-term goal Undecided whenever you like.`,
        suggestedPrompt: 'Suggest realistic short-term goals and timelines for my current semester.',
      };
    case 'opportunities':
      return {
        heading: 'Opportunities Guide',
        tip: `Filter sample internships, hackathons, and workshops by your year and department, then bookmark ones you want deadline reminders for.`,
        suggestedPrompt: `What kind of hackathons or workshops should a ${ACADEMIC_LEVEL_LABELS[profile.academicLevel]} student try first?`,
      };
    case 'progress':
      return {
        heading: 'Progress Tracker Tip',
        tip: `See your flame streak history, completed study hours, quiz scores, and earned badges—steady daily effort beats cramming.`,
        suggestedPrompt: 'Give me an encouraging summary of my progress so far.',
      };
    case 'settings':
      return {
        heading: 'Profile & Settings Tip',
        tip: `Update your academic year, ${branchText} department, daily study minutes, or timezone here—your roadmap and timetable adapt automatically.`,
        suggestedPrompt: 'How should I choose a realistic daily study time and schedule?',
      };
    default:
      return {
        heading: 'CareerOS Guide',
        tip: `I'm right here whenever you want help understanding a topic, exploring careers, or planning your study schedule.`,
        suggestedPrompt: 'What should I explore first on CareerOS?',
      };
  }
}

export const FloatingCompanionGuide: React.FC<FloatingCompanionGuideProps> = ({
  activePage,
  state,
  desktopMentorMinimized,
  onOpenMentorWithPrompt,
  onOpenMentorPanel,
  onReplayWelcomeTour,
}) => {
  const [bubbleOpen, setBubbleOpen] = useState(false);

  // When on full Ask CareerOS page, the mascot is already centered inside the chat experience
  if (activePage === 'ask') {
    return null;
  }

  const tipData = getContextualPageTip(activePage, state);

  // Position cleanly so it never overlaps mobile bottom nav or open desktop Mentor sidebar
  const dockPositionClass = desktopMentorMinimized
    ? 'bottom-20 right-4 lg:bottom-6 lg:right-6'
    : 'bottom-20 right-4 lg:bottom-6 lg:right-6 xl:right-[23rem]';

  return (
    <div
      className={`fixed z-40 flex flex-col items-end gap-2.5 pointer-events-none ${dockPositionClass}`}
    >
      {bubbleOpen && (
        <div
          role="region"
          aria-label={tipData.heading}
          className="pointer-events-auto w-[min(320px,calc(100vw-2rem))] rounded-[24px] border border-white/95 bg-white/95 backdrop-blur-md shadow-[0_20px_48px_-14px_rgba(79,70,229,0.34)] p-4 space-y-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#E0F2FE] to-[#EDE9FE] border border-[#D8D3FE] flex items-center justify-center shrink-0">
                <CuteRobotAgent mood="speaking" className="w-9 h-9" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#1E1B4B] truncate">
                  {tipData.heading}
                </div>
                <div className="text-[11px] font-medium text-[#5B4DF0] truncate">
                  AI Career Companion
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setBubbleOpen(false)}
              aria-label="Minimize guide speech bubble"
              className="p-1.5 rounded-full text-[#64748B] hover:text-[#1E1B4B] hover:bg-[#F1F5F9] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-[#334155] leading-relaxed">{tipData.tip}</p>

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => {
                setBubbleOpen(false);
                onOpenMentorWithPrompt(tipData.suggestedPrompt);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-white bg-gradient-to-r from-[#6C5DF6] to-[#8B7FF9] hover:from-[#5B4DF0] hover:to-[#7C6AF6] shadow-xs whitespace-nowrap"
            >
              <Sparkles className="w-3 h-3" />
              <span>Ask Mentor About This</span>
            </button>

            {desktopMentorMinimized && (
              <button
                type="button"
                onClick={() => {
                  setBubbleOpen(false);
                  onOpenMentorPanel();
                }}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-[#5B4DF0] bg-[#EEF2FF] hover:bg-[#E0DCFF] border border-[#D8D3FE] whitespace-nowrap"
              >
                <MessageCircle className="w-3 h-3" />
                <span>Open Chat</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setBubbleOpen(false);
                onReplayWelcomeTour();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-medium text-[#475569] bg-[#F8FAFF] hover:bg-[#EEF2FF] border border-[#E2E8F0] whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Replay Tour</span>
            </button>
          </div>
        </div>
      )}

      {/* Compact Floating Mascot Trigger */}
      <button
        type="button"
        onClick={() => setBubbleOpen((open) => !open)}
        aria-label={bubbleOpen ? 'Hide AI guide tip' : 'Open AI guide tip'}
        aria-expanded={bubbleOpen}
        className="pointer-events-auto group flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border-2 border-[#D8D3FE] p-1.5 pr-3 shadow-[0_14px_30px_-8px_rgba(91,77,240,0.42)] hover:border-[#6C5DF6] hover:-translate-y-0.5 transition-all"
      >
        <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E0F2FE] via-[#EEF2FF] to-[#DDD6FE] flex items-center justify-center overflow-hidden shrink-0">
          <CuteRobotAgent mood={bubbleOpen ? 'speaking' : 'happy'} className="w-9 h-9" />
        </span>
        <span className="text-xs font-bold text-[#1E1B4B] flex items-center gap-1 whitespace-nowrap">
          <HelpCircle className="w-3.5 h-3.5 text-[#5B4DF0]" />
          <span>{bubbleOpen ? 'Hide Tip' : 'Guide'}</span>
        </span>
      </button>
    </div>
  );
};
