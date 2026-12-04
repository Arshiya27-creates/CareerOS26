import {
  ACADEMIC_LEVEL_LABELS,
  ACHIEVEMENTS,
  buildRoadmapForProfile,
  CAREER_PATHS,
  SAMPLE_OPPORTUNITIES,
} from '../data/careerContent';
import { createBranchSuggestedGoals } from '../data/branchFirstYearData';
import type {
  AcademicLevel,
  AppState,
  CareerPathId,
  DailyStudyTask,
  NotificationItem,
  RoadmapStage,
  RoadmapTopic,
  ShortTermGoal,
  StudentProfile,
} from '../types';
import {
  createInitialStreakState,
  evaluateMissedDaysAndStreak,
  getDefaultTimezone,
  getLocalDateStringInTimezone,
} from './streakEngine';
import {
  buildOrRebalanceDailyPlan,
  getDefaultAcademicYearEndISO,
  isBranchFullPlanSupported,
} from './studyPlanner';

export const STORAGE_KEY = 'careeros_state_v3';
export const LEGACY_STORAGE_KEY = 'careeros_state_v2';
export const CURRENT_SCHEMA_VERSION = 3;

export function getLocalDateString(date: Date = new Date(), timezone?: string): string {
  return getLocalDateStringInTimezone(timezone || getDefaultTimezone(), date);
}

export function isOpportunityExpired(deadlineISO: string, todayISO = getLocalDateString()): boolean {
  return deadlineISO < todayISO;
}

export function daysUntilDeadline(deadlineISO: string, todayISO = getLocalDateString()): number {
  const [dy, dm, dd] = deadlineISO.split('-').map(Number);
  const [ty, tm, td] = todayISO.split('-').map(Number);
  const target = new Date(dy, (dm || 1) - 1, dd || 1);
  const today = new Date(ty, (tm || 1) - 1, td || 1);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function createDefaultProfile(): StudentProfile {
  const tz = getDefaultTimezone();
  return {
    name: '',
    degreeProgram: 'BTech',
    academicLevel: 'btech_1',
    branch: 'CSE',
    interests: [],
    experienceLevel: 'beginner',
    familiarity: 'beginner',
    learningStyle: 'mixed',
    hasExistingGoal: false,
    careerGoal: '',
    selectedPathId: 'undecided',
    longTermGoalUndecided: true,
    completedPriorSkills: [],
    skillSelfRatings: {
      c_prog: 1,
      java: 1,
      git_github: 1,
      aptitude: 2,
      ai_tools: 2,
    },
    dailyStudyMinutes: 90,
    studyDaysPerWeek: 5,
    preferredStudyDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    preferredStudyTime: 'evening',
    timezone: tz,
    academicYearEndISO: getDefaultAcademicYearEndISO(),
    salaryGeography: 'India',
    remindersEnabled: true,
    reminderFrequency: 'daily',
    browserNotificationsEnabled: false,
    deadlineAlertDays: 14,
    highContrast: false,
    reducedMotion: false,
  };
}

export function ensureSuggestedGoals(
  profile: StudentProfile,
  existingGoals: ShortTermGoal[],
  goalsCustomized = false
): ShortTermGoal[] {
  const tz = profile.timezone || getDefaultTimezone();
  const todayISO = getLocalDateStringInTimezone(tz);
  const normalizedExisting = existingGoals.map((g) => ({
    ...g,
    isRequired: false,
    isSuggested: g.isSuggested ?? (g.isRequired ? true : false),
    startDateISO: g.startDateISO || todayISO,
    durationValue: g.durationValue ?? 6,
    durationUnit: g.durationUnit ?? 'months',
  }));

  if (goalsCustomized) {
    return normalizedExisting;
  }

  if (normalizedExisting.length === 0 && isBranchFullPlanSupported(profile) && profile.branch) {
    return createBranchSuggestedGoals(
      profile.branch,
      profile.academicYearEndISO || getDefaultAcademicYearEndISO(),
      todayISO
    );
  }

  return normalizedExisting;
}

export function ensureRequiredGoals(
  profile: StudentProfile,
  existingGoals: ShortTermGoal[],
  goalsCustomized = false
): ShortTermGoal[] {
  return ensureSuggestedGoals(profile, existingGoals, goalsCustomized);
}

export function createDefaultState(): AppState {
  const profile = createDefaultProfile();
  const shortTermGoals = ensureSuggestedGoals(profile, [], false);
  const dailyTasks = buildOrRebalanceDailyPlan(profile, shortTermGoals, []);
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    onboardingComplete: false,
    onboardingStep: 0,
    profile,
    discoveryAnswers: {},
    goalsCustomized: false,
    shortTermGoals,
    dailyTasks,
    technicalEvents: [],
    streak: createInitialStreakState(profile.timezone),
    stages: buildRoadmapForProfile(profile.academicLevel, profile.selectedPathId, []),
    reflections: {},
    quizResults: [],
    activityDates: [],
    savedOpportunityIds: [],
    opportunityReminderIds: [],
    appliedOpportunityIds: [],
    notifications: [],
    mentorMessages: [],
    earnedAchievementIds: [],
    hasSeenMascotIntro: false,
  };
}

