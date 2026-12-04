import React from 'react';
import {
  ArrowDown,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Flag,
  Target,
} from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS, CAREER_PATHS } from '../data/careerContent';
import type { AppState, CareerPathId, DailyStudyTask, NavPage } from '../types';
import {
  addDaysToISO,
  getDefaultTimezone,
  getLocalDateStringInTimezone,
  getWeekdayShortFromISO,
} from '../utils/streakEngine';
import { computeDerivedStats } from '../utils/storage';
import { formatGoalDurationLabel } from '../utils/studyPlanner';

interface RoadmapViewProps {
  state: AppState;
  onOpenTopicInLearn: (topicId: string) => void;
  onToggleSubtopic: (topicId: string, subtopicId: string) => void;
  onChangePath: (pathId: CareerPathId) => void;
  onOpenDiscovery: () => void;
  onNavigate: (page: NavPage, itemId?: string) => void;
  onStartTaskQuiz?: (task: DailyStudyTask) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  state,
  onOpenTopicInLearn,
  onNavigate,
  onStartTaskQuiz,
}) => {
  const { profile, dailyTasks, shortTermGoals } = state;
  const stats = computeDerivedStats(state);
  const pathMeta = CAREER_PATHS[profile.selectedPathId] || CAREER_PATHS.undecided;
  const isMpc = profile.academicLevel === '12th_mpc';

  const tz = profile.timezone || getDefaultTimezone();
  const todayISO = getLocalDateStringInTimezone(tz);
  const tomorrowISO = addDaysToISO(todayISO, 1);

  // Live timetable sequence derived directly from dailyTasks
  const sortedTasks = [...dailyTasks].sort((a, b) =>
    a.scheduledDateISO.localeCompare(b.scheduledDateISO)
  );
  const todayAndFutureTasks = sortedTasks.filter((t) => t.scheduledDateISO >= todayISO);
  const flowTasks = (todayAndFutureTasks.length > 0 ? todayAndFutureTasks : sortedTasks).slice(0, 4);

  // Live short-term goals sorted by target completion date
  const sortedGoals = [...shortTermGoals].sort((a, b) =>
    (a.targetDateISO || '').localeCompare(b.targetDateISO || '')
  );

  const getTaskStepLabel = (dateISO: string, index: number): string => {
    if (dateISO === todayISO) return 'Today';
    if (dateISO === tomorrowISO) return 'Tomorrow';
    if (dateISO < todayISO) return `Catch-up (${getWeekdayShortFromISO(dateISO)})`;
    return `Step ${index + 1} · ${getWeekdayShortFromISO(dateISO)}`;
  };

  const handleClickTaskNode = (task: DailyStudyTask) => {
    if (task.status !== 'completed' && onStartTaskQuiz) {
      onStartTaskQuiz(task);
      return;
    }
    onNavigate('planner');
  };

  const destinationLabel = profile.longTermGoalUndecided
    ? `Exploring ${profile.branch || 'Career'} Paths`
    : profile.careerGoal || pathMeta.title;

  return (
    <div className="space-y-5">
      {/* Compact Header */}
      <section className="careeros-surface careeros-glass rounded-[28px] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#5B4DF0]">
            {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
            {!isMpc && profile.branch ? ` · ${profile.branch}` : ''} · Live Flowchart
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E1B4B] tracking-tight">
            Study & Goal Flowchart
          </h1>
          <p className="text-xs text-[#475569] tabular-nums">
            Timetable: {profile.dailyStudyMinutes} min/day ({profile.preferredStudyDays.join(', ')}) · Updates automatically when goals or timetable change.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('goals')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#6C5DF6] to-[#8B7FF9] hover:from-[#5B4DF0] hover:to-[#7C6AF6] shadow-xs whitespace-nowrap"
          >
            <Target className="w-3.5 h-3.5" />
            <span>Update Goals</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#5B4DF0] bg-[#EEF2FF] hover:bg-[#E0DCFF] whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Edit Timetable</span>
          </button>
        </div>
      </section>

      {/* Main Flowchart Diagram */}
      <section
        aria-label="Interactive study and goal flowchart"
        className="careeros-surface careeros-glass rounded-[28px] p-5 sm:p-7 space-y-5"
      >
        {/* LAYER 1: TIMETABLE FLOW (TODAY -> TOMORROW -> UPCOMING) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#5B4DF0]">1. Daily Timetable Flow</span>
            <span className="text-[11px] text-[#64748B] tabular-nums">
              {stats.completedTasksCount}/{stats.totalTasksCount} tasks completed
            </span>
          </div>

          {flowTasks.length > 0 ? (
            <div className="flex flex-col lg:flex-row lg:items-stretch gap-2.5">
              {flowTasks.map((task, idx) => {
                const isDone = task.status === 'completed';
                const isToday = task.scheduledDateISO === todayISO;
                return (
                  <React.Fragment key={task.id}>
                    <button
                      type="button"
                      onClick={() => handleClickTaskNode(task)}
                      className={`flex-1 min-w-0 text-left rounded-2xl p-3.5 border-2 transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-2 ${
                        isDone
                          ? 'bg-[#ECFDF5]/80 border-[#A7F3D0]'
                          : isToday
                          ? 'bg-gradient-to-br from-[#EEF2FF] to-[#EDE9FE] border-[#6C5DF6] shadow-sm'
                          : 'bg-white/95 border-[#D8D3FE] hover:border-[#8B7FF9]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span className={isDone ? 'text-[#065F46]' : 'text-[#5B4DF0]'}>
                          {getTaskStepLabel(task.scheduledDateISO, idx)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#64748B] tabular-nums">
                          <Clock className="w-3 h-3" />
                          {task.estimatedMinutes}m
                        </span>
                      </div>

                      <div className="text-xs sm:text-sm font-bold text-[#1E1B4B] line-clamp-2 leading-snug">
                        {task.title}
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B] tabular-nums">
                        <span className="truncate">{task.scheduledDateISO}</span>
                        {isDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                        ) : (
                          <span className="font-semibold text-[#5B4DF0] shrink-0">
                            {isToday ? 'Start' : 'Planned'}
                          </span>
                        )}
                      </div>
                    </button>

                    {idx < flowTasks.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="flex items-center justify-center text-[#8B7FF9] shrink-0 py-0.5 lg:px-0.5"
                      >
                        <ArrowRight className="hidden lg:block w-5 h-5" />
                        <ArrowDown className="lg:hidden w-4 h-4" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          ) : stats.nextRecommendedTopic ? (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => onOpenTopicInLearn(stats.nextRecommendedTopic!.topic.id)}
                className="w-full max-w-md text-left rounded-2xl p-4 border-2 border-[#6C5DF6] bg-gradient-to-br from-[#EEF2FF] to-[#EDE9FE] space-y-1"
              >
                <div className="text-[11px] font-bold text-[#5B4DF0]">Next Session</div>
                <div className="text-sm font-bold text-[#1E1B4B]">
                  {stats.nextRecommendedTopic.topic.title}
                </div>
                <div className="text-xs text-[#64748B] tabular-nums">
                  {stats.nextRecommendedTopic.topic.estimatedMinutes} min · Click to open lesson
                </div>
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F8FAFF] border border-dashed border-[#C7D2FE] p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
              <span>No timetable tasks scheduled yet. Add a goal or task to build your flow.</span>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="px-3.5 py-1.5 rounded-full font-semibold text-white bg-[#5B4DF0]"
              >
                Open Study Plan
              </button>
            </div>
          )}
        </div>

        {/* CONNECTOR ARROW */}
        <div className="flex flex-col items-center justify-center gap-1 py-1" aria-hidden="true">
          <div className="w-0.5 h-5 bg-[#C7D2FE]" />
          <ArrowDown className="w-5 h-5 text-[#6C5DF6]" />
          <span className="text-[10px] font-semibold text-[#64748B]">Completes your</span>
        </div>

        {/* LAYER 2: SHORT-TERM GOALS FLOW */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#6D28D9]">2. Short-Term Goals</span>
            <span className="text-[11px] text-[#64748B] tabular-nums">
              {sortedGoals.length} active goal{sortedGoals.length === 1 ? '' : 's'}
            </span>
          </div>

          {sortedGoals.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {sortedGoals.map((goal) => {
                const goalTasks = dailyTasks.filter((t) => t.goalId === goal.id);
                const doneCount = goalTasks.filter((t) => t.status === 'completed').length;
                const pct =
                  goalTasks.length > 0 ? Math.round((doneCount / goalTasks.length) * 100) : 0;

                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => onNavigate('goals')}
                    className="text-left rounded-2xl bg-white/95 border-2 border-[#DDD8FE] hover:border-[#6C5DF6] p-3.5 space-y-2 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1 text-[#6D28D9]">
                        <Flag className="w-3 h-3" />
                        {formatGoalDurationLabel(goal)}
                      </span>
                      <span className="text-[#312E81] tabular-nums">{pct}%</span>
                    </div>

                    <div className="text-xs sm:text-sm font-bold text-[#1E1B4B] line-clamp-1">
                      {goal.title}
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-[#EEF2FF] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#6C5DF6] to-[#38BDF8]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F8FAFF] border border-dashed border-[#C7D2FE] p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
              <span>No short-term goals set right now.</span>
              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="px-3.5 py-1.5 rounded-full font-semibold text-white bg-[#5B4DF0]"
              >
                Add Short-Term Goal
              </button>
            </div>
          )}
        </div>

        {/* CONNECTOR ARROW */}
        <div className="flex flex-col items-center justify-center gap-1 py-1" aria-hidden="true">
          <div className="w-0.5 h-5 bg-[#C7D2FE]" />
          <ArrowDown className="w-5 h-5 text-[#6C5DF6]" />
          <span className="text-[10px] font-semibold text-[#64748B]">Leads to</span>
        </div>

        {/* LAYER 3: LONG-TERM CAREER DESTINATION NODE */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            className="w-full max-w-xl rounded-2xl border-2 border-[#8B7FF9] bg-gradient-to-r from-[#F4F7FF] via-[#EEF2FF] to-[#EDE9FE] p-4 flex flex-wrap items-center justify-between gap-3 hover:shadow-md transition-all text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-full bg-[#5B4DF0] text-white flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[#5B4DF0]">3. Long-Term Goal</div>
                <div className="text-sm sm:text-base font-extrabold text-[#1E1B4B] truncate">
                  {destinationLabel}
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B4DF0] whitespace-nowrap">
              <span>Explore Careers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </section>
    </div>
  );
};
