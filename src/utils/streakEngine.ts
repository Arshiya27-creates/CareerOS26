import type { DailyStudyTask, StreakEvent, StreakState } from '../types';

export function getDefaultTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  } catch {
    return 'Asia/Kolkata';
  }
}

export function getLocalDateStringInTimezone(
  timezone: string,
  date: Date = new Date()
): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || getDefaultTimezone(),
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = formatter.formatToParts(date);
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;
    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  } catch {
    // Fallback to local Date getters if timezone string is invalid
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToISO(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + days);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function getWeekdayShortFromISO(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return names[dt.getUTCDay()];
}

export function createInitialStreakState(timezone: string): StreakState {
  const todayISO = getLocalDateStringInTimezone(timezone);
  return {
    flamePoints: 0,
    consecutiveDays: 0,
    bestRunDays: 0,
    trackingStartDateISO: todayISO,
    qualifyingDates: [],
    penalizedMissedDates: [],
    history: [],
  };
}

export function computeConsecutiveRunEndingAt(
  qualifyingDates: string[],
  anchorISO: string
): number {
  const set = new Set(qualifyingDates);
  let cursor = anchorISO;
  let run = 0;
  while (set.has(cursor)) {
    run += 1;
    cursor = addDaysToISO(cursor, -1);
  }
  return run;
}

/**
 * Evaluates ended local calendar days strictly before `todayISO` in `timezone`.
 * Idempotent: each missed calendar day can deduct 10 points at most once.
 * Never penalizes the current day before it ends.
 */
export function evaluateMissedDaysAndStreak(
  streak: StreakState,
  timezone: string,
  now: Date = new Date()
): StreakState {
  const todayISO = getLocalDateStringInTimezone(timezone, now);
  const startISO = streak.trackingStartDateISO || todayISO;
  if (startISO >= todayISO) {
    return streak;
  }

  const qualifyingSet = new Set(streak.qualifyingDates);
  const penalizedSet = new Set(streak.penalizedMissedDates);
  let flamePoints = Math.max(0, streak.flamePoints);
  let consecutiveDays = streak.consecutiveDays;
  const newHistory: StreakEvent[] = [...streak.history];
  let mutated = false;

  // Iterate chronologically through ended dates: startISO .. yesterdayISO (max 365 days guard)
  let cursor = startISO;
  let guard = 0;
  while (cursor < todayISO && guard < 366) {
    if (!qualifyingSet.has(cursor) && !penalizedSet.has(cursor)) {
      flamePoints = Math.max(0, flamePoints - 10);
      consecutiveDays = 0;
      penalizedSet.add(cursor);
      newHistory.unshift({
        id: `streak-miss-${cursor}`,
        dateISO: cursor,
        type: 'missed_penalty',
        pointsDelta: -10,
        pointsAfter: flamePoints,
        note: `No qualifying completion recorded on ${cursor} (-10 pts, consecutive run reset).`,
      });
      mutated = true;
    }
    cursor = addDaysToISO(cursor, 1);
    guard += 1;
  }

  // Recompute consecutiveDays cleanly if yesterday or today was qualified and not penalized after
  const yesterdayISO = addDaysToISO(todayISO, -1);
  if (qualifyingSet.has(todayISO)) {
    consecutiveDays = computeConsecutiveRunEndingAt(streak.qualifyingDates, todayISO);
  } else if (qualifyingSet.has(yesterdayISO)) {
    consecutiveDays = computeConsecutiveRunEndingAt(streak.qualifyingDates, yesterdayISO);
  } else if (!mutated && consecutiveDays > 0) {
    consecutiveDays = 0;
    mutated = true;
  }

  if (!mutated && consecutiveDays === streak.consecutiveDays) {
    return streak;
  }

  return {
    ...streak,
    flamePoints,
    consecutiveDays,
    bestRunDays: Math.max(streak.bestRunDays, consecutiveDays),
    penalizedMissedDates: Array.from(penalizedSet).sort(),
    history: newHistory.slice(0, 90),
  };
}

/**
 * Checks whether all scheduled tasks on `targetDateISO` are now completed.
 * If yes, awards +1 flame point (once per date) and updates consecutive-day run.
 */
export function evaluateQualifyingCompletionForDate(
  streak: StreakState,
  dailyTasks: DailyStudyTask[],
  targetDateISO: string,
  timezone: string
): { nextStreak: StreakState; newlyQualified: boolean } {
  // First ensure past ended days are reconciled cleanly
  const reconciled = evaluateMissedDaysAndStreak(streak, timezone);
  const tasksForDay = dailyTasks.filter((t) => t.scheduledDateISO === targetDateISO);
  const allCompleteForDay =
    tasksForDay.length > 0 && tasksForDay.every((t) => t.status === 'completed');

  if (!allCompleteForDay || reconciled.qualifyingDates.includes(targetDateISO)) {
    return { nextStreak: reconciled, newlyQualified: false };
  }

  const nextQualifying = [...reconciled.qualifyingDates, targetDateISO].sort();
  const nextPoints = reconciled.flamePoints + 1;
  const todayISO = getLocalDateStringInTimezone(timezone);
  const anchorISO = nextQualifying.includes(todayISO) ? todayISO : targetDateISO;
  const nextRun = computeConsecutiveRunEndingAt(nextQualifying, anchorISO);

  const event: StreakEvent = {
    id: `streak-earn-${targetDateISO}`,
    dateISO: targetDateISO,
    type: 'earned',
    pointsDelta: 1,
    pointsAfter: nextPoints,
    note: `Completed all ${tasksForDay.length} scheduled study task${tasksForDay.length > 1 ? 's' : ''} + quiz on ${targetDateISO} (+1 pt).`,
  };

  return {
    newlyQualified: true,
    nextStreak: {
      ...reconciled,
      flamePoints: nextPoints,
      consecutiveDays: nextRun,
      bestRunDays: Math.max(reconciled.bestRunDays, nextRun),
      qualifyingDates: nextQualifying,
      history: [event, ...reconciled.history].slice(0, 90),
    },
  };
}