export function syncRoadmapUnlocks(stages: RoadmapStage[]): RoadmapStage[] {
  let previousWasCompletedOrDue = true;
  return stages.map((stage) => {
    const updatedTopics = stage.topics.map((topic) => {
      let nextStatus = topic.status;
      if (previousWasCompletedOrDue && nextStatus === 'locked') {
        nextStatus = 'ready';
      }
      previousWasCompletedOrDue = nextStatus === 'completed' || nextStatus === 'quiz_due';
      return nextStatus === topic.status ? topic : { ...topic, status: nextStatus };
    });
    return { ...stage, topics: updatedTopics };
  });
}

export function loadAppState(): AppState {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createDefaultState();

    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') {
      return createDefaultState();
    }

    const defaults = createDefaultState();
    const rawProfile = (parsed.profile && typeof parsed.profile === 'object'
      ? parsed.profile
      : {}) as Partial<StudentProfile>;

    const profile: StudentProfile = {
      ...defaults.profile,
      ...rawProfile,
      timezone: rawProfile.timezone || defaults.profile.timezone,
      academicYearEndISO: rawProfile.academicYearEndISO || defaults.profile.academicYearEndISO,
      preferredStudyDays:
        Array.isArray(rawProfile.preferredStudyDays) && rawProfile.preferredStudyDays.length > 0
          ? rawProfile.preferredStudyDays
          : defaults.profile.preferredStudyDays,
      dailyStudyMinutes:
        typeof rawProfile.dailyStudyMinutes === 'number' && rawProfile.dailyStudyMinutes >= 45
          ? Math.min(180, rawProfile.dailyStudyMinutes)
          : defaults.profile.dailyStudyMinutes,
    };

    const validLevels: AcademicLevel[] = ['12th_mpc', 'btech_1', 'btech_2', 'btech_3', 'btech_4'];
    if (!validLevels.includes(profile.academicLevel)) {
      profile.academicLevel = 'btech_1';
    }
    profile.degreeProgram = profile.academicLevel === '12th_mpc' ? '12th_MPC' : 'BTech';

    if (!CAREER_PATHS[profile.selectedPathId as CareerPathId]) {
      profile.selectedPathId = profile.academicLevel === '12th_mpc' ? 'tech_explorer' : 'undecided';
    }
    if (typeof rawProfile.longTermGoalUndecided !== 'boolean') {
      profile.longTermGoalUndecided = profile.selectedPathId === 'undecided';
    }

    // Migrate experience level cleanly
    if (!rawProfile.experienceLevel) {
      profile.experienceLevel =
        rawProfile.familiarity && rawProfile.familiarity !== 'beginner'
          ? 'exploring'
          : 'beginner';
    }

    const goalsCustomized = Boolean(parsed.goalsCustomized);
    const shortTermGoals = ensureSuggestedGoals(
      profile,
      Array.isArray(parsed.shortTermGoals) ? parsed.shortTermGoals : [],
      goalsCustomized
    );

    const parsedTasks: DailyStudyTask[] = Array.isArray(parsed.dailyTasks)
      ? parsed.dailyTasks
      : [];
    const validGoalIds = new Set([
      ...shortTermGoals.map((g) => g.id),
      'goal-career-path',
      'custom',
    ]);
    const hasPendingForCurrentBranch = parsedTasks.some(
      (t) => !t.isCustom && t.status !== 'completed' && validGoalIds.has(t.goalId)
    );
    const hasStaleBranchPending = parsedTasks.some(
      (t) => !t.isCustom && t.status !== 'completed' && !validGoalIds.has(t.goalId)
    );

    const shouldRebuildTasks =
      isBranchFullPlanSupported(profile) &&
      (hasStaleBranchPending ||
        (!hasPendingForCurrentBranch &&
          (shortTermGoals.length > 0 ||
            (!profile.longTermGoalUndecided && profile.selectedPathId !== 'undecided'))));

    const dailyTasks = shouldRebuildTasks
      ? buildOrRebalanceDailyPlan(
          profile,
          shortTermGoals,
          parsedTasks.filter((t) => t.status === 'completed' || t.isCustom)
        )
      : parsedTasks.length > 0 || goalsCustomized
      ? parsedTasks
      : buildOrRebalanceDailyPlan(profile, shortTermGoals, []);

    const stages =
      Array.isArray(parsed.stages) && parsed.stages.length > 0
        ? syncRoadmapUnlocks(parsed.stages)
        : buildRoadmapForProfile(
            profile.academicLevel,
            profile.selectedPathId,
            profile.completedPriorSkills
          );

    const rawStreak =
      parsed.streak && typeof parsed.streak === 'object'
        ? parsed.streak
        : createInitialStreakState(profile.timezone);

    const evaluatedStreak = evaluateMissedDaysAndStreak(rawStreak, profile.timezone);

    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      onboardingComplete: Boolean(parsed.onboardingComplete),
      onboardingStep:
        typeof parsed.onboardingStep === 'number' ? Math.max(0, parsed.onboardingStep) : 0,
      profile,
      discoveryAnswers:
        parsed.discoveryAnswers && typeof parsed.discoveryAnswers === 'object'
          ? parsed.discoveryAnswers
          : {},
      goalsCustomized,
      shortTermGoals,
      dailyTasks,
      technicalEvents: Array.isArray(parsed.technicalEvents) ? parsed.technicalEvents : [],
      streak: evaluatedStreak,
      studyCoachNote: parsed.studyCoachNote,
      stages,
      reflections:
        parsed.reflections && typeof parsed.reflections === 'object' ? parsed.reflections : {},
      quizResults: Array.isArray(parsed.quizResults) ? parsed.quizResults : [],
      activityDates: Array.isArray(parsed.activityDates)
        ? Array.from(new Set(parsed.activityDates.filter((d) => typeof d === 'string'))).sort()
        : [],
      savedOpportunityIds: Array.isArray(parsed.savedOpportunityIds)
        ? parsed.savedOpportunityIds
        : [],
      opportunityReminderIds: Array.isArray(parsed.opportunityReminderIds)
        ? parsed.opportunityReminderIds
        : [],
      appliedOpportunityIds: Array.isArray(parsed.appliedOpportunityIds)
        ? parsed.appliedOpportunityIds
        : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      mentorMessages: Array.isArray(parsed.mentorMessages) ? parsed.mentorMessages : [],
      earnedAchievementIds: Array.isArray(parsed.earnedAchievementIds)
        ? parsed.earnedAchievementIds
        : [],
      hasSeenMascotIntro: Boolean(parsed.hasSeenMascotIntro),
    };
  } catch {
    return createDefaultState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota failures cleanly
  }
}

