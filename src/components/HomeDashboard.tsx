import React from 'react';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Calendar,
  Compass,
  Flame,
  Pencil,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  ACADEMIC_LEVEL_LABELS,
  ACHIEVEMENTS,
  CAREER_PATHS,
  SAMPLE_OPPORTUNITIES,
} from '../data/careerContent';
import { DEPARTMENT_CONFIGS } from '../data/cseFirstYearData';
import type { AppState, NavPage } from '../types';
import { getDefaultTimezone, getLocalDateStringInTimezone } from '../utils/streakEngine';
import { computeDerivedStats, isOpportunityExpired } from '../utils/storage';
import { isBranchFullPlanSupported } from '../utils/studyPlanner';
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
    case 'ece_embedded_iot':
    case 'mech_robotics_ev':
      return ['IOT', 'PWM', 'C++'];
    case 'mech_cad_design':
    case 'mech_thermal_mfg':
      return ['CAD', 'GD&T', 'FEA'];
    case 'civil_structural':
    case 'civil_bim_smartcity':
      return ['CAD', 'BIM', 'GIS'];
    case 'ece_vlsi':
      return ['RTL', 'HDL', 'SOC'];
    case 'eee_power_ev':
    case 'eee_automation':
      return ['EV', 'PLC', 'PWR'];
    case 'cybersecurity':
      return ['TLS', 'NET', 'SEC'];
    case 'cloud_devops':
      return ['CLI', 'CI', 'APP'];
    case 'backend':
      return ['API', 'SQL', 'GIT'];
    case 'qa_testing':
      return ['QA', 'TEST', 'CI'];
    case 'undecided':
      return ['C', 'JAVA', 'GIT'];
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
  const { profile, streak } = state;
  const stats = computeDerivedStats(state);
  const pathMeta = CAREER_PATHS[profile.selectedPathId] || CAREER_PATHS.undecided;
  const isMpc = profile.academicLevel === '12th_mpc';
  const fullCsePlan = isBranchFullPlanSupported(profile);
  const branchConfig = profile.branch ? DEPARTMENT_CONFIGS[profile.branch] : undefined;

  const tz = profile.timezone || getDefaultTimezone();
  const todayISO = getLocalDateStringInTimezone(tz);
  const todayPendingTask = state.dailyTasks.find(
    (t) => t.scheduledDateISO === todayISO && t.status !== 'completed'
  );

  const relevantOpportunities = SAMPLE_OPPORTUNITIES.filter(
    (o) =>
      !isOpportunityExpired(o.deadlineISO) &&
      o.eligibilityLevels.includes(profile.academicLevel) &&
      (!profile.branch || !o.relevantBranches || o.relevantBranches.includes(profile.branch))
  ).slice(0, 2);

  const unlockedAchievements = ACHIEVEMENTS.filter((a) =>
    state.earnedAchievementIds.includes(a.id)
  );
  const latestAchievement = unlockedAchievements[0] || null;

  const tomorrowTask = state.dailyTasks.find((t) => t.scheduledDateISO > todayISO) || null;
  const firstShortGoal = state.shortTermGoals[0] || null;

  const branchLabel = profile.branch || 'B.Tech';

  const heroSubtitle = isMpc
    ? `Exploring ${pathMeta.shortTitle} at a calm ${profile.studyDaysPerWeek}-day weekly pace.`
    : fullCsePlan
    ? profile.experienceLevel === 'beginner'
      ? `Your ${branchLabel} foundation plan fits cleanly inside ${profile.dailyStudyMinutes} min/day.`
      : `Building ${branchLabel} mastery + career projects in ${profile.dailyStudyMinutes} min/day.`
    : `Tailored for ${branchLabel} · Ready for your next step.`;

  const goalDisplayLabel = profile.longTermGoalUndecided
    ? `Exploring ${profile.branch || 'Engineering'} Paths (Undecided)`
    : profile.careerGoal || pathMeta.title;

  return (
    <div className="space-y-5">
      {/* Hero Banner + Cute AI Agent Mascot */}
      <section
        aria-label="Welcome and progress overview"
        className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        <div className="lg:col-span-9 relative overflow-hidden rounded-[28px] border border-white/90 bg-gradient-to-r from-white/85 via-[#E4ECFF]/90 to-[#C8C1FF]/85 backdrop-blur-md p-6 sm:p-7 shadow-[0_16px_40px_-20px_rgba(91,77,240,0.28)]">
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
            <div className="flex flex-wrap items-start justify-between gap-3">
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

              {/* Fire-Symbol Streak Readout */}
              <button
                type="button"
                onClick={() => onNavigate('progress')}
                aria-label={`Streak: ${streak.flamePoints} flame points, ${streak.consecutiveDays} consecutive days`}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/90 border border-white shadow-xs hover:bg-white transition-colors shrink-0"
              >
                <span className="w-7 h-7 rounded-full bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center">
                  <Flame className="w-4 h-4 fill-current" />
                </span>
                <div className="text-left leading-tight">
                  <div className="text-xs font-extrabold text-[#1E1B4B] tabular-nums">
                    🔥 {streak.flamePoints} pts
                  </div>
                  <div className="text-[11px] font-medium text-[#64748B] tabular-nums">
                    {streak.consecutiveDays}d streak
                  </div>
                </div>
              </button>
            </div>

            {/* Frosted Goal Pill + Dedicated Update Goals & Study Plan Triggers */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/85 backdrop-blur-sm border border-white shadow-xs max-w-full">
                <span className="w-6 h-6 rounded-full bg-[#EEF2FF] text-[#5B4DF0] flex items-center justify-center shrink-0">
                  <Target className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs sm:text-sm text-[#1E1B4B] truncate">
                  <strong className="font-bold">Long-Term Goal:</strong> {goalDisplayLabel}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('goals')}
                  aria-label="Update long-term and short-term goals"
                  className="p-1 rounded-full text-[#5B4DF0] hover:bg-[#EEF2FF] transition-colors shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/90 hover:bg-white border border-white text-xs font-semibold text-[#5B4DF0] shadow-xs whitespace-nowrap"
              >
                <Target className="w-3.5 h-3.5" />
                <span>Update Goals</span>
              </button>

              {!isMpc && (
                <button
                  type="button"
                  onClick={() => onNavigate('planner')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 hover:bg-white border border-white text-xs font-semibold text-[#312E81] shadow-xs whitespace-nowrap"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#5B4DF0]" />
                  <span>
                    {fullCsePlan
                      ? `Today's Study Plan (${stats.todayTasksCompleted}/${stats.todayTasksTotal})`
                      : 'Branch Study Plan'}
                  </span>
                </button>
              )}
            </div>

            {/* Frosted Progress Card */}
            <div className="rounded-2xl bg-white/75 backdrop-blur-sm border border-white/90 px-4 py-3 space-y-2 max-w-xl shadow-xs">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#1E1B4B]">
                <span>
                  {fullCsePlan
                    ? `${branchLabel} Progress (${stats.completedTasksCount}/${stats.totalTasksCount} tasks · ${stats.completedTopics}/${stats.totalTopics} topics)`
                    : `Your Learning Progress (${stats.completedTopics}/${stats.totalTopics} topics · ${streak.flamePoints} pts)`}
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
                todayPendingTask
                  ? `Help me start today's study task "${todayPendingTask.title}" (${todayPendingTask.estimatedMinutes} min).`
                  : stats.nextRecommendedTopic
                  ? `Explain "${stats.nextRecommendedTopic.topic.title}" simply and tell me how to start.`
                  : 'Review my roadmap and suggest what to explore next.'
              )
            }
            aria-label="Ask CareerOS AI companion"
            className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5DF6] rounded-full transition-transform hover:-translate-y-0.5"
          >
            <CuteRobotAgent
              mood="waving"
              className="w-28 h-28 sm:w-32 sm:h-32 lg:w-36 lg:h-36 drop-shadow-md"
            />
          </button>
        </div>
      </section>

      {/* Branch-Aware Notice for non-CSE BTech departments */}
      {!isMpc && !fullCsePlan && branchConfig && (
        <section className="rounded-[24px] border border-[#FDE68A] bg-[#FFFBEB]/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#92400E]">
              {branchConfig.displayName} · Branch-Aware Mode
            </p>
            <p className="text-xs text-[#78350F] leading-relaxed">
              {branchConfig.pendingNotice}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-white border border-[#FCD34D] text-[#92400E] whitespace-nowrap"
            >
              View Branch Options
            </button>
            <button
              type="button"
              onClick={() => onNavigate('explorer')}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#5B4DF0] text-white whitespace-nowrap"
            >
              Open Career Explorer
            </button>
          </div>
        </section>
      )}

      {/* Middle Row: Your Next Step + Your Career Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Your Next Step */}
        <section
          aria-labelledby="next-step-heading"
          className="careeros-surface careeros-glass lg:col-span-6 rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6C5DF6] to-[#8B7FF9] text-white flex items-center justify-center shadow-xs">
                <Zap className="w-3.5 h-3.5" />
              </span>
              <h2 id="next-step-heading" className="text-base font-bold text-[#1E1B4B]">
                {fullCsePlan && todayPendingTask ? 'Today’s Next Study Task' : 'Your Next Step'}
              </h2>
            </div>

            {fullCsePlan && (
              <span className="text-[11px] font-semibold text-[#5B4DF0] tabular-nums">
                Events: {stats.eventsLoggedCount}/2–3 target
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <NextStepLaptopVisual
              badges={getVisualBadgesForPath(profile.selectedPathId)}
              className="w-36 h-28 shrink-0"
            />
            <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
              {fullCsePlan && todayPendingTask ? (
                <>
                  <h3 className="text-base sm:text-lg font-bold text-[#1E1B4B] leading-snug">
                    {todayPendingTask.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-2">
                    {todayPendingTask.instructions}
                  </p>
                  <p className="text-[11px] font-medium text-[#5B4DF0] tabular-nums">
                    {todayPendingTask.estimatedMinutes} min · Pass {todayPendingTask.quizPassThreshold}% check to earn day credit
                  </p>
                </>
              ) : stats.nextRecommendedTopic ? (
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

              <div className="pt-1 flex flex-wrap justify-center sm:justify-start gap-2">
                {fullCsePlan && todayPendingTask ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('planner')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#6C5DF6] to-[#8B7FF9] hover:from-[#5B4DF0] hover:to-[#7C6AF6] shadow-[0_8px_20px_-8px_rgba(91,77,240,0.6)] transition-all whitespace-nowrap"
                  >
                    <span>Open Today’s Study Plan</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : stats.nextRecommendedTopic ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('learn', stats.nextRecommendedTopic?.topic.id)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#6C5DF6] to-[#8B7FF9] hover:from-[#5B4DF0] hover:to-[#7C6AF6] shadow-[0_8px_20px_-8px_rgba(91,77,240,0.6)] transition-all whitespace-nowrap"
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
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#6C5DF6] to-[#8B7FF9] whitespace-nowrap"
                  >
                    <span>View Progress</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {!isMpc && (
                  <button
                    type="button"
                    onClick={() => onNavigate('explorer')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#312E81] hover:bg-[#E0DCFF] transition-colors whitespace-nowrap"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#5B4DF0]" />
                    <span>Career Explorer</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Your Clear Live Flowchart Preview */}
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
                Study Flowchart
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B4DF0] hover:text-[#312E81] whitespace-nowrap"
            >
              <span>Open Flowchart</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Connected Minimal Flowchart Nodes */}
          <div className="flex flex-col sm:flex-row sm:items-stretch gap-2">
            {[
              {
                step: 'Today',
                title: todayPendingTask?.title || stats.nextRecommendedTopic?.topic.title || 'Today’s Task',
                page: 'roadmap' as NavPage,
                active: true,
              },
              {
                step: 'Tomorrow',
                title: tomorrowTask?.title || 'Next Session',
                page: 'roadmap' as NavPage,
                active: false,
              },
              {
                step: 'Goals',
                title: firstShortGoal
                  ? `${state.shortTermGoals.length} Short-Term Goal${state.shortTermGoals.length > 1 ? 's' : ''}`
                  : 'Add Goals',
                page: 'goals' as NavPage,
                active: false,
              },
              {
                step: 'Career',
                title: pathMeta.shortTitle,
                page: 'explorer' as NavPage,
                active: false,
              },
            ].map((node, idx, arr) => (
              <React.Fragment key={node.step}>
                <button
                  type="button"
                  onClick={() => onNavigate(node.page)}
                  className={`flex-1 min-w-0 text-left rounded-2xl p-3 border transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-1 ${
                    node.active
                      ? 'bg-[#EEF2FF] border-[#6C5DF6] shadow-xs'
                      : 'bg-white/95 border-[#DDD8FE] hover:border-[#8B7FF9]'
                  }`}
                >
                  <span className="text-[10px] font-bold text-[#5B4DF0]">{node.step}</span>
                  <span className="text-xs font-bold text-[#1E1B4B] line-clamp-2 leading-tight">
                    {node.title}
                  </span>
                </button>
                {idx < arr.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden sm:flex items-center justify-center text-[#8B7FF9] shrink-0"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
            <span>
              Syncs live with your goals & {profile.dailyStudyMinutes} min/day timetable
            </span>
            {fullCsePlan && (
              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="inline-flex items-center gap-1 font-semibold text-[#5B4DF0] hover:underline whitespace-nowrap"
              >
                <Trophy className="w-3 h-3" />
                <span>{state.shortTermGoals.length} goals · Update</span>
              </button>
            )}
          </div>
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
                          {opp.organization} · {opp.deadlineISO} ({opp.deadlineTimezone}) · Demo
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
                  Complete your first study task quiz or learning lesson to unlock an achievement badge.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
