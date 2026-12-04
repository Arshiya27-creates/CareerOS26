import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  MessageCircle,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS } from '../data/careerContent';
import type { AppState, NavPage } from '../types';
import { CuteRobotAgent, type MascotMood } from './CuteAgentIllustrations';

interface MascotWelcomeModalProps {
  isOpen: boolean;
  state: AppState;
  onFinish: (startPage?: NavPage) => void;
  onSkip: () => void;
}

interface TourStep {
  id: string;
  title: string;
  mood: MascotMood;
  bubbles: string[];
  highlights?: {
    label: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
  tip?: string;
}

export const MascotWelcomeModal: React.FC<MascotWelcomeModalProps> = ({
  isOpen,
  state,
  onFinish,
  onSkip,
}) => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onSkip]);

  if (!isOpen) return null;

  const { profile } = state;
  const studentName = profile.name?.trim();
  const isFirstYearOrBeginner =
    profile.academicLevel === 'btech_1' ||
    profile.academicLevel === '12th_mpc' ||
    profile.experienceLevel === 'beginner';
  const branchText = profile.branch ? `${profile.branch} ` : '';
  const levelText = ACADEMIC_LEVEL_LABELS[profile.academicLevel];

  const steps: TourStep[] = [
    {
      id: 'welcome',
      title: 'Meet Your Personal AI Guide',
      mood: 'waving',
      bubbles: [
        `Hey there${studentName ? `, ${studentName}` : ''}! Welcome to CareerOS! I'm your little AI career companion. 💜`,
        `I'm here to help you discover your interests, explore ${branchText}career opportunities, find suitable courses and build your future step by step.`,
        `Don't worry if you're confused. I'll guide you throughout your journey!`,
      ],
      tip: isFirstYearOrBeginner
        ? `Tailored for ${levelText}: plain language, zero jargon, and calm daily steps.`
        : `Tailored for ${levelText}: structured projects, skills, and career roadmaps.`,
    },
    {
      id: 'explore-goals',
      title: 'Discover Paths & Set Goals',
      mood: 'speaking',
      bubbles: [
        `Not sure what career fits you yet? That's completely okay! Here are two great places to start:`,
      ],
      highlights: [
        {
          label: 'Career Explorer',
          detail:
            'Read beginner-friendly descriptions of roles matched to your branch, see real projects, and compare options side by side.',
          icon: Compass,
        },
        {
          label: 'Update Goals',
          detail:
            'Add short-term goals with your own timeline (days or months) and set or explore your long-term goal anytime.',
          icon: Target,
        },
      ],
    },
    {
      id: 'plan-learn',
      title: 'Your Daily Study Plan & Learning',
      mood: 'happy',
      bubbles: [
        `Once your goals are ready, CareerOS turns them into a realistic daily rhythm inside your ${profile.dailyStudyMinutes} min/day budget.`,
      ],
      highlights: [
        {
          label: 'Study Plan & Flowchart',
          detail:
            'Follow calm daily study sessions from your goal deadlines, and view everything in a live step-by-step flowchart.',
          icon: Calendar,
        },
        {
          label: 'Learn & Opportunities',
          detail:
            'Read clear topic summaries, test yourself with quick quizzes, and save workshops, hackathons, or internships.',
          icon: BookOpen,
        },
      ],
    },
    {
      id: 'mentor-ready',
      title: 'Ask Me Anything, Anytime!',
      mood: 'waving',
      bubbles: [
        `Whenever you feel stuck, open Ask CareerOS or tap my little icon in the corner for instant page tips.`,
        isFirstYearOrBeginner
          ? `No question is too basic—even "What is an API?" or "Where should I start today?" I'll explain everything in simple words.`
          : `Ask me for project ideas, internship preparation tips, technical concepts, or help adjusting your weekly roadmap.`,
      ],
      tip: `Recommended first stop: ${
        profile.longTermGoalUndecided
          ? 'Open Career Explorer to browse paths, or check your Home dashboard.'
          : 'Open Today’s Study Plan or start your next roadmap lesson.'
      }`,
    },
  ];

  const current = steps[stepIndex];
  const isLast = stepIndex === steps.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mascot-welcome-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B4B]/40 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-2xl rounded-[30px] border border-white/95 bg-gradient-to-br from-[#F7F9FF] via-[#FFFFFF] to-[#EFEBFF] shadow-[0_28px_70px_-18px_rgba(67,56,202,0.45)] overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 pt-5 pb-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#5B4DF0]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              Interactive Welcome Guide · {stepIndex + 1} of {steps.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip welcome introduction"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-[#64748B] hover:text-[#1E1B4B] hover:bg-[#EEF2FF] transition-colors"
          >
            <span>Skip</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Main Interactive Content */}
        <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
          {/* Mascot showcase */}
          <div className="sm:col-span-4 flex flex-col items-center justify-center py-2">
            <div className="relative rounded-3xl bg-gradient-to-b from-[#E0F2FE]/80 via-[#EEF2FF] to-[#EDE9FE] border border-white p-3 shadow-inner flex items-center justify-center">
              <CuteRobotAgent mood={current.mood} className="w-32 h-32 sm:w-36 sm:h-36" />
            </div>
          </div>

          {/* Interactive speech bubbles */}
          <div className="sm:col-span-8 space-y-3">
            <h2
              id="mascot-welcome-title"
              className="text-xl sm:text-2xl font-extrabold text-[#1E1B4B] tracking-tight"
            >
              {current.title}
            </h2>

            <div className="space-y-2.5">
              {current.bubbles.map((line, i) => (
                <div
                  key={`${current.id}-b-${i}`}
                  className="rounded-2xl rounded-tl-sm bg-white/95 border border-[#E0E7FF] px-4 py-2.5 text-xs sm:text-sm text-[#312E81] leading-relaxed shadow-xs"
                >
                  {line}
                </div>
              ))}
            </div>

            {current.highlights && (
              <div className="grid grid-cols-1 gap-2.5 pt-1">
                {current.highlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-2xl bg-[#F5F3FF]/85 border border-[#DDD8FE] px-3.5 py-2.5 flex items-start gap-3"
                    >
                      <span className="w-8 h-8 rounded-xl bg-white border border-[#D8D3FE] text-[#5B4DF0] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1E1B4B]">{item.label}</div>
                        <p className="text-[11px] sm:text-xs text-[#475569] leading-snug mt-0.5">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {current.tip && (
              <p className="text-xs font-medium text-[#5B4DF0] bg-[#EEF2FF]/80 border border-[#E0E7FF] rounded-xl px-3.5 py-2">
                {current.tip}
              </p>
            )}
          </div>
        </div>

        {/* Footer navigation */}
        <div className="px-6 py-4 bg-white/80 border-t border-[#E5E2FF] flex flex-wrap items-center justify-between gap-3">
          {/* Step dots */}
          <div className="flex items-center gap-1.5" aria-label="Tour steps">
            {steps.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-label={`Go to step ${idx + 1}: ${s.title}`}
                className={`h-2 rounded-full transition-all ${
                  idx === stepIndex
                    ? 'w-6 bg-[#5B4DF0]'
                    : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#475569] bg-white border border-[#E2E8F0] hover:bg-[#F8FAFF] whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}

            {!isLast ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#6C5DF6] to-[#8B7FF9] hover:from-[#5B4DF0] hover:to-[#7C6AF6] shadow-sm whitespace-nowrap"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onFinish('explorer')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#5B4DF0] bg-[#EEF2FF] hover:bg-[#E0DCFF] border border-[#D8D3FE] whitespace-nowrap"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Explore Careers</span>
                </button>
                <button
                  type="button"
                  onClick={() => onFinish()}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#6C5DF6] to-[#8B7FF9] hover:from-[#5B4DF0] hover:to-[#7C6AF6] shadow-sm whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Let's Get Started</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