export function recordActivityToday(existingDates: string[], timezone?: string): string[] {
  const today = getLocalDateString(new Date(), timezone);
  if (existingDates.includes(today)) {
    return existingDates;
  }
  return [...existingDates, today].sort();
}

export interface DerivedStats {
  totalTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  quizDueTopics: number;
  progressPercent: number;
  totalMinutesCompleted: number;
  plannedStudyMinutesTotal: number;
  actualStudyMinutesTotal: number;
  totalTasksCount: number;
  completedTasksCount: number;
  todayTasksTotal: number;
  todayTasksCompleted: number;
  totalQuizzesTaken: number;
  averageQuizPercent: number | null;
  flamePoints: number;
  consecutiveDays: number;
  streakValue: number;
  streakUnitLabel: string;
  streakDetailText: string;
  activeDaysThisWeek: number;
  eventsLoggedCount: number;
  nextRecommendedTopic: { stageTitle: string; topic: RoadmapTopic } | null;
  lastCompletedTopic: RoadmapTopic | null;
}

export function computeDerivedStats(state: AppState): DerivedStats {
  const tz = state.profile.timezone || getDefaultTimezone();
  const todayISO = getLocalDateStringInTimezone(tz);

  const allTopics: { stageTitle: string; topic: RoadmapTopic }[] = [];
  for (const stage of state.stages) {
    for (const topic of stage.topics) {
      allTopics.push({ stageTitle: stage.title, topic });
    }
  }

  const totalTopics = allTopics.length;
  let completedTopics = 0;
  let inProgressTopics = 0;
  let quizDueTopics = 0;
  let weightedSum = 0;
  let totalMinutesCompleted = 0;
  let lastCompletedTopic: RoadmapTopic | null = null;

  for (const { topic } of allTopics) {
    if (topic.status === 'completed') {
      completedTopics += 1;
      weightedSum += 1;
      totalMinutesCompleted += topic.estimatedMinutes;
      lastCompletedTopic = topic;
    } else if (topic.status === 'quiz_due') {
      quizDueTopics += 1;
      weightedSum += 0.75;
      totalMinutesCompleted += Math.round(topic.estimatedMinutes * 0.75);
      lastCompletedTopic = topic;
    } else if (topic.status === 'in_progress') {
      inProgressTopics += 1;
      weightedSum += 0.35;
    }
  }

  // Daily study tasks stats
  const totalTasksCount = state.dailyTasks.length;
  const completedTasksList = state.dailyTasks.filter((t) => t.status === 'completed');
  const completedTasksCount = completedTasksList.length;
  const plannedStudyMinutesTotal = state.dailyTasks.reduce(
    (sum, t) => sum + t.estimatedMinutes,
    0
  );
  const actualStudyMinutesTotal = completedTasksList.reduce(
    (sum, t) => sum + (t.actualMinutesSpent || t.estimatedMinutes),
    0
  );
  const todayTasks = state.dailyTasks.filter((t) => t.scheduledDateISO === todayISO);
  const todayTasksTotal = todayTasks.length;
  const todayTasksCompleted = todayTasks.filter((t) => t.status === 'completed').length;

  // Combined progress percentage (incorporates daily study tasks when BTech planner is active, else roadmap topics)
  const roadmapPct = totalTopics > 0 ? (weightedSum / totalTopics) * 100 : 0;
  const plannerPct = totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 100 : 0;
  const progressPercent =
    totalTasksCount > 0 && isBranchFullPlanSupported(state.profile)
      ? Math.round(plannerPct * 0.65 + roadmapPct * 0.35)
      : Math.round(roadmapPct);

  const nextRecommendedTopic =
    allTopics.find((item) => item.topic.status === 'quiz_due') ||
    allTopics.find((item) => item.topic.status === 'in_progress') ||
    allTopics.find((item) => item.topic.status === 'ready') ||
    allTopics.find((item) => item.topic.status !== 'completed') ||
    null;

  const totalQuizzesTaken = state.quizResults.length;
  const averageQuizPercent =
    totalQuizzesTaken > 0
      ? Math.round(
          state.quizResults.reduce((sum, q) => sum + q.percentage, 0) / totalQuizzesTaken
        )
      : null;

  const flamePoints = state.streak?.flamePoints ?? 0;
  const consecutiveDays = state.streak?.consecutiveDays ?? 0;
  const activeDaysThisWeek = state.streak?.qualifyingDates.slice(-7).length || state.activityDates.slice(-7).length;

  const eventsLoggedCount = state.technicalEvents?.length || 0;

  return {
    totalTopics,
    completedTopics,
    inProgressTopics,
    quizDueTopics,
    progressPercent,
    totalMinutesCompleted: totalMinutesCompleted + actualStudyMinutesTotal,
    plannedStudyMinutesTotal,
    actualStudyMinutesTotal,
    totalTasksCount,
    completedTasksCount,
    todayTasksTotal,
    todayTasksCompleted,
    totalQuizzesTaken,
    averageQuizPercent,
    flamePoints,
    consecutiveDays,
    streakValue: flamePoints,
    streakUnitLabel: `pts · ${consecutiveDays}d run`,
    streakDetailText: `+1 pt per qualifying day · -10 pts & reset after an ended missed day (${tz}).`,
    activeDaysThisWeek,
    eventsLoggedCount,
    nextRecommendedTopic,
    lastCompletedTopic,
  };
}

