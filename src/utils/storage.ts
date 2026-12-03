import {
  ACADEMIC_LEVEL_LABELS,
  ACHIEVEMENTS,
  buildRoadmapForProfile,
  CAREER_PATHS,
  SAMPLE_OPPORTUNITIES,
} from '../data/careerContent';
import type {
  AcademicLevel,
  AppState,
  CareerPathId,
  NotificationItem,
  RoadmapStage,
  RoadmapTopic,
  StudentProfile,
} from '../types';

export const STORAGE_KEY = 'careeros_state_v2';
export const CURRENT_SCHEMA_VERSION = 2;

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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
  return {
    name: '',
    academicLevel: '12th_mpc',
    branch: '',
    interests: [],
    familiarity: 'beginner',
    learningStyle: 'mixed',
    hasExistingGoal: false,
    careerGoal: '',
    selectedPathId: 'tech_explorer',
    completedPriorSkills: [],
    studyDaysPerWeek: 2,
    remindersEnabled: true,
    browserNotificationsEnabled: false,
    deadlineAlertDays: 14,
    highContrast: false,
    reducedMotion: false,
  };
}

export function createDefaultState(): AppState {
  const profile = createDefaultProfile();
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    onboardingComplete: false,
    onboardingStep: 0,
    profile,
    discoveryAnswers: {},
    stages: buildRoadmapForProfile(profile.academicLevel, profile.selectedPathId, []),
    reflections: {},
    quizResults: [],
    activityDates: [],
    savedOpportunityIds: [],
    appliedOpportunityIds: [],
    notifications: [],
    mentorMessages: [],
    earnedAchievementIds: [],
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
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== CURRENT_SCHEMA_VERSION) {
      return createDefaultState();
    }
    const defaults = createDefaultState();
    const profile: StudentProfile = {
      ...defaults.profile,
      ...(parsed.profile && typeof parsed.profile === 'object' ? parsed.profile : {}),
    };

    const validLevels: AcademicLevel[] = ['12th_mpc', 'btech_1', 'btech_2', 'btech_3'];
    if (!validLevels.includes(profile.academicLevel)) {
      profile.academicLevel = '12th_mpc';
    }
    if (!CAREER_PATHS[profile.selectedPathId as CareerPathId]) {
      profile.selectedPathId = profile.academicLevel === '12th_mpc' ? 'tech_explorer' : 'full_stack';
    }

    const stages =
      Array.isArray(parsed.stages) && parsed.stages.length > 0
        ? syncRoadmapUnlocks(parsed.stages)
        : buildRoadmapForProfile(profile.academicLevel, profile.selectedPathId, profile.completedPriorSkills);

    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      onboardingComplete: Boolean(parsed.onboardingComplete),
      onboardingStep: typeof parsed.onboardingStep === 'number' ? Math.max(0, parsed.onboardingStep) : 0,
      profile,
      discoveryAnswers:
        parsed.discoveryAnswers && typeof parsed.discoveryAnswers === 'object'
          ? parsed.discoveryAnswers
          : {},
      stages,
      reflections: parsed.reflections && typeof parsed.reflections === 'object' ? parsed.reflections : {},
      quizResults: Array.isArray(parsed.quizResults) ? parsed.quizResults : [],
      activityDates: Array.isArray(parsed.activityDates)
        ? Array.from(new Set(parsed.activityDates.filter((d) => typeof d === 'string'))).sort()
        : [],
      savedOpportunityIds: Array.isArray(parsed.savedOpportunityIds) ? parsed.savedOpportunityIds : [],
      appliedOpportunityIds: Array.isArray(parsed.appliedOpportunityIds) ? parsed.appliedOpportunityIds : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      mentorMessages: Array.isArray(parsed.mentorMessages) ? parsed.mentorMessages : [],
      earnedAchievementIds: Array.isArray(parsed.earnedAchievementIds) ? parsed.earnedAchievementIds : [],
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

export function recordActivityToday(existingDates: string[]): string[] {
  const today = getLocalDateString();
  if (existingDates.includes(today)) {
    return existingDates;
  }
  return [...existingDates, today].sort();
}

function getWeekStartISO(date: Date): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay(); // 0=Sun..6=Sat
  const diff = (day + 6) % 7; // Monday start
  copy.setDate(copy.getDate() - diff);
  return getLocalDateString(copy);
}

export interface DerivedStats {
  totalTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  quizDueTopics: number;
  progressPercent: number;
  totalMinutesCompleted: number;
  totalQuizzesTaken: number;
  averageQuizPercent: number | null;
  streakValue: number;
  streakUnitLabel: string;
  streakDetailText: string;
  activeDaysThisWeek: number;
  nextRecommendedTopic: { stageTitle: string; topic: RoadmapTopic } | null;
  lastCompletedTopic: RoadmapTopic | null;
}

