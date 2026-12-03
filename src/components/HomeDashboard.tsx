import React from 'react';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Check,
  Compass,
  Lock,
  Pencil,
  Star,
  Target,
  Zap,
} from 'lucide-react';
import {
  ACADEMIC_LEVEL_LABELS,
  ACHIEVEMENTS,
  CAREER_PATHS,
  SAMPLE_OPPORTUNITIES,
} from '../data/careerContent';
import type { AppState, NavPage } from '../types';
import { computeDerivedStats, isOpportunityExpired } from '../utils/storage';
import {
  AchievementMedalVisual,
  CuteRobotAgent,
  NextStepLaptopVisual,
} from './CuteAgentIllustrations';

interface HomeDashboardProps {
  state: AppState;
  onNavigate: (page: NavPage, topicId?: string) => void;
  onToggleSaveOpportunity: (id: string) => void;
  onAskMentorPrompt: (prompt: string) => void;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getVisualBadgesForPath(pathId: AppState['profile']['selectedPathId']): string[] {
  switch (pathId) {
    case 'ai_ml':
    case 'data_science':
      return ['PY', 'ML', 'SQL'];
    case 'iot_robotics':
      return ['IOT', 'PWM', 'C++'];
    case 'cybersecurity':
      return ['TLS', 'NET', 'SEC'];
    case 'cloud_devops':
      return ['CLI', 'CI', 'APP'];
    case 'tech_explorer':
      return ['CSE', 'AI', 'IOT'];
    default:
      return ['HTML', 'CSS', 'JS'];
  }
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  state,
  onNavigate,
  onToggleSaveOpportunity,
  onAskMentorPrompt,
}) => {
  const { profile } = state;
  const stats = computeDerivedStats(state);
  const pathMeta = CAREER_PATHS[profile.selectedPathId];
  const isMpc = profile.academicLevel === '12th_mpc';

  const relevantOpportunities = SAMPLE_OPPORTUNITIES.filter(
    (o) => !isOpportunityExpired(o.deadlineISO) && o.eligibilityLevels.includes(profile.academicLevel)
  ).slice(0, 2);

  const unlockedAchievements = ACHIEVEMENTS.filter((a) =>
    state.earnedAchievementIds.includes(a.id)
  );
  const latestAchievement = unlockedAchievements[0] || null;

  // Flatten first 4 roadmap topics for the 4-node horizontal roadmap preview
  const roadmapPreviewTopics = state.stages.flatMap((s) => s.topics).slice(0, 4);

  const heroSubtitle = isMpc
    ? `Exploring ${pathMeta.shortTitle} at a calm ${profile.studyDaysPerWeek}-day weekly pace.`
    : 'Ready to take another step towards your dream career?';

  return (
    <div className="space-y-5">
      {/* Hero Banner + Cute AI Agent Mascot */}
      <section
        aria-label="Welcome and progress overview"
        className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        <div className="lg:col-span-9 relative overflow-hidden rounded-[28px] border border-white/90 bg-gradient-to-r from-white/85 via-[#E4ECFF]/90 to-[#C8C1FF]/85 backdrop-blur-md p-6 sm:p-7 shadow-[0_16px_40px_-20px_rgba(91,77,240,0.28)]">
          {/* Subtle decorative rising graph shapes matching screenshot */}
          <svg
            aria-hidden="true"
            viewBox="0 0 260 180"
            className="pointer-events-none absolute right-2 bottom-0 w-56 h-40 opacity-25 text-[#6C5DF6]"
            fill="none"
          >
            <rect x="64" y="108" width="28" height="68" rx="8" fill="currentColor" fillOpacity="0.25" />
            <rect x="112" y="76" width="28" height="100" rx="8" fill="currentColor" fillOpacity="0.32" />
            <rect x="160" y="46" width="28" height="130" rx="8" fill="currentColor" fillOpacity="0.4" />
            <path
              d="M36 122L98 84L142 94L214 26M214 26H182M214 26V58"
              stroke="currentColor"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="relative z-10 space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#5B4DF0] mb-1">
                {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
                {!isMpc && profile.branch ? ` · ${profile.branch}` : ''} · {pathMeta.shortTitle}
              </p>
              <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#1E1B4B] tracking-tight leading-tight">
                {getTimeGreeting()}, {profile.name || 'Student'}!
              </h1>
              <p className="mt-1 text-sm sm:text-base text-[#312E81]/85">{heroSubtitle}</p>
            </div>

            {/* Frosted Goal Pill */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/85 backdrop-blur-sm border border-white shadow-xs max-w-full">
              <span className="w-6 h-6 rounded-full bg-[#EEF2FF] text-[#5B4DF0] flex items-center justify-center shrink-0">
                <Target className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs sm:text-sm text-[#1E1B4B] truncate">
                <strong className="font-bold">Your Goal:</strong>{' '}
                {profile.careerGoal || pathMeta.title}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                aria-label="Edit your career goal"
                className="p-1 rounded-full text-[#5B4DF0] hover:bg-[#EEF2FF] transition-colors shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Frosted Progress Card */}
            <div className="rounded-2xl bg-white/75 backdrop-blur-sm border border-white/90 px-4 py-3 space-y-2 max-w-xl shadow-xs">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#1E1B4B]">
                <span>
                  Your Learning Progress ({stats.completedTopics}/{stats.totalTopics} topics ·{' '}
                  {stats.streakValue} {stats.streakUnitLabel})
                </span>
                <span className="font-mono font-bold text-[#312E81] tabular-nums">
                  {stats.progressPercent}%
                </span>
              </div>
              <div
                className="w-full h-2.5 bg-[#E0E7FF] rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={stats.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Your learning progress"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5B4DF0] via-[#7C6AF6] to-[#9F8FFA] transition-all duration-200"
                  style={{ width: `${stats.progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Cute Little AI Agent + Speech Bubble */}
        <div className="lg:col-span-3 flex lg:flex-col items-center justify-center gap-3 lg:gap-1">
          <div className="relative bg-white/95 backdrop-blur-sm border border-white rounded-2xl px-4 py-2.5 shadow-[0_12px_28px_-14px_rgba(91,77,240,0.3)] text-center max-w-[200px]">
            <p className="text-xs font-bold text-[#1E1B4B] leading-snug">
              Let’s build your future together!
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onAskMentorPrompt(
                stats.nextRecommendedTopic
                  ? `Explain "${stats.nextRecommendedTopic.topic.title}" simply and tell me how to start.`
                  : 'Review my roadmap and suggest what to explore next.'
              )
            }
            aria-label="Ask CareerOS AI companion"
            className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5DF6] rounded-full transition-transform hover:-translate-y-0.5"
          >
            <CuteRobotAgent className="w-28 h-28 sm:w-32 sm:h-32 lg:w-36 lg:h-36 drop-shadow-md" />
          </button>
        </div>
      </section>

      {/* Middle Row: Your Next Step + Your Career Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Your Next Step */}
        <section
          aria-labelledby="next-step-heading"
          className="careeros-surface careeros-glass lg:col-span-6 rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6C5DF6] to-[#8B7FF9] text-white flex items-center justify-center shadow-xs">
              <Zap className="w-3.5 h-3.5" />
            </span>
            <h2 id="next-step-heading" className="text-base font-bold text-[#1E1B4B]">
              Your Next Step
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <NextStepLaptopVisual
              badges={getVisualBadgesForPath(profile.selectedPathId)}
              className="w-36 h-28 shrink-0"
            />
            <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
              {stats.nextRecommendedTopic ? (
                <>
                  <h3 className="text-base sm:text-lg font-bold text-[#1E1B4B] leading-snug">
                    {stats.nextRecommendedTopic.topic.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-2">
                    {stats.nextRecommendedTopic.topic.description}
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-base sm:text-lg font-bold text-[#1E1B4B]">
                    All Roadmap Topics Complete!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569]">
                    Great job finishing your {pathMeta.shortTitle} track. Check your progress or explore another path.
                  </p>
                </>
              )}

              <div className="pt-1">
                {stats.nextRecommendedTopic ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('learn', stats.nextRecommendedTopic?.topic.id)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#6C5DF6] to-[#8B7FF9] hover:from-[#5B4DF0] hover:to-[#7C6AF6] shadow-[0_8px_20px_-8px_rgba(91,77,240,0.6)] transition-all"
                  >
                    <span>
                      {stats.nextRecommendedTopic.topic.status === 'quiz_due'
                        ? 'Take Topic Quiz'
                        : 'Start Learning'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('progress')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#6C5DF6] to-[#8B7FF9]"
                  >
                    <span>View Progress</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Your Career Roadmap */}
        <section
          aria-labelledby="roadmap-preview-heading"
          className="careeros-surface careeros-glass lg:col-span-6 rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#EEF2FF] text-[#6C5DF6] flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </span>
              <h2 id="roadmap-preview-heading" className="text-base font-bold text-[#1E1B4B]">
                Your Career Roadmap
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B4DF0] hover:text-[#312E81] whitespace-nowrap"
            >
              <span>View Full Roadmap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Horizontal 4-node connected timeline matching screenshot */}
          <div className="relative py-3">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute left-8 right-8 top-8 border-t-2 border-dashed border-[#C7C2FA]"
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
              {roadmapPreviewTopics.map((topic, idx) => {
                const isDone = topic.status === 'completed';
                const isCurrent =
                  topic.status === 'ready' ||
                  topic.status === 'in_progress' ||
                  topic.status === 'quiz_due';

                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => onNavigate('learn', topic.id)}
                    className="flex flex-col items-center text-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5DF6] rounded-2xl p-1"
                  >
                    <span
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold transition-transform group-hover:scale-105 ${
                        isDone
                          ? 'bg-gradient-to-br from-[#6C5DF6] to-[#8B7FF9] text-white shadow-sm'
                          : isCurrent
                          ? 'bg-gradient-to-br from-[#5B4DF0] to-[#7C6AF6] text-white ring-4 ring-[#E0DCFF]'
                          : 'bg-[#EEF1FA] text-[#64748B] border border-[#CBD5E1]'
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-4 h-4" />
                      ) : isCurrent ? (
                        idx + 1
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <span className="text-xs font-semibold text-[#1E1B4B] line-clamp-2 leading-snug">
                      {topic.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-[#64748B]">
            {pathMeta.title} · Educational guidance tailored for {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
          </p>
        </section>
      </div>

      {/* Bottom Row: Recommended Opportunities + Your Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recommended Opportunities */}
        <section
          aria-labelledby="home-opps-heading"
          className="careeros-surface careeros-glass lg:col-span-6 rounded-[26px] p-5 sm:p-6 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#EEF2FF] text-[#6C5DF6] flex items-center justify-center">
                <Briefcase className="w-3.5 h-3.5" />
              </span>
              <h2 id="home-opps-heading" className="text-base font-bold text-[#1E1B4B]">
                Recommended Opportunities
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B4DF0] hover:text-[#312E81] whitespace-nowrap"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {relevantOpportunities.length === 0 ? (
            <div className="rounded-2xl bg-white/80 border border-[#E0E7FF] p-4 text-xs text-[#475569]">
              No active sample opportunities match right now. Open Opportunities to view all demo programs.
            </div>
          ) : (
            <div className="space-y-2.5">
              {relevantOpportunities.slice(0, 1).map((opp) => {
                const saved = state.savedOpportunityIds.includes(opp.id);
                return (
                  <div
                    key={opp.id}
                    className="rounded-2xl bg-white/90 border border-[#E6E8FA] p-4 flex items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#EEF2FF] to-[#E0F2FE] border border-[#C7D2FE] flex items-center justify-center text-[#5B4DF0] font-bold text-sm shrink-0">
                        {opp.organization.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#1E1B4B] truncate">{opp.title}</h3>
                        <p className="text-xs text-[#64748B] truncate">
                          {opp.organization} · Demo Sample
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F1F5FF] text-[#4338CA] border border-[#E0E7FF]">
                            {opp.isRemote ? 'Remote' : opp.location}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F5F3FF] text-[#5B4DF0] border border-[#E0E7FF] capitalize">
                            {opp.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleSaveOpportunity(opp.id)}
                        aria-label={saved ? `Unsave ${opp.title}` : `Save ${opp.title}`}
                        className={`p-2 rounded-full border transition-colors ${
                          saved
                            ? 'bg-[#6C5DF6] text-white border-[#6C5DF6]'
                            : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#5B4DF0]'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('opportunities', opp.id)}
                        aria-label={`View ${opp.title}`}
                        className="p-2 rounded-full bg-[#EEF2FF] text-[#5B4DF0] hover:bg-[#E0DCFF] transition-colors"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Your Achievements */}
        <section
          aria-labelledby="home-ach-heading"
          className="careeros-surface careeros-glass lg:col-span-6 rounded-[26px] p-5 sm:p-6 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
                <Star className="w-3.5 h-3.5 fill-current" />
              </span>
              <h2 id="home-ach-heading" className="text-base font-bold text-[#1E1B4B]">
                Your Achievements
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B4DF0] hover:text-[#312E81] whitespace-nowrap"
            >
              <span>View All ({unlockedAchievements.length}/{ACHIEVEMENTS.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-[#F4F1FF] to-[#EEF2FF] border border-white p-4 flex items-center gap-4">
            <AchievementMedalVisual className="w-14 h-14 shrink-0" />
            {latestAchievement ? (
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#1E1B4B] truncate">
                  {latestAchievement.title}
                </h3>
                <p className="text-xs text-[#475569] mt-0.5 leading-snug">
                  {latestAchievement.description}
                </p>
              </div>
            ) : (
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#1E1B4B]">
                  First Milestone Awaits
                </h3>
                <p className="text-xs text-[#475569] mt-0.5 leading-snug">
                  Complete your first learning activity or quiz to unlock a real achievement badge.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
