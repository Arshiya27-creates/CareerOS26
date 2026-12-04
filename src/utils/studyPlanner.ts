import {
  DEPARTMENT_CONFIGS,
  getCareerPathMilestoneBlueprint,
  type TaskBlueprint,
} from '../data/cseFirstYearData';
import {
  getAllBranchTaskBlueprints,
  getBranchHorizonPhases,
  getBranchTaskRotation,
  type AcademicYearPhase,
} from '../data/branchFirstYearData';
import { getExplorerProfileById } from '../data/careerExplorerData';
import type {
  AppState,
  DailyStudyTask,
  QuizQuestion,
  ShortTermGoal,
  StudentProfile,
  StudyCoachNote,
} from '../types';
import {
  addDaysToISO,
  getLocalDateStringInTimezone,
  getWeekdayShortFromISO,
} from './streakEngine';

export const WEEKDAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export function getDefaultAcademicYearEndISO(fromDate = new Date()): string {
  const year = fromDate.getFullYear();
  const month = fromDate.getMonth(); // 0-indexed; Aug(7)..Dec(11) -> May next year
  const targetYear = month >= 5 ? year + 1 : year;
  return `${targetYear}-05-31`;
}

export function isBranchFullPlanSupported(profile: StudentProfile): boolean {
  if (profile.academicLevel === '12th_mpc') return false;
  if (!profile.branch) return false;
  return Boolean(DEPARTMENT_CONFIGS[profile.branch]?.fullFirstYearPlanSupported);
}