export function computeDerivedStats(state: AppState): DerivedStats {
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

  const progressPercent = totalTopics > 0 ? Math.round((weightedSum / totalTopics) * 100) : 0;

  // Next recommended topic priority: quiz_due -> in_progress -> ready -> first incomplete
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

  // Compute calendar-date streak
  const uniqueDates = Array.from(new Set(state.activityDates)).sort();
  const today = new Date();
  const currentWeekStart = getWeekStartISO(today);

  const activeDaysThisWeek = uniqueDates.filter((d) => {
    const [y, m, day] = d.split('-').map(Number);
    return getWeekStartISO(new Date(y, (m || 1) - 1, day || 1)) === currentWeekStart;
  }).length;

  const isMpc = state.profile.academicLevel === '12th_mpc';
  const targetDays = Math.max(1, state.profile.studyDaysPerWeek || (isMpc ? 2 : 5));

  if (isMpc) {
    // Weekly cadence calculation: count how many distinct weeks meet target (or current week progress)
    const weekCounts = new Map<string, number>();
    for (const d of uniqueDates) {
      const [y, m, day] = d.split('-').map(Number);
      const wk = getWeekStartISO(new Date(y, (m || 1) - 1, day || 1));
      weekCounts.set(wk, (weekCounts.get(wk) || 0) + 1);
    }
    let steadyWeeks = 0;
    weekCounts.forEach((count) => {
      if (count >= targetDays) steadyWeeks += 1;
    });
    return {
      totalTopics,
      completedTopics,
      inProgressTopics,
      quizDueTopics,
      progressPercent,
      totalMinutesCompleted,
      totalQuizzesTaken,
      averageQuizPercent,
      streakValue: activeDaysThisWeek,
      streakUnitLabel: `of ${targetDays} study days this week`,
      streakDetailText:
        steadyWeeks > 0
          ? `${steadyWeeks} balanced ${steadyWeeks === 1 ? 'week' : 'weeks'} completed (${targetDays} days/week goal, no daily pressure).`
          : `Light ${targetDays}-day weekly pace designed around 12th MPC boards.`,
      activeDaysThisWeek,
      nextRecommendedTopic,
      lastCompletedTopic,
    };
  }

  // Daily consecutive streak for B.Tech students
  let dailyStreak = 0;
  if (uniqueDates.length > 0) {
    const dateSet = new Set(uniqueDates);
    const todayISO = getLocalDateString(today);
    const yesterdayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    const yesterdayISO = getLocalDateString(yesterdayDate);

    let cursor: Date | null = null;
    if (dateSet.has(todayISO)) {
      cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    } else if (dateSet.has(yesterdayISO)) {
      cursor = yesterdayDate;
    }

    while (cursor && dateSet.has(getLocalDateString(cursor))) {
      dailyStreak += 1;
      cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
    }
  }

  return {
    totalTopics,
    completedTopics,
    inProgressTopics,
    quizDueTopics,
    progressPercent,
    totalMinutesCompleted,
    totalQuizzesTaken,
    averageQuizPercent,
    streakValue: dailyStreak,
    streakUnitLabel: dailyStreak === 1 ? 'day active streak' : 'days active streak',
    streakDetailText: `${activeDaysThisWeek} active ${activeDaysThisWeek === 1 ? 'day' : 'days'} logged this week (goal: ${targetDays} days/week).`,
    activeDaysThisWeek,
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
    { id: 'first_topic', met: stats.completedTopics >= 1 },
    { id: 'quiz_starter', met: state.quizResults.length >= 1 },
    { id: 'high_scorer', met: hasHighQuiz },
    { id: 'stage_finisher', met: hasFullStage },
    { id: 'planner_pro', met: state.savedOpportunityIds.length >= 1 },
    { id: 'steady_learner', met: state.activityDates.length >= 3 },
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

  // Saved opportunity deadline notifications (only if reminders are enabled)
  if (state.profile.remindersEnabled) {
    const alertWindow = state.profile.deadlineAlertDays || 14;
    for (const oppId of state.savedOpportunityIds) {
      const opp = SAMPLE_OPPORTUNITIES.find((o) => o.id === oppId);
      if (!opp) continue;
      const daysLeft = daysUntilDeadline(opp.deadlineISO);
      if (daysLeft >= 0 && daysLeft <= alertWindow) {
        const notifId = `deadline-${opp.id}-${opp.deadlineISO}`;
        if (!existingNotifIds.has(notifId)) {
          existingNotifIds.add(notifId);
          newNotifications.unshift({
            id: notifId,
            title: `Saved Deadline in ${daysLeft === 0 ? 'Today' : `${daysLeft} days`}`,
            body: `${opp.title} (Demo sample deadline: ${opp.deadlineISO})`,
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

  return {
    earnedAchievementIds: Array.from(earned),
    notifications: newNotifications.slice(0, 25),
  };
}

export function buildWelcomeNotifications(profile: StudentProfile): NotificationItem[] {
  if (!profile.remindersEnabled) return [];
  const levelLabel = ACADEMIC_LEVEL_LABELS[profile.academicLevel];
  const pathTitle = CAREER_PATHS[profile.selectedPathId]?.title || 'your path';
  return [
    {
      id: 'welcome-setup',
      title: `Roadmap ready for ${levelLabel}`,
      body: `Your ${pathTitle} starter plan is saved locally. Open your first topic whenever you are ready.`,
      timestampISO: new Date().toISOString(),
      read: false,
      category: 'reminder',
      targetPage: 'roadmap',
    },
  ];
}