export function evaluateAchievementsAndNotifications(state: AppState): {
  earnedAchievementIds: string[];
  notifications: NotificationItem[];
} {
  const earned = new Set(state.earnedAchievementIds);
  const newNotifications: NotificationItem[] = [...state.notifications];
  const existingNotifIds = new Set(newNotifications.map((n) => n.id));
  const nowISO = new Date().toISOString();

  const stats = computeDerivedStats(state);
  const hasFullStage = state.stages.some(
    (s) => s.topics.length > 0 && s.topics.every((t) => t.status === 'completed')
  );
  const hasUserMentorMsg = state.mentorMessages.some((m) => m.role === 'user');
  const hasHighQuiz = state.quizResults.some((q) => q.percentage >= 80);

  const checks: { id: string; met: boolean }[] = [
    { id: 'first_topic', met: stats.completedTopics >= 1 || stats.completedTasksCount >= 1 },
    { id: 'quiz_starter', met: state.quizResults.length >= 1 },
    { id: 'high_scorer', met: hasHighQuiz },
    { id: 'stage_finisher', met: hasFullStage },
    { id: 'planner_pro', met: state.savedOpportunityIds.length >= 1 },
    {
      id: 'steady_learner',
      met: state.activityDates.length >= 3 || (state.streak?.qualifyingDates.length || 0) >= 3,
    },
    { id: 'mentor_explorer', met: hasUserMentorMsg },
  ];

  for (const check of checks) {
    if (check.met && !earned.has(check.id)) {
      earned.add(check.id);
      const def = ACHIEVEMENTS.find((a) => a.id === check.id);
      const notifId = `ach-${check.id}`;
      if (def && state.profile.remindersEnabled && !existingNotifIds.has(notifId)) {
        existingNotifIds.add(notifId);
        newNotifications.unshift({
          id: notifId,
          title: `Achievement Unlocked: ${def.title}`,
          body: def.description,
          timestampISO: nowISO,
          read: false,
          category: 'achievement',
          targetPage: 'progress',
        });
      }
    }
  }

  // Opportunity deadline alerts (for saved or reminder-opted opportunities)
  if (state.profile.remindersEnabled && state.profile.reminderFrequency !== 'off') {
    const alertWindow = state.profile.deadlineAlertDays || 14;
    const trackedIds = Array.from(
      new Set([...state.savedOpportunityIds, ...(state.opportunityReminderIds || [])])
    );
    for (const oppId of trackedIds) {
      const opp = SAMPLE_OPPORTUNITIES.find((o) => o.id === oppId);
      if (!opp) continue;
      const daysLeft = daysUntilDeadline(opp.deadlineISO);
      if (daysLeft >= 0 && daysLeft <= alertWindow) {
        const notifId = `deadline-${opp.id}-${opp.deadlineISO}`;
        if (!existingNotifIds.has(notifId)) {
          existingNotifIds.add(notifId);
          newNotifications.unshift({
            id: notifId,
            title: `Reminder: ${opp.title} (${daysLeft === 0 ? 'Closes today' : `${daysLeft} days left`})`,
            body: `Demo deadline ${opp.deadlineISO} (${opp.deadlineTimezone}).`,
            timestampISO: nowISO,
            read: false,
            category: 'deadline',
            targetPage: 'opportunities',
            targetId: opp.id,
          });
        }
      }
    }
  }

  // Encouraging daily study reminder if today has pending scheduled tasks
  const tz = state.profile.timezone || getDefaultTimezone();
  const todayISO = getLocalDateStringInTimezone(tz);
  if (
    state.onboardingComplete &&
    state.profile.remindersEnabled &&
    state.profile.reminderFrequency === 'daily' &&
    stats.todayTasksTotal > 0 &&
    stats.todayTasksCompleted < stats.todayTasksTotal
  ) {
    const studyNotifId = `study-day-${todayISO}`;
    if (!existingNotifIds.has(studyNotifId)) {
      existingNotifIds.add(studyNotifId);
      newNotifications.unshift({
        id: studyNotifId,
        title: `Today's Study Plan Ready (${stats.todayTasksTotal - stats.todayTasksCompleted} left)`,
        body: `Complete today's planned tasks and quizzes to earn +1 flame point.`,
        timestampISO: nowISO,
        read: false,
        category: 'reminder',
        targetPage: 'planner',
      });
    }
  }

  return {
    earnedAchievementIds: Array.from(earned),
    notifications: newNotifications.slice(0, 30),
  };
}

export function buildWelcomeNotifications(profile: StudentProfile): NotificationItem[] {
  if (!profile.remindersEnabled || profile.reminderFrequency === 'off') return [];
  const levelLabel = ACADEMIC_LEVEL_LABELS[profile.academicLevel];
  const pathTitle = CAREER_PATHS[profile.selectedPathId]?.title || 'your exploration track';
  return [
    {
      id: 'welcome-setup',
      title: `Study Plan ready for ${levelLabel}${profile.branch ? ` (${profile.branch})` : ''}`,
      body: `Your ${profile.dailyStudyMinutes} min/day schedule (${pathTitle}) is saved locally.`,
      timestampISO: new Date().toISOString(),
      read: false,
      category: 'reminder',
      targetPage: 'planner',
    },
  ];
}
