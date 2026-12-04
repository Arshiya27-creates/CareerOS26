import React, { useMemo } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Shield,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS, ACHIEVEMENTS, CAREER_PATHS } from '../data/careerContent';
import type { AppState, NavPage } from '../types';
import { getDefaultTimezone, getLocalDateStringInTimezone } from '../utils/streakEngine';
import { computeDerivedStats } from '../utils/storage';
import { isBranchFullPlanSupported } from '../utils/studyPlanner';

interface TrackProgressViewProps {
  state: AppState;
  onNavigate: (page: NavPage, topicId?: string) => void;
}

export const TrackProgressView: React.FC<TrackProgressViewProps> = ({ state, onNavigate }) => {
  const stats = computeDerivedStats(state);
  const {
    profile,
    stages,
    quizResults,
    activityDates,
    earnedAchievementIds,
    streak,
    shortTermGoals,
    dailyTasks,
    technicalEvents,
  } = state;
  const fullCsePlan = isBranchFullPlanSupported(profile);
  const tz = profile.timezone || getDefaultTimezone();
  const todayISO = getLocalDateStringInTimezone(tz);

  // Build current month calendar grid in user's timezone
  const calendarMonth = useMemo(() => {
    const [yearStr, monthStr] = todayISO.split('-');
    const year = Number(yearStr) || new Date().getFullYear();
    const month = Number(monthStr) || new Date().getMonth() + 1;
    const firstDay = new Date(Date.UTC(year, month - 1, 1));
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const startWeekday = firstDay.getUTCDay(); // 0=Sun..6=Sat
    const monthLabel = firstDay.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });

    const qualifyingSet = new Set(streak.qualifyingDates);
    const missedSet = new Set(streak.penalizedMissedDates);
    const activeSet = new Set(activityDates);

    const cells: {
      iso: string | null;
      dayNum: number | null;
      status: 'empty' | 'qualified' | 'missed' | 'active' | 'today' | 'default';
    }[] = [];

    for (let i = 0; i < startWeekday; i++) {
      cells.push({ iso: null, dayNum: null, status: 'empty' });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      let status: 'qualified' | 'missed' | 'active' | 'today' | 'default' = 'default';
      if (qualifyingSet.has(iso)) status = 'qualified';
      else if (missedSet.has(iso)) status = 'missed';
      else if (iso === todayISO) status = 'today';
      else if (activeSet.has(iso)) status = 'active';
      cells.push({ iso, dayNum: d, status });
    }

    return { monthLabel, cells };
  }, [todayISO, streak.qualifyingDates, streak.penalizedMissedDates, activityDates]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-2 shadow-[0_8px_24px_-18px_rgba(67,56,202,0.16)]">
        <div className="text-xs font-semibold text-[#4F46E5]">
          {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
          {profile.branch ? ` · ${profile.branch}` : ''} ·{' '}
          {(CAREER_PATHS[profile.selectedPathId] || CAREER_PATHS.undecided).title}
        </div>
        <h1 className="text-2xl font-bold text-[#1E1B4B]">Track Progress & Streak Ledger</h1>
        <p className="text-sm text-[#475569]">
          Every percentage, flame point, study minute, quiz score, and achievement reflects your saved real work.
        </p>
      </section>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-5 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
            <TrendingUp className="w-4 h-4" />
            Overall Completion
          </div>
          <div className="text-2xl font-bold text-[#1E1B4B] tabular-nums">
            {stats.progressPercent}%
          </div>
          <p className="text-xs text-[#64748B] tabular-nums">
            {fullCsePlan
              ? `${stats.completedTasksCount}/${stats.totalTasksCount} tasks · ${stats.completedTopics}/${stats.totalTopics} topics`
              : `${stats.completedTopics} of ${stats.totalTopics} topics completed`}
          </p>
        </div>

        <div className="careeros-surface rounded-3xl border border-[#FED7AA] bg-gradient-to-br from-[#FFF7ED] to-white p-5 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#EA580C]">
            <Flame className="w-4 h-4 fill-current" />
            Fire Streak Points
          </div>
          <div className="text-2xl font-bold text-[#9A3412] tabular-nums">
            🔥 {streak.flamePoints} pts
          </div>
          <p className="text-xs text-[#7C2D12] tabular-nums">
            Current run: {streak.consecutiveDays}d · Best: {streak.bestRunDays}d
          </p>
        </div>

        <div className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-5 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
            <Clock className="w-4 h-4" />
            Planned vs Actual Time
          </div>
          <div className="text-2xl font-bold text-[#1E1B4B] tabular-nums">
            {stats.actualStudyMinutesTotal} / {stats.plannedStudyMinutesTotal} min
          </div>
          <p className="text-xs text-[#64748B] tabular-nums">
            Total logged (incl. lessons): {stats.totalMinutesCompleted} min
          </p>
        </div>

        <div className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-5 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
            <Award className="w-4 h-4" />
            Quiz Performance
          </div>
          <div className="text-2xl font-bold text-[#1E1B4B] tabular-nums">
            {stats.averageQuizPercent !== null ? `${stats.averageQuizPercent}%` : '—'}
          </div>
          <p className="text-xs text-[#64748B] tabular-nums">
            {stats.totalQuizzesTaken === 0
              ? 'No quizzes submitted yet'
              : `Average across ${stats.totalQuizzesTaken} quiz${stats.totalQuizzesTaken > 1 ? 'zes' : ''}`}
          </p>
        </div>
      </div>

      {/* Fire Streak Rules & Calendar + Audit Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#1E1B4B] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#5B4DF0]" />
                <span>{calendarMonth.monthLabel} Study Calendar</span>
              </h2>
              <p className="text-xs text-[#64748B]">Timezone: {tz}</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-[#475569]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                Qualified (+1)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E]" />
                Missed (-10)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-[#64748B]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarMonth.cells.map((cell, idx) => {
              if (!cell.dayNum) {
                return <div key={`empty-${idx}`} className="h-9" />;
              }
              const style =
                cell.status === 'qualified'
                  ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46] font-bold'
                  : cell.status === 'missed'
                  ? 'bg-[#FFF1F2] border-[#FDA4AF] text-[#9F1239] font-semibold'
                  : cell.status === 'today'
                  ? 'bg-[#EEF2FF] border-[#5B4DF0] text-[#312E81] font-bold ring-2 ring-[#C7D2FE]'
                  : cell.status === 'active'
                  ? 'bg-[#F5F3FF] border-[#DDD6FE] text-[#4C1D95]'
                  : 'bg-[#F8FAFF] border-[#E2E8F0] text-[#64748B]';

              return (
                <div
                  key={cell.iso}
                  title={
                    cell.status === 'qualified'
                      ? `${cell.iso}: Qualifying study day (+1 pt)`
                      : cell.status === 'missed'
                      ? `${cell.iso}: Missed day ended (-10 pts)`
                      : cell.iso || ''
                  }
                  className={`h-9 rounded-xl border flex items-center justify-center text-xs tabular-nums ${style}`}
                >
                  {cell.dayNum}
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] text-xs text-[#9A3412] leading-relaxed">
            <strong>Streak Policy:</strong> Complete all scheduled tasks and pass their topic quizzes for the day to earn{' '}
            <strong>+1 flame point</strong>. Once an entire local calendar day in <strong>{tz}</strong> passes without completion,{' '}
            <strong>10 points</strong> are deducted (minimum 0) and your consecutive run resets—evaluated at most once per missed date.
          </div>
        </section>

        <section className="lg:col-span-6 careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#1E1B4B] flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#EA580C]" />
              <span>Streak Ledger & History</span>
            </h2>
            <span className="text-xs font-mono font-semibold text-[#64748B] tabular-nums">
              Started {streak.trackingStartDateISO}
            </span>
          </div>

          {streak.history.length === 0 ? (
            <div className="p-5 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-2">
              <p className="text-sm font-semibold text-[#1E1B4B]">
                No streak events recorded yet today
              </p>
              <p className="text-xs text-[#475569]">
                Your current day is active—no penalties ever occur before a calendar day ends. Complete today’s study plan tasks and quizzes to earn your first +1 flame point!
              </p>
              {fullCsePlan && (
                <button
                  type="button"
                  onClick={() => onNavigate('planner')}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-[#5B4DF0] text-white"
                >
                  Open Today’s Study Plan
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {streak.history.map((ev) => (
                <div
                  key={ev.id}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
                    ev.type === 'earned'
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                      : 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-bold tabular-nums">{ev.dateISO}</p>
                    <p className="opacity-90">{ev.note}</p>
                  </div>
                  <div className="text-right shrink-0 font-mono font-bold tabular-nums">
                    <div>{ev.pointsDelta > 0 ? `+${ev.pointsDelta}` : ev.pointsDelta} pts</div>
                    <div className="text-[11px] opacity-80">Bal: {ev.pointsAfter}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* CSE First-Year Goal Completion & Technical Events */}
      {shortTermGoals.length > 0 && (
        <section className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#1E1B4B] flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#5B4DF0]" />
                <span>Short-Term Academic Year Goals</span>
              </h2>
              <p className="text-xs text-[#64748B]">
                Goal progress computed from passed study tasks and logged technical events.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#4F46E5] tabular-nums">
              Technical Events Attended: {technicalEvents.length} / 3 target (min 2)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {shortTermGoals.map((g) => {
              const relatedTasks = dailyTasks.filter((t) => t.goalId === g.id);
              const doneTasks = relatedTasks.filter((t) => t.status === 'completed').length;
              const pct =
                g.category === 'tech_events'
                  ? Math.min(100, Math.round((technicalEvents.length / (g.targetCount || 3)) * 100))
                  : relatedTasks.length > 0
                  ? Math.round((doneTasks / relatedTasks.length) * 100)
                  : 0;

              return (
                <div key={g.id} className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1E1B4B] truncate">{g.title}</span>
                    {g.isSuggested ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF2FF] text-[#4338CA] shrink-0">
                        <Shield className="w-3 h-3" />
                        Suggested
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-[#E2E8F0] text-[#64748B] shrink-0">
                        Personal
                      </span>
                    )}
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#E0E7FF] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#5B4DF0] to-[#8B7FF9]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#64748B] tabular-nums">
                    <span>
                      {g.category === 'tech_events'
                        ? `${technicalEvents.length} of ${g.targetCount || 3} events logged`
                        : `${doneTasks} of ${relatedTasks.length} scheduled blocks done`}
                    </span>
                    <span className="font-mono font-bold text-[#4338CA]">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Charts: Stage Completion + Quiz Score History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          aria-labelledby="stage-chart-heading"
          className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4"
        >
          <h2 id="stage-chart-heading" className="text-base font-bold text-[#1E1B4B]">
            Roadmap Stage Completion
          </h2>
          <div className="space-y-4">
            {stages.map((stage) => {
              const total = stage.topics.length;
              const done = stage.topics.filter((t) => t.status === 'completed').length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              return (
                <div key={stage.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-semibold text-[#1E1B4B]">{stage.title}</span>
                    <span className="font-mono text-[#4F46E5] tabular-nums">
                      {done}/{total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-[#EEF2FF] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6] transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="quiz-chart-heading"
          className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="quiz-chart-heading" className="text-base font-bold text-[#1E1B4B]">
              Quiz Score History
            </h2>
            {quizResults.length > 0 && (
              <span className="text-xs text-[#64748B] tabular-nums">
                Latest {Math.min(quizResults.length, 6)} attempts
              </span>
            )}
          </div>

          {quizResults.length === 0 ? (
            <div className="p-5 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-2.5">
              <p className="text-sm font-semibold text-[#1E1B4B]">No quizzes submitted yet</p>
              <p className="text-xs text-[#475569]">
                Complete a study task quiz in Study Plan or open any topic in Learn to record your first score here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate(fullCsePlan ? 'planner' : 'learn')}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#4F46E5] text-white"
              >
                {fullCsePlan ? 'Go to Study Plan' : 'Go to Learn & Quizzes'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {quizResults.slice(0, 6).map((qr) => (
                <div key={qr.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#1E1B4B] truncate">
                      {qr.topicTitle}
                    </span>
                    <span className="font-mono text-[#4338CA] tabular-nums shrink-0">
                      {qr.score}/{qr.totalQuestions} ({qr.percentage}%) ·{' '}
                      {qr.passed === false ? 'Retry' : 'Passed'} ·{' '}
                      {new Date(qr.completedAtISO).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#EEF2FF] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        qr.passed === false ? 'bg-[#F59E0B]' : 'bg-[#6366F1]'
                      }`}
                      style={{ width: `${qr.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Achievements Grid */}
      <section
        aria-labelledby="ach-grid-heading"
        className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 id="ach-grid-heading" className="text-base font-bold text-[#1E1B4B]">
              Achievements
            </h2>
            <p className="text-xs text-[#64748B]">
              Unlocked strictly from completed activities, quizzes, and planning steps.
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-[#4F46E5] tabular-nums">
            {earnedAchievementIds.length} / {ACHIEVEMENTS.length} unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = earnedAchievementIds.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-2xl border transition-colors ${
                  unlocked
                    ? 'bg-[#F5F7FF] border-[#818CF8]'
                    : 'bg-[#FAFBFF] border-[#E2E8F0] opacity-80'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-semibold text-[#4F46E5]">
                    {ach.badgeLabel}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      unlocked ? 'text-[#065F46]' : 'text-[#64748B]'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Earned
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Locked
                      </>
                    )}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#1E1B4B]">{ach.title}</h3>
                <p className="text-xs text-[#475569] mt-1">
                  {unlocked ? ach.description : `How to earn: ${ach.criteriaText}`}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