export function computeTargetDateISOFromDuration(
  startDateISO: string,
  value: number,
  unit: 'days' | 'months'
): string {
  const safeValue = Math.max(1, Math.round(value || 1));
  if (unit === 'days') {
    return addDaysToISO(startDateISO, safeValue);
  }
  const [y, m, d] = startDateISO.split('-').map(Number);
  const totalMonths = (y || 2026) * 12 + ((m || 1) - 1) + safeValue;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth0 = totalMonths % 12;
  const maxDayInMonth = new Date(Date.UTC(targetYear, targetMonth0 + 1, 0)).getUTCDate();
  const targetDay = Math.min(d || 1, maxDayInMonth);
  return `${targetYear}-${String(targetMonth0 + 1).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
}

export function daysBetweenISO(fromISO: string, toISO: string): number {
  const [fy, fm, fd] = fromISO.split('-').map(Number);
  const [ty, tm, td] = toISO.split('-').map(Number);
  const fromUtc = Date.UTC(fy || 2026, (fm || 1) - 1, fd || 1);
  const toUtc = Date.UTC(ty || 2026, (tm || 1) - 1, td || 1);
  return Math.round((toUtc - fromUtc) / (1000 * 60 * 60 * 24));
}

export function formatGoalDurationLabel(goal: ShortTermGoal): string {
  if (goal.durationValue && goal.durationUnit) {
    const v = goal.durationValue;
    if (goal.durationUnit === 'days') {
      return `${v} ${v === 1 ? 'day' : 'days'}`;
    }
    return `${v} ${v === 1 ? 'month' : 'months'}`;
  }
  return `Target ${goal.targetDateISO}`;
}

function buildBlueprintsForCustomGoal(
  goal: ShortTermGoal,
  dailyBudget: number
): TaskBlueprint[] {
  const durationLabel = formatGoalDurationLabel(goal);
  const blockMinutes = Math.min(
    45,
    Math.max(25, Math.round((goal.estimatedWeeklyMinutes || 90) / 3))
  );
  const desc =
    goal.description ||
    `Focused practice toward completing "${goal.title}" within ${durationLabel}.`;

  return [
    {
      key: `goal-focus-${goal.id}-1`,
      title: `${goal.title}: Core Practice Session`,
      topic: goal.title,
      domainCategory: goal.category || 'custom',
      goalId: goal.id,
      goalLabel: goal.title,
      taskType: 'practice',
      baseMinutes: blockMinutes,
      instructionsBeginner: `${desc} Break this into one calm ${Math.min(blockMinutes, dailyBudget)}-minute practice block targeting your ${durationLabel} timeline.`,
      instructionsExploring: `${desc} Complete one focused exercise and save clear notes or code output toward your ${durationLabel} target.`,
      learningOutcome: `Build steady measurable momentum on "${goal.title}".`,
      completionCriterion: 'Finish this study block and pass the quick topic check.',
      quiz: [
        {
          id: `cgq-${goal.id}-1`,
          question: `What makes completing "${goal.title}" in ${durationLabel} realistic alongside college classes?`,
          options: [
            'Breaking it into consistent 25–45 minute sessions with clear done criteria',
            'Waiting until the final 24 hours before your target date',
            'Trying to study 8 hours without breaks on one random night',
            'Skipping small practice checks completely',
          ],
          correctIndex: 0,
          explanation: 'Consistent, right-sized blocks prevent burnout and keep your goal on schedule.',
        },
        {
          id: `cgq-${goal.id}-2`,
          question: 'When you finish a practice block for your goal, what locks in learning best?',
          options: [
            'Testing an example yourself and jotting down 1 takeaway or commit',
            'Closing everything immediately without verifying',
            'Ignoring anything that felt confusing',
            'Deleting your notes after reading once',
          ],
          correctIndex: 0,
          explanation: 'Active verification and brief notes build lasting recall.',
        },
        {
          id: `cgq-${goal.id}-3`,
          question: 'How should your personalized timetable handle busy exam or lab weeks?',
          options: [
            'Rebalance upcoming tasks calmly within your daily budget without guilt',
            'Abandon all your short-term goals',
            'Punish yourself with triple workload the next day',
            'Stop tracking progress completely',
          ],
          correctIndex: 0,
          explanation: 'Flexible rebalancing keeps momentum alive through busy semesters.',
        },
      ],
    },
    {
      key: `goal-milestone-${goal.id}-2`,
      title: `${goal.title}: Mini-Output & Check-In`,
      topic: `${goal.title} Milestone Check`,
      domainCategory: goal.category || 'custom',
      goalId: goal.id,
      goalLabel: goal.title,
      taskType: 'project',
      baseMinutes: Math.min(45, blockMinutes + 5),
      instructionsBeginner: `Review what you practiced so far for "${goal.title}" and create one tiny output (solved sheet, script, sketch, or summary) toward your ${durationLabel} target.`,
      instructionsExploring: `Ship a clean checkpoint artifact for "${goal.title}" and verify you are on track for ${goal.targetDateISO}.`,
      learningOutcome: `Turn practice on "${goal.title}" into tangible milestone progress.`,
      completionCriterion: 'Complete your mini-output and pass the milestone check.',
      quiz: [
        {
          id: `cgm-${goal.id}-1`,
          question: `Why create small checkpoints while working on "${goal.title}" (${durationLabel})?`,
          options: [
            'Checkpoints prove real progress early and reveal gaps while there is still time to adjust',
            'Checkpoints replace learning the core concepts',
            'Only final-year students need checkpoints',
            'Checkpoints slow down progress unnecessarily',
          ],
          correctIndex: 0,
          explanation: 'Early outputs catch blind spots and boost confidence.',
        },
        {
          id: `cgm-${goal.id}-2`,
          question: 'What counts as strong proof of finishing a short-term study milestone?',
          options: [
            'A working small exercise, diagram, solved set, or clean summary you can explain',
            'Skimming a video at 2x speed without trying anything',
            'Copying a template without reading it',
            'Leaving everything unverified',
          ],
          correctIndex: 0,
          explanation: 'Explainable, tested outputs prove real capability.',
        },
        {
          id: `cgm-${goal.id}-3`,
          question: 'If you finish a goal early ahead of its days/months target, what is best next?',
          options: [
            'Update or add your next short-term goal and let the timetable adapt smoothly',
            'Never set another goal',
            'Delete completed progress',
            'Reset your entire account',
          ],
          correctIndex: 0,
          explanation: 'You can update goals and timelines anytime inside Update Goals.',
        },
      ],
    },
  ];
}

interface WeightedGoalSlot {
  bp: TaskBlueprint;
  goalId: string;
  goalLabel: string;
  maxDateISO: string;
}

/**
 * Generates a personalized daily timetable built directly from the student's
 * chosen short-term goals (and each goal's days/months completion target) +
 * optional long-term career goal, strictly keeping daily scheduled minutes
 * <= profile.dailyStudyMinutes and preserving all already-completed tasks.
 */
export function buildOrRebalanceDailyPlan(
  profile: StudentProfile,
  goals: ShortTermGoal[],
  existingTasks: DailyStudyTask[]
): DailyStudyTask[] {
  const completedTasks = existingTasks.filter((t) => t.status === 'completed');
  const completedIds = new Set(completedTasks.map((t) => t.id));
  const preservedCustomPending = existingTasks.filter(
    (t) => t.isCustom && t.status !== 'completed'
  );

  // Branch & level guard: keep 12th MPC on its calm exploration track
  if (profile.academicLevel === '12th_mpc' || !profile.branch || !isBranchFullPlanSupported(profile)) {
    return [...completedTasks, ...preservedCustomPending].sort((a, b) =>
      a.scheduledDateISO.localeCompare(b.scheduledDateISO)
    );
  }

  const tz = profile.timezone || 'Asia/Kolkata';
  const todayISO = getLocalDateStringInTimezone(tz);
  const horizonEnd = profile.academicYearEndISO || getDefaultAcademicYearEndISO();
  const dailyBudget = Math.min(120, Math.max(45, profile.dailyStudyMinutes || 90));
  const preferredDays =
    profile.preferredStudyDays && profile.preferredStudyDays.length > 0
      ? new Set(profile.preferredStudyDays)
      : new Set(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);

  const isBeginner = profile.experienceLevel === 'beginner';
  const hasCareerPath =
    !profile.longTermGoalUndecided && profile.selectedPathId !== 'undecided';
  const explorerPath = hasCareerPath
    ? getExplorerProfileById(profile.selectedPathId)
    : undefined;

  if (goals.length === 0 && !hasCareerPath) {
    return [...completedTasks, ...preservedCustomPending].sort((a, b) =>
      a.scheduledDateISO.localeCompare(b.scheduledDateISO)
    );
  }

  const pathBlueprint = getCareerPathMilestoneBlueprint(
    hasCareerPath ? profile.selectedPathId : 'undecided'
  );

  const branchBlueprints = getBranchTaskRotation(profile.branch, pathBlueprint, []);
  const allBlueprints = [...branchBlueprints, ...getAllBranchTaskBlueprints()];

  // Build weighted blueprint queues per active goal based on its chosen days/months duration & priority
  const goalQueues: {
    goal: ShortTermGoal;
    weight: number;
    maxDateISO: string;
    blueprints: TaskBlueprint[];
    cursor: number;
  }[] = [];

  for (const goal of goals) {
    const matched = new Map<string, TaskBlueprint>();
    for (const bp of allBlueprints) {
      const sameGoalId = bp.goalId === goal.id;
      const sameDomain =
        goal.category !== 'custom' &&
        goal.category !== 'career_path' &&
        bp.domainCategory === goal.category;
      if (sameGoalId || sameDomain) {
        if (!matched.has(bp.key)) {
          matched.set(bp.key, bp);
        }
      }
    }

    const goalBps =
      matched.size > 0
        ? Array.from(matched.values())
        : buildBlueprintsForCustomGoal(goal, dailyBudget);

    const targetISO = goal.targetDateISO || horizonEnd;
    const daysLeft = Math.max(1, daysBetweenISO(todayISO, targetISO));
    let weight = 1;
    if (daysLeft <= 14) {
      weight = 4;
    } else if (daysLeft <= 35) {
      weight = 3;
    } else if (daysLeft <= 95) {
      weight = 2;
    } else if (goal.priority === 'high') {
      weight = 2;
    }
    if ((goal.estimatedWeeklyMinutes || 0) >= 150 && weight < 4) {
      weight += 1;
    }

    goalQueues.push({
      goal,
      weight,
      maxDateISO: targetISO >= todayISO ? targetISO : horizonEnd,
      blueprints: goalBps,
      cursor: 0,
    });
  }

  // Sort queues by earliest deadline / highest weight first
  goalQueues.sort((a, b) => {
    if (b.weight !== a.weight) return b.weight - a.weight;
    return a.maxDateISO.localeCompare(b.maxDateISO);
  });

  // Expand into an interleaved weighted slot pool
  const slots: WeightedGoalSlot[] = [];
  const maxWeight = goalQueues.reduce((mx, q) => Math.max(mx, q.weight), 1);
  for (let round = 0; round < maxWeight; round++) {
    for (const q of goalQueues) {
      if (round < q.weight) {
        const bp = q.blueprints[q.cursor % q.blueprints.length];
        q.cursor += 1;
        slots.push({
          bp,
          goalId: q.goal.id,
          goalLabel: q.goal.title,
          maxDateISO: q.maxDateISO,
        });
      }
    }
  }

  if (hasCareerPath) {
    slots.push({
      bp: pathBlueprint,
      goalId: 'goal-career-path',
      goalLabel: pathBlueprint.goalLabel,
      maxDateISO: horizonEnd,
    });
  }

  if (slots.length === 0) {
    return [...completedTasks, ...preservedCustomPending].sort((a, b) =>
      a.scheduledDateISO.localeCompare(b.scheduledDateISO)
    );
  }

  const latestGoalEnd = goals.reduce(
    (mx, g) => ((g.targetDateISO || '') > mx ? g.targetDateISO : mx),
    todayISO
  );
  const effectiveHorizonEnd =
    goals.length > 0
      ? hasCareerPath && latestGoalEnd < horizonEnd
        ? horizonEnd
        : latestGoalEnd
      : horizonEnd;

  const generated: DailyStudyTask[] = [...completedTasks, ...preservedCustomPending];

  const minutesByDate = new Map<string, number>();
  for (const t of generated) {
    minutesByDate.set(
      t.scheduledDateISO,
      (minutesByDate.get(t.scheduledDateISO) || 0) + t.estimatedMinutes
    );
  }

  let slotIdx = 0;
  // Plan across the next 28 calendar days (or up to effectiveHorizonEnd if shorter)
  for (let offset = 0; offset < 28; offset++) {
    const dateISO = addDaysToISO(todayISO, offset);
    if (dateISO > effectiveHorizonEnd) break;

    const weekday = getWeekdayShortFromISO(dateISO);
    const isStudyDay = preferredDays.has(weekday) || offset === 0;
    if (!isStudyDay) continue;

    let usedMinutes = minutesByDate.get(dateISO) || 0;
    const tasksAddedToday = generated.filter((t) => t.scheduledDateISO === dateISO).length;
    if (tasksAddedToday >= 2 || usedMinutes >= dailyBudget) continue;

    const eligibleSlots = slots.filter((s) => s.maxDateISO >= dateISO);
    const activePool = eligibleSlots.length > 0 ? eligibleSlots : slots;
    const usedGoalIdsToday = new Set<string>();

    let safetyCount = 0;
    while (safetyCount < 2 && usedMinutes < dailyBudget) {
      // Try to pick a goal not already scheduled earlier today if multiple goals are eligible
      let chosen = activePool[slotIdx % activePool.length];
      if (usedGoalIdsToday.has(chosen.goalId)) {
        const altOffset = activePool.findIndex((_, idx) => {
          const cand = activePool[(slotIdx + idx) % activePool.length];
          return !usedGoalIdsToday.has(cand.goalId);
        });
        if (altOffset > 0) {
          chosen = activePool[(slotIdx + altOffset) % activePool.length];
          slotIdx += altOffset;
        }
      }
      slotIdx += 1;
      safetyCount += 1;

      const remaining = dailyBudget - usedMinutes;
      if (remaining < 25) break;

      usedGoalIdsToday.add(chosen.goalId);
      const mins = Math.min(chosen.bp.baseMinutes, remaining);
      const taskId = `plan-${dateISO}-${chosen.bp.key}-${safetyCount}`;
      if (completedIds.has(taskId)) continue;

      const task: DailyStudyTask = {
        id: taskId,
        scheduledDateISO: dateISO,
        title: chosen.bp.title,
        topic: chosen.bp.topic,
        estimatedMinutes: mins,
        instructions: isBeginner
          ? chosen.bp.instructionsBeginner
          : chosen.bp.instructionsExploring,
        learningOutcome: chosen.bp.learningOutcome,
        completionCriterion: chosen.bp.completionCriterion,
        goalId: chosen.goalId,
        goalLabel: chosen.goalLabel,
        careerPathTag:
          chosen.bp.domainCategory === 'career_path'
            ? explorerPath?.shortTitle || 'Career Path'
            : undefined,
        domainCategory: chosen.bp.domainCategory,
        taskType: chosen.bp.taskType,
        status: 'pending',
        quizPassThreshold: 60,
        customQuizQuestions: chosen.bp.quiz,
      };

      generated.push(task);
      usedMinutes += mins;
      minutesByDate.set(dateISO, usedMinutes);
    }
  }

  return generated.sort((a, b) => a.scheduledDateISO.localeCompare(b.scheduledDateISO));
}

export function getQuizQuestionsForTask(task: DailyStudyTask): QuizQuestion[] {
  if (task.customQuizQuestions && task.customQuizQuestions.length >= 3) {
    return task.customQuizQuestions;
  }

  // Fallback by domain category across all branches
  const byCategory = getAllBranchTaskBlueprints().find(
    (b) => b.domainCategory === task.domainCategory
  );
  if (byCategory && byCategory.quiz.length >= 3) {
    return byCategory.quiz;
  }

  return [
    {
      id: `${task.id}-q1`,
      question: `What is the main focus of "${task.title}"?`,
      options: [
        task.learningOutcome || task.topic,
        'Skipping fundamentals without verifying concepts',
        'Memorizing syntax without testing examples',
        'Ignoring error handling completely',
      ],
      correctIndex: 0,
      explanation: `This session focuses on: ${task.learningOutcome || task.topic}.`,
    },
    {
      id: `${task.id}-q2`,
      question: 'Which approach verifies that you genuinely completed this study session?',
      options: [
        'Testing your work with concrete inputs/examples and checking your completion criterion',
        'Closing the tab immediately without practicing',
        'Guessing random answers',
        'Assuming code runs without testing',
      ],
      correctIndex: 0,
      explanation: 'Active verification and testing build lasting engineering judgment.',
    },
    {
      id: `${task.id}-q3`,
      question: 'How does steady 1–2 hour daily study help across your first BTech year?',
      options: [
        'Compounding small sessions prevents last-minute cramming and keeps room for college coursework',
        'It guarantees instant perfection in one day',
        'It replaces hands-on debugging',
        'It eliminates the need for projects',
      ],
      correctIndex: 0,
      explanation: 'Consistent daily practice builds durable fluency calmly over the academic year.',
    },
  ];
}

export function generateRuleBasedStudyCoach(state: AppState): StudyCoachNote {
  const { profile, dailyTasks, quizResults, streak } = state;
  const tz = profile.timezone || 'Asia/Kolkata';
  const todayISO = getLocalDateStringInTimezone(tz);
  const todayTasks = dailyTasks.filter((t) => t.scheduledDateISO === todayISO);
  const pendingToday = todayTasks.filter((t) => t.status !== 'completed');
  const overduePending = dailyTasks.filter(
    (t) => t.scheduledDateISO < todayISO && t.status !== 'completed'
  );
  const recentQuiz = quizResults[0];
  const explorerPath =
    !profile.longTermGoalUndecided && profile.selectedPathId !== 'undecided'
      ? getExplorerProfileById(profile.selectedPathId)
      : undefined;

  const isBeginner = profile.experienceLevel === 'beginner';

  let message = isBeginner
    ? `Welcome back, ${profile.name || 'Student'}! Every step in your first year is designed to be friendly and achievable within ${profile.dailyStudyMinutes} minutes.`
    : `Nice momentum, ${profile.name || 'Student'}! Since you already know a few basics, today’s blocks push slightly deeper into clean structure and edge-case thinking.`;

  if (streak.penalizedMissedDates.length > 0 && streak.consecutiveDays === 0) {
    message = `Glad you’re back today, ${profile.name || 'Student'}! Missing a day happens during busy college weeks—no guilt at all. Finishing today’s block starts rebuilding your flame streak right away.`;
  } else if (pendingToday.length === 0 && todayTasks.length > 0) {
    message = `Awesome work, ${profile.name || 'Student'}! You completed all scheduled study tasks for today and earned today’s qualifying day credit.`;
  }

  const whyTodayMatters =
    pendingToday.length > 0
      ? `Today focuses on "${pendingToday[0].title}" (${pendingToday[0].estimatedMinutes} min) — ${pendingToday[0].learningOutcome}${
          explorerPath ? ` This directly supports your long-term interest in ${explorerPath.shortTitle}.` : ''
        }`
      : 'Reviewing notes or exploring a role in Career Explorer keeps your weekly rhythm calm and clear.';

  let adaptationTip = `Your timetable stays capped at ${profile.dailyStudyMinutes} min/day across ${profile.preferredStudyDays.join(', ')}.`;
  if (recentQuiz && recentQuiz.percentage < 70) {
    adaptationTip = `Your latest quiz (${recentQuiz.topicTitle}: ${recentQuiz.percentage}%) suggests taking 10 extra minutes to trace examples before moving on—use Rebalance anytime.`;
  } else if (overduePending.length > 0) {
    adaptationTip = `You have ${overduePending.length} unfinished task(s) from earlier days. Click "Rebalance Upcoming Plan" to spread them calmly across your next study days without overload.`;
  }

  return {
    message,
    whyTodayMatters,
    adaptationTip,
    mode: 'rule_based',
    updatedAtISO: new Date().toISOString(),
  };
}

export type { AcademicYearPhase };

export function getCseFirstYearHorizonPhases(
  profile: StudentProfile,
  goals: ShortTermGoal[]
): AcademicYearPhase[] {
  return getBranchHorizonPhases(profile, goals);
}
