import React from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Calendar,
  CheckCircle2,
  CircleDot,
  Clock,
  Compass,
  Lock,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import {
  ACADEMIC_LEVEL_LABELS,
  ACHIEVEMENTS,
  CAREER_PATHS,
  SAMPLE_OPPORTUNITIES,
} from '../data/careerContent';
import type { AppState, NavPage, TopicStatus } from '../types';
import { computeDerivedStats, isOpportunityExpired } from '../utils/storage';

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

function getStatusBadge(status: TopicStatus) {
  switch (status) {
    case 'completed':
      return {
        label: 'Completed',
        icon: CheckCircle2,
        cls: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
      };
    case 'quiz_due':
      return {
        label: 'Quiz due',
        icon: Sparkles,
        cls: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
      };
    case 'in_progress':
      return {
        label: 'In progress',
        icon: PlayCircle,
        cls: 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]',
      };
    case 'ready':
      return {
        label: 'Ready',
        icon: CircleDot,
        cls: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
      };
    default:
      return {
        label: 'Locked',
        icon: Lock,
        cls: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
      };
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
  const nextAchievement = ACHIEVEMENTS.find((a) => !state.earnedAchievementIds.includes(a.id));

  const motivationalLine = isMpc
    ? 'Small, curious steps twice a week build lasting confidence without crowding board prep.'
    : 'Consistent small milestones compound faster than cramming—focus on one clear topic today.';

  return (
    <div className="space-y-6">
      {/* Hero / Welcome Card */}
      <section
        aria-label="Welcome and progress overview"
        className="careeros-surface relative overflow-hidden rounded-3xl border border-[#E0E7FF] bg-gradient-to-br from-white via-[#F7F9FF] to-[#EFEAFF] p-6 sm:p-7 shadow-[0_12px_32px_-20px_rgba(79,70,229,0.22)]"
      >
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          <div className="xl:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4338CA]">
              <span>{ACADEMIC_LEVEL_LABELS[profile.academicLevel]}</span>
              {!isMpc && profile.branch && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{profile.branch}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{pathMeta.title}</span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B] tracking-tight">
                {getTimeGreeting()}, {profile.name || 'Student'}
              </h1>
              <p className="mt-1.5 text-sm sm:text-base text-[#334155] leading-relaxed max-w-2xl">
                {profile.careerGoal
                  ? `Goal: ${profile.careerGoal}`
                  : pathMeta.tagline}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#64748B]">{motivationalLine}</p>
            </div>

            {/* Real Progress + Cadence Strip */}
            <div className="pt-2 space-y-2.5 max-w-xl">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-semibold text-[#1E1B4B]">
                  Roadmap completion ({stats.completedTopics} of {stats.totalTopics} topics)
                </span>
                <span className="font-mono font-semibold text-[#4F46E5] tabular-nums">
                  {stats.progressPercent}%
                </span>
              </div>
              <div
                className="w-full h-2.5 bg-[#E0E7FF] rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={stats.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Overall roadmap completion"
              >
                <div
                  className="h-full bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6] rounded-full transition-all duration-200"
                  style={{ width: `${stats.progressPercent}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#475569] pt-1">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#6366F1]" />
                  <strong>{stats.streakValue}</strong> {stats.streakUnitLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#6366F1]" />
                  {stats.totalMinutesCompleted} min learned
                </span>
                {stats.averageQuizPercent !== null && (
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Award className="w-3.5 h-3.5 text-[#6366F1]" />
                    {stats.averageQuizPercent}% avg quiz
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="xl:col-span-4">
            <div className="rounded-2xl overflow-hidden border border-[#E0E7FF] bg-white/80">
              <img
                src="/src/assets/images/hero_career_companion_1796283426004.jpg"
                alt="CareerOS ascending pathway visual"
                referrerPolicy="no-referrer"
                className="w-full h-36 sm:h-40 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Core: Your Next Step + Your Career Roadmap Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Your Next Step */}
        <section
          aria-labelledby="next-step-heading"
          className="careeros-surface lg:col-span-5 rounded-3xl border border-[#E0E7FF] bg-white p-6 flex flex-col justify-between shadow-[0_8px_24px_-18px_rgba(67,56,202,0.16)]"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 id="next-step-heading" className="text-base font-bold text-[#1E1B4B]">
                Your Next Step
              </h2>
              {stats.nextRecommendedTopic && (
                <span className="text-xs font-medium text-[#4F46E5] tabular-nums">
                  ~{stats.nextRecommendedTopic.topic.estimatedMinutes} min
                </span>
              )}
            </div>

            {stats.nextRecommendedTopic ? (
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[#64748B]">
                  {stats.nextRecommendedTopic.stageTitle}
                </p>
                <h3 className="text-lg font-bold text-[#1E1B4B] leading-snug">
                  {stats.nextRecommendedTopic.topic.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {stats.nextRecommendedTopic.topic.description}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-[#1E1B4B]">
                  All roadmap topics complete!
                </h3>
                <p className="text-sm text-[#475569]">
                  You finished every topic in your current {pathMeta.shortTitle} roadmap. Review your progress or switch tracks anytime.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {stats.nextRecommendedTopic ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('learn', stats.nextRecommendedTopic?.topic.id)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:from-[#4338CA] hover:to-[#6D28D9] transition-all"
                >
                  <BookOpen className="w-4 h-4" />
                  {stats.nextRecommendedTopic.topic.status === 'quiz_due'
                    ? 'Take Topic Quiz'
                    : 'Start Activity'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskMentorPrompt(
                      `Explain "${stats.nextRecommendedTopic?.topic.title}" simply and tell me why it fits my ${ACADEMIC_LEVEL_LABELS[profile.academicLevel]} goal.`
                    )
                  }
                  className="px-4 py-2.5 rounded-full text-xs font-semibold text-[#4338CA] bg-[#EEF2FF] hover:bg-[#E0E7FF] transition-colors"
                >
                  Ask mentor first
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('progress')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA]"
              >
                View Track Progress
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        {/* Your Career Roadmap Preview */}
        <section
          aria-labelledby="roadmap-preview-heading"
          className="careeros-surface lg:col-span-7 rounded-3xl border border-[#E0E7FF] bg-white p-6 shadow-[0_8px_24px_-18px_rgba(67,56,202,0.16)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 id="roadmap-preview-heading" className="text-base font-bold text-[#1E1B4B]">
                Your Career Roadmap
              </h2>
              <p className="text-xs text-[#64748B]">
                {pathMeta.title} · Educational guidance (editable anytime)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:text-[#312E81] px-3 py-1.5 rounded-full bg-[#F5F7FF] hover:bg-[#EEF2FF]"
            >
              Full roadmap
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {state.stages.map((stage) => {
              const done = stage.topics.filter((t) => t.status === 'completed').length;
              return (
                <div key={stage.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#312E81]">{stage.title}</span>
                    <span className="text-[#64748B] tabular-nums">
                      {done}/{stage.topics.length} done
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {stage.topics.map((topic) => {
                      const badge = getStatusBadge(topic.status);
                      const Icon = badge.icon;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => onNavigate('learn', topic.id)}
                          className="text-left p-3 rounded-2xl border border-[#EEF2FF] bg-[#FAFBFF] hover:border-[#C7D2FE] hover:bg-white transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${badge.cls}`}
                            >
                              <Icon className="w-3 h-3" />
                              {badge.label}
                            </span>
                            <span className="text-[11px] text-[#64748B] tabular-nums">
                              {topic.estimatedMinutes}m
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#1E1B4B] line-clamp-1">
                            {topic.title}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Row: Recommended Demo Opportunities + Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recommended Opportunities */}
        <section
          aria-labelledby="home-opps-heading"
          className="careeros-surface lg:col-span-7 rounded-3xl border border-[#E0E7FF] bg-white p-6 shadow-[0_8px_24px_-18px_rgba(67,56,202,0.16)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 id="home-opps-heading" className="text-base font-bold text-[#1E1B4B]">
                Recommended Opportunities
              </h2>
              <p className="text-xs text-[#64748B]">
                Curated demo sample listings matched to {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:text-[#312E81] px-3 py-1.5 rounded-full bg-[#F5F7FF] hover:bg-[#EEF2FF]"
            >
              Browse all
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {relevantOpportunities.length === 0 ? (
            <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] text-sm text-[#475569]">
              No active sample opportunities match right now. Visit Opportunities to view all demo programs.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relevantOpportunities.map((opp) => {
                const saved = state.savedOpportunityIds.includes(opp.id);
                return (
                  <div
                    key={opp.id}
                    className="p-4 rounded-2xl border border-[#E0E7FF] bg-[#FAFBFF] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#4F46E5] font-medium">
                        <span className="capitalize">{opp.category} · Demo sample</span>
                        <button
                          type="button"
                          onClick={() => onToggleSaveOpportunity(opp.id)}
                          aria-label={saved ? `Unsave ${opp.title}` : `Save ${opp.title}`}
                          className={`p-1.5 rounded-full transition-colors ${
                            saved
                              ? 'bg-[#4F46E5] text-white'
                              : 'bg-white text-[#64748B] hover:text-[#4F46E5] border border-[#E2E8F0]'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h3 className="text-sm font-bold text-[#1E1B4B] leading-snug">
                        {opp.title}
                      </h3>
                      <p className="text-xs text-[#64748B]">{opp.organization}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EEF2FF] text-xs">
                      <span className="text-[#475569]">{opp.dateRangeLabel}</span>
                      <button
                        type="button"
                        onClick={() => onNavigate('opportunities')}
                        className="font-semibold text-[#4F46E5] hover:underline whitespace-nowrap"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Achievements & Activity */}
        <section
          aria-labelledby="home-ach-heading"
          className="careeros-surface lg:col-span-5 rounded-3xl border border-[#E0E7FF] bg-white p-6 shadow-[0_8px_24px_-18px_rgba(67,56,202,0.16)] flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 id="home-ach-heading" className="text-base font-bold text-[#1E1B4B]">
                Real Achievements
              </h2>
              <span className="text-xs font-mono font-semibold text-[#4F46E5] tabular-nums">
                {unlockedAchievements.length}/{ACHIEVEMENTS.length} earned
              </span>
            </div>

            {unlockedAchievements.length > 0 ? (
              <div className="space-y-2">
                {unlockedAchievements.slice(0, 2).map((ach) => (
                  <div
                    key={ach.id}
                    className="p-3 rounded-2xl bg-[#F5F7FF] border border-[#E0E7FF] flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1E1B4B]">{ach.title}</p>
                      <p className="text-xs text-[#475569]">{ach.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B4B]">
                  <Compass className="w-4 h-4 text-[#4F46E5]" />
                  No achievements unlocked yet
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Achievements are earned strictly from real completed lessons, quizzes, and planning actions—never pre-awarded.
                </p>
              </div>
            )}

            {nextAchievement && (
              <p className="text-xs text-[#64748B]">
                Next milestone: <strong className="text-[#312E81]">{nextAchievement.title}</strong> —{' '}
                {nextAchievement.criteriaText}.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="mt-4 w-full py-2.5 rounded-full text-xs font-semibold text-[#4338CA] bg-[#EEF2FF] hover:bg-[#E0E7FF] transition-colors"
          >
            Open Track Progress & Streaks
          </button>
        </section>
      </div>
    </div>
  );
};
