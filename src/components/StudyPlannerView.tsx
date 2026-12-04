import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Edit3,
  Flame,
  MessageCircle,
  Plus,
  RefreshCw,
  Shield,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS, CAREER_PATHS } from '../data/careerContent';
import { DEPARTMENT_CONFIGS } from '../data/cseFirstYearData';
import type {
  AppState,
  DailyStudyTask,
  NavPage,
  ShortTermGoal,
  TechnicalEventLog,
} from '../types';
import {
  addDaysToISO,
  getDefaultTimezone,
  getLocalDateStringInTimezone,
} from '../utils/streakEngine';
import {
  computeTargetDateISOFromDuration,
  formatGoalDurationLabel,
  generateRuleBasedStudyCoach,
  getCseFirstYearHorizonPhases,
  isBranchFullPlanSupported,
  WEEKDAY_NAMES,
} from '../utils/studyPlanner';

interface StudyPlannerViewProps {
  state: AppState;
  geminiConfigured: boolean;
  onStartTaskQuiz: (task: DailyStudyTask) => void;
  onEditTask: (taskId: string, patch: Partial<DailyStudyTask>) => void;
  onDeleteCustomTask: (taskId: string) => void;
  onAddCustomTask: (task: DailyStudyTask) => void;
  onRebalancePlan: () => void;
  onUpdateScheduleSettings: (
    dailyMinutes: number,
    preferredDays: string[],
    rebalance: boolean
  ) => void;
  onAddCustomGoal: (goal: ShortTermGoal) => void;
  onUpdateGoal?: (goalId: string, patch: Partial<ShortTermGoal>) => void;
  onDeleteCustomGoal: (goalId: string) => void;
  onRestoreSuggestedGoals?: () => void;
  onLogTechnicalEvent: (ev: TechnicalEventLog) => void;
  onDeleteTechnicalEvent: (evId: string) => void;
  onRefreshAiCoach: () => Promise<void>;
  coachLoading: boolean;
  onNavigate: (page: NavPage) => void;
}

export const StudyPlannerView: React.FC<StudyPlannerViewProps> = ({
  state,
  geminiConfigured,
  onStartTaskQuiz,
  onEditTask,
  onDeleteCustomTask,
  onAddCustomTask,
  onRebalancePlan,
  onUpdateScheduleSettings,
  onAddCustomGoal,
  onDeleteCustomGoal,
  onRestoreSuggestedGoals,
  onLogTechnicalEvent,
  onDeleteTechnicalEvent,
  onRefreshAiCoach,
  coachLoading,
  onNavigate,
}) => {
  const { profile, shortTermGoals, dailyTasks, technicalEvents, streak } = state;
  const tz = profile.timezone || getDefaultTimezone();
  const todayISO = getLocalDateStringInTimezone(tz);
  const fullCseSupported = isBranchFullPlanSupported(profile);
  const branchConfig = profile.branch ? DEPARTMENT_CONFIGS[profile.branch] : undefined;

  const [selectedTab, setSelectedTab] = useState<'timetable' | 'goals' | 'horizon'>('timetable');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editDateDraft, setEditDateDraft] = useState('');
  const [editMinutesDraft, setEditMinutesDraft] = useState(35);

  // Add Custom Task state
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTopic, setNewTaskTopic] = useState('');
  const [newTaskMinutes, setNewTaskMinutes] = useState(30);
  const [newTaskDate, setNewTaskDate] = useState(todayISO);
  const [newTaskGoalId, setNewTaskGoalId] = useState(shortTermGoals[0]?.id || 'custom');
  const [taskError, setTaskError] = useState('');

  // Add Custom Goal state
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDesc, setGoalDesc] = useState('');
  const [goalDurationValue, setGoalDurationValue] = useState(30);
  const [goalDurationUnit, setGoalDurationUnit] = useState<'days' | 'months'>('days');
  const [goalPriority, setGoalPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [goalWeeklyHours, setGoalWeeklyHours] = useState(2);
  const [goalError, setGoalError] = useState('');

  // Log Technical Event state
  const [showEventForm, setShowEventForm] = useState(false);
  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState<TechnicalEventLog['eventType']>('hackathon');
  const [evDate, setEvDate] = useState(todayISO);
  const [evOrganizer, setEvOrganizer] = useState('');
  const [evTakeaway, setEvTakeaway] = useState('');
  const [evError, setEvError] = useState('');

  const [rebalanceBanner, setRebalanceBanner] = useState('');

  const activeCoach = state.studyCoachNote || generateRuleBasedStudyCoach(state);
  const horizonPhases = useMemo(
    () => getCseFirstYearHorizonPhases(profile, shortTermGoals),
    [profile, shortTermGoals]
  );

  // Branch-aware non-CSE safeguard: never silently show a CSE-only plan to ECE, EEE, Mech, Civil, CSM, or 12th MPC
  if (!fullCseSupported) {
    return (
      <div className="space-y-6">
        <section className="careeros-surface careeros-glass rounded-[28px] p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#EEF2FF] text-[#5B4DF0] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </span>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#5B4DF0]">
                Branch-Aware Study Planner · {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
                {profile.branch ? ` · ${profile.branch}` : ''}
              </div>
              <h1 className="text-2xl font-extrabold text-[#1E1B4B]">
                {branchConfig
                  ? `${branchConfig.displayName} Plan Coming Soon`
                  : 'Tailored Study Plan Availability'}
              </h1>
              <p className="text-sm text-[#334155] leading-relaxed max-w-2xl">
                {profile.academicLevel === '12th_mpc'
                  ? 'The full BTech CSE 1st-year timetable (C, Java, Git, aptitude, and technical events) is reserved for BTech CSE first-year students so 12th MPC learners keep a light exploration cadence.'
                  : branchConfig?.pendingNotice ||
                    'A dedicated foundation plan for your current academic year and department is not published yet. CareerOS never applies a CSE-only curriculum silently to other departments.'}
              </p>
            </div>
          </div>

          {branchConfig && (
            <div className="p-4 rounded-2xl bg-white/85 border border-[#E0E7FF] space-y-2">
              <h2 className="text-sm font-bold text-[#1E1B4B]">
                Recommended Next Steps for {branchConfig.shortLabel}
              </h2>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#475569]">
                {branchConfig.recommendedNextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('explorer')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#5B4DF0] to-[#7C6AF6]"
            >
              <Compass className="w-4 h-4" />
              Open Career Explorer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-white border border-[#C7D2FE] text-[#312E81]"
            >
              Browse Learn & Roadmap
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ask')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[#EEF2FF] text-[#4338CA]"
            >
              <MessageCircle className="w-4 h-4" />
              Ask CareerOS Mentor
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="text-xs font-semibold text-[#5B4DF0] hover:underline px-2"
            >
              Switch Branch / Year in Settings
            </button>
          </div>
        </section>
      </div>
    );
  }

  // Group tasks for Today, Overdue Catch-Up, and Upcoming 7 days
  const todayTasks = dailyTasks.filter((t) => t.scheduledDateISO === todayISO);
  const todayPlannedMinutes = todayTasks.reduce((sum, t) => sum + t.estimatedMinutes, 0);
  const todayCompletedCount = todayTasks.filter((t) => t.status === 'completed').length;

  const overduePendingTasks = dailyTasks.filter(
    (t) => t.scheduledDateISO < todayISO && t.status !== 'completed'
  );

  const upcomingWindowEnd = addDaysToISO(todayISO, 10);
  const upcomingGrouped = new Map<string, DailyStudyTask[]>();
  for (const t of dailyTasks) {
    if (t.scheduledDateISO > todayISO && t.scheduledDateISO <= upcomingWindowEnd) {
      const arr = upcomingGrouped.get(t.scheduledDateISO) || [];
      arr.push(t);
      upcomingGrouped.set(t.scheduledDateISO, arr);
    }
  }
  const upcomingDates = Array.from(upcomingGrouped.keys()).sort();

  const handleSaveTaskEdit = (taskId: string) => {
    onEditTask(taskId, {
      scheduledDateISO: editDateDraft || todayISO,
      estimatedMinutes: Math.min(120, Math.max(15, editMinutesDraft)),
    });
    setEditingTaskId(null);
  };

  const handleCreateCustomTask = (e: React.FormEvent) => {
    e.preventDefault();
    setTaskError('');
    if (!newTaskTitle.trim()) {
      setTaskError('Please give your study task a clear title.');
      return;
    }
    const targetGoal = shortTermGoals.find((g) => g.id === newTaskGoalId);
    const customTask: DailyStudyTask = {
      id: `custom-task-${Date.now()}`,
      scheduledDateISO: newTaskDate || todayISO,
      title: newTaskTitle.trim(),
      topic: newTaskTopic.trim() || newTaskTitle.trim(),
      estimatedMinutes: Math.min(120, Math.max(15, newTaskMinutes)),
      instructions:
        'Work through this custom study block step-by-step and save your code or summary notes.',
      learningOutcome: `Make measurable progress toward ${targetGoal?.title || 'your study plan'}.`,
      completionCriterion: 'Pass the quick topic verification quiz.',
      goalId: targetGoal?.id || 'custom',
      goalLabel: targetGoal?.title || 'Custom Task',
      domainCategory: targetGoal?.category || 'custom',
      taskType: 'practice',
      status: 'pending',
      quizPassThreshold: 60,
      isCustom: true,
    };
    onAddCustomTask(customTask);
    setNewTaskTitle('');
    setNewTaskTopic('');
    setNewTaskMinutes(30);
    setShowAddTask(false);
  };

  const handleCreateCustomGoal = (e: React.FormEvent) => {
    e.preventDefault();
    setGoalError('');
    if (!goalTitle.trim()) {
      setGoalError('Goal title is required.');
      return;
    }
    const safeVal = Math.max(1, Math.min(goalDurationUnit === 'days' ? 365 : 24, goalDurationValue || 1));
    const computedDate = computeTargetDateISOFromDuration(todayISO, safeVal, goalDurationUnit);
    const newGoal: ShortTermGoal = {
      id: `goal-custom-${Date.now()}`,
      title: goalTitle.trim(),
      description:
        goalDesc.trim() ||
        `Personal short-term goal scheduled to finish in ${safeVal} ${goalDurationUnit}.`,
      whyItMatters: `Chosen by you to build momentum over ${safeVal} ${
        safeVal === 1 ? goalDurationUnit.slice(0, -1) : goalDurationUnit
      }.`,
      category: 'custom',
      isRequired: false,
      isSuggested: false,
      startDateISO: todayISO,
      durationValue: safeVal,
      durationUnit: goalDurationUnit,
      targetDateISO: computedDate,
      priority: goalPriority,
      estimatedWeeklyMinutes: Math.max(30, goalWeeklyHours * 60),
      measurableMilestones: [
        `Complete planned study blocks for "${goalTitle.trim()}"`,
        `Target completion by ${computedDate}`,
      ],
    };
    onAddCustomGoal(newGoal);
    setGoalTitle('');
    setGoalDesc('');
    setShowAddGoal(false);
  };

  const handleCreateEventLog = (e: React.FormEvent) => {
    e.preventDefault();
    setEvError('');
    if (!evTitle.trim()) {
      setEvError('Please enter the event name.');
      return;
    }
    onLogTechnicalEvent({
      id: `ev-${Date.now()}`,
      title: evTitle.trim(),
      eventType: evType,
      dateISO: evDate || todayISO,
      organizer: evOrganizer.trim() || 'Campus / Online Organizer',
      takeaway: evTakeaway.trim() || 'Participated and built practical teamwork confidence.',
    });
    setEvTitle('');
    setEvOrganizer('');
    setEvTakeaway('');
    setShowEventForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Planner Header + Fire Streak Banner */}
      <section className="careeros-surface careeros-glass rounded-[28px] p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[#5B4DF0]">
              {profile.branch || 'B.Tech'} · {ACADEMIC_LEVEL_LABELS[profile.academicLevel]} ·{' '}
              {profile.experienceLevel === 'beginner'
                ? 'Beginner / Guided Mode'
                : 'Exploring Deeper Mode'}{' '}
              · {profile.dailyStudyMinutes} min/day budget
            </div>
            <h1 className="text-2xl font-extrabold text-[#1E1B4B]">
              AI Study Plan & First-Year Timetable
            </h1>
            <p className="text-sm text-[#475569] max-w-2xl">
              Personalized around your {shortTermGoals.length} active short-term goal
              {shortTermGoals.length === 1 ? '' : 's'} and{' '}
              <strong>
                {profile.longTermGoalUndecided
                  ? 'Career Exploration'
                  : CAREER_PATHS[profile.selectedPathId]?.shortTitle}
              </strong>
              . Adjust your goals or days/months targets anytime.
            </p>
          </div>

          {/* Visible Fire-Symbol Streak Box */}
          <div className="rounded-2xl bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5]/90 border border-[#FED7AA] px-5 py-3.5 flex items-center gap-3.5 shrink-0">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F97316] to-[#EA580C] text-white flex items-center justify-center shadow-sm shrink-0">
              <Flame className="w-6 h-6 fill-current" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-[#9A3412] tabular-nums">
                  {streak.flamePoints} pts
                </span>
                <span className="text-xs font-bold text-[#C2410C] tabular-nums">
                  · {streak.consecutiveDays}-day run
                </span>
              </div>
              <p className="text-[11px] text-[#7C2D12] leading-snug max-w-[230px]">
                +1 pt per qualifying study day · -10 pts & run reset after an ended missed day ({tz}).
              </p>
            </div>
          </div>
        </div>

        {/* AI Study Coach Card */}
        <div className="rounded-2xl bg-gradient-to-r from-[#F4F2FF] to-[#EEF4FF] border border-[#D8D3FE] p-4 sm:p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#4338CA]">
              <Sparkles className="w-4 h-4 text-[#5B4DF0]" />
              <span>
                CareerOS Study Coach (
                {activeCoach.mode === 'gemini' ? 'Gemini Live Guidance' : 'Rule-Based Coach'})
              </span>
            </div>
            <button
              type="button"
              disabled={coachLoading}
              onClick={onRefreshAiCoach}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-[#C7D2FE] text-[#4338CA] hover:bg-[#EEF2FF] disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${coachLoading ? 'animate-spin' : ''}`} />
              {coachLoading ? 'Refreshing...' : 'Refresh Coach Note'}
            </button>
          </div>
          <p className="text-sm font-medium text-[#1E1B4B] leading-relaxed">
            {activeCoach.message}
          </p>
          <p className="text-xs text-[#475569]">
            <strong className="text-[#312E81]">Why today matters:</strong>{' '}
            {activeCoach.whyTodayMatters}
          </p>
          <p className="text-xs text-[#5B4DF0]">{activeCoach.adaptationTip}</p>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#EEF2FF] border border-[#D8D3FE]">
            {(
              [
                { id: 'timetable', label: 'Daily Timetable' },
                { id: 'goals', label: `Goals (${shortTermGoals.length})` },
                { id: 'horizon', label: '1st-Year Horizon' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTab(t.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedTab === t.id
                    ? 'bg-white text-[#1E1B4B] shadow-xs'
                    : 'text-[#475569] hover:text-[#1E1B4B]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#EEF2FF] border border-[#C7D2FE] text-[#4338CA] hover:bg-[#E0E7FF]"
            >
              <Target className="w-3.5 h-3.5" />
              Update Goals
            </button>
            <button
              type="button"
              onClick={() => {
                onRebalancePlan();
                setRebalanceBanner(
                  'Rebalanced upcoming tasks around your goals and time budget while preserving all completed work.'
                );
                window.setTimeout(() => setRebalanceBanner(''), 4000);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white border border-[#C7D2FE] text-[#312E81] hover:bg-[#EEF2FF]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Rebalance Upcoming Plan
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedTab('timetable');
                setShowAddTask((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#5B4DF0] hover:bg-[#4F46E5]"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Study Task
            </button>
          </div>
        </div>

        {rebalanceBanner && (
          <div
            role="status"
            className="p-3 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-medium text-[#065F46]"
          >
            {rebalanceBanner}
          </div>
        )}
      </section>

      {/* TAB 1: DAILY TIMETABLE */}
      {selectedTab === 'timetable' && (
        <div className="space-y-6">
          {/* Quick Time Budget & Preferred Days Strip */}
          <section className="careeros-surface careeros-glass rounded-[24px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-[#312E81]">
                Daily Study Budget & Preferred Days ({tz})
              </div>
              <p className="text-xs text-[#64748B]">
                Adjusting your budget or days immediately rebalances future tasks without erasing completed work.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="planner-daily-mins" className="text-xs font-semibold text-[#1E1B4B]">
                  Budget:
                </label>
                <select
                  id="planner-daily-mins"
                  value={profile.dailyStudyMinutes}
                  onChange={(e) =>
                    onUpdateScheduleSettings(
                      Number(e.target.value),
                      profile.preferredStudyDays,
                      true
                    )
                  }
                  className="px-3 py-1.5 rounded-full border border-[#C7D2FE] bg-white text-xs font-semibold text-[#1E1B4B] tabular-nums"
                >
                  <option value={60}>60 min / day (1 hr)</option>
                  <option value={75}>75 min / day (1.25 hrs)</option>
                  <option value={90}>90 min / day (1.5 hrs)</option>
                  <option value={105}>105 min / day (1.75 hrs)</option>
                  <option value={120}>120 min / day (2 hrs)</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-1">
                {WEEKDAY_NAMES.map((day) => {
                  const active = profile.preferredStudyDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => {
                        const nextDays = active
                          ? profile.preferredStudyDays.length > 1
                            ? profile.preferredStudyDays.filter((d) => d !== day)
                            : profile.preferredStudyDays
                          : [...profile.preferredStudyDays, day];
                        onUpdateScheduleSettings(profile.dailyStudyMinutes, nextDays, true);
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                        active
                          ? 'bg-[#5B4DF0] text-white border-[#5B4DF0]'
                          : 'bg-white text-[#64748B] border-[#CBD5E1]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Add Custom Task Drawer */}
          {showAddTask && (
            <form
              onSubmit={handleCreateCustomTask}
              className="careeros-surface careeros-glass rounded-[24px] p-5 space-y-4 border-2 border-[#C7D2FE]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#1E1B4B]">Add Custom Daily Study Task</h2>
                <button
                  type="button"
                  onClick={() => setShowAddTask(false)}
                  className="text-xs text-[#64748B] hover:text-[#1E1B4B]"
                >
                  Cancel
                </button>
              </div>
              {taskError && <p className="text-xs text-[#B91C1C] font-semibold">{taskError}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="new-task-title" className="block text-xs font-semibold text-[#312E81] mb-1">
                    Task Title
                  </label>
                  <input
                    id="new-task-title"
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder={
                      profile.branch === 'Mechanical'
                        ? 'e.g., Practice Fusion 360 bracket constraints'
                        : profile.branch === 'Civil'
                        ? 'e.g., Draft AutoCAD 1BHK room walls'
                        : profile.branch === 'ECE' || profile.branch === 'EEE'
                        ? 'e.g., Simulate voltage divider in Tinkercad'
                        : 'e.g., Practice C loop & array problems'
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs text-[#1E1B4B]"
                  />
                </div>
                <div>
                  <label htmlFor="new-task-goal" className="block text-xs font-semibold text-[#312E81] mb-1">
                    Linked Goal
                  </label>
                  <select
                    id="new-task-goal"
                    value={newTaskGoalId}
                    onChange={(e) => setNewTaskGoalId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs text-[#1E1B4B]"
                  >
                    {shortTermGoals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="new-task-date" className="block text-xs font-semibold text-[#312E81] mb-1">
                    Scheduled Date
                  </label>
                  <input
                    id="new-task-date"
                    type="date"
                    value={newTaskDate}
                    onChange={(e) => setNewTaskDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs text-[#1E1B4B]"
                  />
                </div>
                <div>
                  <label htmlFor="new-task-mins" className="block text-xs font-semibold text-[#312E81] mb-1">
                    Minutes
                  </label>
                  <input
                    id="new-task-mins"
                    type="number"
                    min={15}
                    max={120}
                    value={newTaskMinutes}
                    onChange={(e) => setNewTaskMinutes(Number(e.target.value) || 30)}
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs text-[#1E1B4B] tabular-nums"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-xs font-semibold text-white bg-[#5B4DF0] hover:bg-[#4F46E5]"
                >
                  Save Task to Timetable
                </button>
              </div>
            </form>
          )}

          {/* Overdue Catch-Up Notice if any */}
          {overduePendingTasks.length > 0 && (
            <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#92400E]">
                <strong>Gentle Catch-Up ({overduePendingTasks.length} earlier task(s)):</strong>{' '}
                Missed days happen—rebalance to move incomplete tasks onto upcoming days cleanly.
              </div>
              <button
                type="button"
                onClick={onRebalancePlan}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#F59E0B] text-[#92400E]"
              >
                Reschedule Calmly
              </button>
            </div>
          )}

          {/* TODAY'S SCHEDULE */}
          <section className="careeros-surface careeros-glass rounded-[28px] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#1E1B4B] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#5B4DF0]" />
                  Today’s Study Plan ({todayISO})
                </h2>
                <p className="text-xs text-[#64748B] tabular-nums">
                  {todayCompletedCount}/{todayTasks.length} completed · Planned time:{' '}
                  <strong>{todayPlannedMinutes} min</strong> (within your {profile.dailyStudyMinutes} min budget)
                </p>
              </div>
              {todayTasks.length > 0 && todayCompletedCount === todayTasks.length && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                  <CheckCircle2 className="w-4 h-4" />
                  Qualifying Study Day Earned (+1 🔥)
                </span>
              )}
            </div>

            {todayTasks.length === 0 ? (
              <div className="rounded-2xl bg-white/80 border border-[#E0E7FF] p-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#475569]">
                  No tasks scheduled for today ({todayISO}). Add a catch-up task or rebalance your plan if you want to study today.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddTask(true)}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-[#5B4DF0] text-white"
                >
                  Add Today’s Task
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {todayTasks.map((task) => {
                  const isEditing = editingTaskId === task.id;
                  const isCompleted = task.status === 'completed';
                  return (
                    <article
                      key={task.id}
                      className={`rounded-2xl p-4 sm:p-5 border transition-all ${
                        isCompleted
                          ? 'bg-[#ECFDF5]/70 border-[#A7F3D0]'
                          : 'bg-white/90 border-[#E0E7FF]'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-bold text-[#5B4DF0]">{task.goalLabel}</span>
                            {task.careerPathTag && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-[#4338CA]">
                                  Path: {task.careerPathTag}
                                </span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="capitalize text-[#64748B]">{task.taskType}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#475569] tabular-nums">
                              <Clock className="w-3.5 h-3.5" />
                              {task.estimatedMinutes} min
                            </span>
                            {task.lastQuizScorePercent !== undefined && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span
                                  className={`font-semibold tabular-nums ${
                                    isCompleted ? 'text-[#065F46]' : 'text-[#B45309]'
                                  }`}
                                >
                                  Quiz: {task.lastQuizScorePercent}%
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="text-base font-bold text-[#1E1B4B]">{task.title}</h3>
                          <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                            {task.instructions}
                          </p>
                          <div className="text-xs text-[#64748B]">
                            <strong>Done criterion:</strong> {task.completionCriterion}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {!isCompleted && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTaskId(isEditing ? null : task.id);
                                setEditDateDraft(task.scheduledDateISO);
                                setEditMinutesDraft(task.estimatedMinutes);
                              }}
                              aria-label={`Edit ${task.title}`}
                              className="p-2 rounded-full bg-[#F8FAFF] border border-[#CBD5E1] text-[#475569] hover:text-[#1E1B4B]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {task.isCustom && !isCompleted && (
                            <button
                              type="button"
                              onClick={() => onDeleteCustomTask(task.id)}
                              aria-label={`Delete ${task.title}`}
                              className="p-2 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {isCompleted ? (
                            <button
                              type="button"
                              onClick={() => onStartTaskQuiz(task)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white border border-[#10B981] text-[#065F46]"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Completed (Review Quiz)
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onStartTaskQuiz(task)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#5B4DF0] to-[#7C6AF6] hover:from-[#4F46E5] hover:to-[#6C5DF6] shadow-xs"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              {task.status === 'quiz_required' ? 'Retry Quiz to Complete' : 'Complete task'}
                            </button>
                          )}
                        </div>
                      </div>

                      {isEditing && (
                        <div className="mt-3 pt-3 border-t border-[#E0E7FF] flex flex-wrap items-end gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#312E81] mb-1">
                              Move to Date
                            </label>
                            <input
                              type="date"
                              value={editDateDraft}
                              onChange={(e) => setEditDateDraft(e.target.value)}
                              className="px-3 py-1.5 rounded-xl border border-[#CBD5E1] text-xs bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#312E81] mb-1">
                              Estimated Minutes
                            </label>
                            <input
                              type="number"
                              min={15}
                              max={120}
                              value={editMinutesDraft}
                              onChange={(e) => setEditMinutesDraft(Number(e.target.value) || 30)}
                              className="w-24 px-3 py-1.5 rounded-xl border border-[#CBD5E1] text-xs bg-white tabular-nums"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSaveTaskEdit(task.id)}
                            className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#5B4DF0] text-white"
                          >
                            Save Change
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* UPCOMING TIMETABLE */}
          <section className="careeros-surface careeros-glass rounded-[28px] p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#1E1B4B]">
              Upcoming Scheduled Days
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingDates.slice(0, 8).map((dateISO) => {
                const list = upcomingGrouped.get(dateISO) || [];
                const totalDayMins = list.reduce((s, t) => s + t.estimatedMinutes, 0);
                return (
                  <div
                    key={dateISO}
                    className="rounded-2xl bg-white/85 border border-[#E0E7FF] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1E1B4B] tabular-nums">{dateISO}</span>
                      <span className="font-mono text-[#5B4DF0] tabular-nums">
                        {totalDayMins} / {profile.dailyStudyMinutes} min
                      </span>
                    </div>
                    <div className="space-y-2">
                      {list.map((t) => (
                        <div
                          key={t.id}
                          className="p-2.5 rounded-xl bg-[#F8FAFF] border border-[#EEF2FF] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#1E1B4B] truncate">
                              {t.title}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {t.goalLabel} · {t.estimatedMinutes} min
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onStartTaskQuiz(t)}
                            className="px-3 py-1 rounded-full text-[11px] font-semibold bg-white border border-[#C7D2FE] text-[#4338CA] hover:bg-[#EEF2FF] shrink-0"
                          >
                            {t.status === 'completed' ? 'Done' : 'Complete task'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: SHORT-TERM GOALS (SUGGESTED + CUSTOM) + EVENT LOG */}
      {selectedTab === 'goals' && (
        <div className="space-y-6">
          <section className="careeros-surface careeros-glass rounded-[28px] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#1E1B4B] flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#5B4DF0]" />
                  {profile.branch || 'B.Tech'} Short-Term Goals ({shortTermGoals.length} active)
                </h2>
                <p className="text-xs sm:text-sm text-[#475569]">
                  1st-year goals are helpful suggestions (not mandatory)—edit durations in days or months, remove any goal, or open Update Goals for full customization.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onRestoreSuggestedGoals && (
                  <button
                    type="button"
                    onClick={onRestoreSuggestedGoals}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-white border border-[#C7D2FE] text-[#312E81] hover:bg-[#EEF2FF]"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#5B4DF0]" />
                    Add Suggested Goals
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('goals')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#4338CA] hover:bg-[#E0E7FF]"
                >
                  <Target className="w-3.5 h-3.5" />
                  Edit Goals & Long-Term Track
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddGoal((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#5B4DF0] hover:bg-[#4F46E5]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Short-Term Goal
                </button>
              </div>
            </div>

            {/* Quick Add Custom Goal Form */}
            {showAddGoal && (
              <form
                onSubmit={handleCreateCustomGoal}
                className="p-5 rounded-2xl bg-white border-2 border-[#C7D2FE] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1E1B4B]">
                    Add Personal Short-Term Goal
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowAddGoal(false)}
                    className="text-xs text-[#64748B]"
                  >
                    Cancel
                  </button>
                </div>
                {goalError && <p className="text-xs font-semibold text-[#B91C1C]">{goalError}</p>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cg-title" className="block text-xs font-semibold text-[#312E81] mb-1">
                      Goal Title
                    </label>
                    <input
                      id="cg-title"
                      type="text"
                      value={goalTitle}
                      onChange={(e) => setGoalTitle(e.target.value)}
                      placeholder={
                        profile.branch === 'Mechanical'
                          ? 'e.g., Build a 3D Spur Gear CAD Portfolio Sheet'
                          : profile.branch === 'Civil'
                          ? 'e.g., Complete Campus Leveling Contour Map'
                          : 'e.g., Build a Foundation Flashcard Sheet'
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="cg-duration" className="block text-xs font-semibold text-[#312E81] mb-1">
                      Complete in how many days or months? (Due{' '}
                      {computeTargetDateISOFromDuration(todayISO, goalDurationValue, goalDurationUnit)})
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="cg-duration"
                        type="number"
                        min={1}
                        max={goalDurationUnit === 'days' ? 365 : 24}
                        value={goalDurationValue}
                        onChange={(e) =>
                          setGoalDurationValue(Math.max(1, Number(e.target.value) || 1))
                        }
                        className="w-24 px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold tabular-nums"
                      />
                      <div className="inline-flex rounded-full p-0.5 bg-[#EEF2FF] border border-[#C7D2FE]">
                        {(['days', 'months'] as const).map((unit) => (
                          <button
                            key={unit}
                            type="button"
                            onClick={() => setGoalDurationUnit(unit)}
                            className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                              goalDurationUnit === unit
                                ? 'bg-[#5B4DF0] text-white'
                                : 'text-[#475569]'
                            }`}
                          >
                            {unit}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <label htmlFor="cg-desc" className="block text-xs font-semibold text-[#312E81] mb-1">
                    Description
                  </label>
                  <textarea
                    id="cg-desc"
                    rows={2}
                    value={goalDesc}
                    onChange={(e) => setGoalDesc(e.target.value)}
                    placeholder="What do you want to achieve with this goal?"
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="text-xs font-semibold text-[#312E81]">
                      Priority:{' '}
                      <select
                        value={goalPriority}
                        onChange={(e) =>
                          setGoalPriority(e.target.value as 'high' | 'medium' | 'low')
                        }
                        className="ml-1 px-2.5 py-1 rounded-lg border border-[#CBD5E1] bg-white"
                      >
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                    </label>
                    <label className="text-xs font-semibold text-[#312E81]">
                      Est. Weekly Hours:{' '}
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={goalWeeklyHours}
                        onChange={(e) => setGoalWeeklyHours(Math.max(1, Number(e.target.value) || 1))}
                        className="ml-1 w-16 px-2 py-1 rounded-lg border border-[#CBD5E1] bg-white tabular-nums"
                      />
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full text-xs font-semibold bg-[#5B4DF0] text-white"
                  >
                    Save Goal & Update Plan
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shortTermGoals.map((goal) => {
                const relatedTasks = dailyTasks.filter((t) => t.goalId === goal.id);
                const doneTasks = relatedTasks.filter((t) => t.status === 'completed').length;
                const isEventsGoal = goal.category === 'tech_events';
                const pct = isEventsGoal
                  ? Math.min(100, Math.round(((technicalEvents.length || 0) / 3) * 100))
                  : relatedTasks.length > 0
                  ? Math.round((doneTasks / relatedTasks.length) * 100)
                  : 0;

                return (
                  <article
                    key={goal.id}
                    className="rounded-2xl bg-white/90 border border-[#E0E7FF] p-5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${
                            goal.isSuggested ? 'text-[#4338CA]' : 'text-[#059669]'
                          }`}
                        >
                          {goal.isSuggested
                            ? `Suggested Starter · ${formatGoalDurationLabel(goal)}`
                            : `Personal Goal · ${formatGoalDurationLabel(goal)}`}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onNavigate('goals')}
                            className="text-[#5B4DF0] hover:underline text-xs font-medium"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCustomGoal(goal.id)}
                            aria-label={`Remove goal ${goal.title}`}
                            className="text-[#B91C1C] hover:underline text-xs font-medium"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-[#1E1B4B]">{goal.title}</h3>
                      <p className="text-xs text-[#475569] leading-relaxed">{goal.description}</p>

                      <div className="p-2.5 rounded-xl bg-[#F8FAFF] border border-[#EEF2FF] text-xs text-[#312E81]">
                        <strong>Why it matters: </strong>
                        {goal.whyItMatters}
                      </div>

                      <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-[#64748B]">
                        {goal.measurableMilestones.map((m) => (
                          <li key={m}>{m}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-[#EEF2FF]">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="text-[#64748B]">
                          {isEventsGoal
                            ? `${technicalEvents.length} logged (target 2–3)`
                            : `${doneTasks}/${relatedTasks.length} scheduled sessions done`}
                        </span>
                        <span className="font-mono font-bold text-[#4338CA]">{pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#EEF2FF] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#5B4DF0] to-[#8B7FF9]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Technical Events Participation Logger (Goal 4: 2–3 Events) */}
          <section className="careeros-surface careeros-glass rounded-[28px] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#1E1B4B] flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[#D97706]" />
                  Technical Events Log ({technicalEvents.length} / 3 target · minimum 2)
                </h2>
                <p className="text-xs text-[#64748B]">
                  Record hackathons, codeathons, workshops, or tech events you attend during your first year.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEventForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#4338CA] hover:bg-[#E0E7FF]"
              >
                <Plus className="w-3.5 h-3.5" />
                Log Attended Event
              </button>
            </div>

            {showEventForm && (
              <form
                onSubmit={handleCreateEventLog}
                className="p-4 rounded-2xl bg-white border border-[#C7D2FE] space-y-3"
              >
                {evError && <p className="text-xs font-semibold text-[#B91C1C]">{evError}</p>}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={evTitle}
                    onChange={(e) => setEvTitle(e.target.value)}
                    placeholder="Event Name (e.g., Campus Codeathon)"
                    aria-label="Event Name"
                    className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                  <select
                    value={evType}
                    onChange={(e) =>
                      setEvType(e.target.value as TechnicalEventLog['eventType'])
                    }
                    aria-label="Event Type"
                    className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs bg-white"
                  >
                    <option value="hackathon">Hackathon</option>
                    <option value="codeathon">Codeathon</option>
                    <option value="workshop">Technical Workshop</option>
                    <option value="tech_event">Other Tech Event</option>
                  </select>
                  <input
                    type="date"
                    value={evDate}
                    onChange={(e) => setEvDate(e.target.value)}
                    aria-label="Event Date"
                    className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={evOrganizer}
                    onChange={(e) => setEvOrganizer(e.target.value)}
                    placeholder="Organizer / Club"
                    aria-label="Organizer"
                    className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                  <input
                    type="text"
                    value={evTakeaway}
                    onChange={(e) => setEvTakeaway(e.target.value)}
                    placeholder="1-sentence reflection or what you built"
                    aria-label="Key takeaway"
                    className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEventForm(false)}
                    className="px-3 py-1.5 rounded-full text-xs text-[#64748B]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#5B4DF0] text-white"
                  >
                    Save Event
                  </button>
                </div>
              </form>
            )}

            {technicalEvents.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                No technical events logged yet. Browse beginner workshops or hackathons in Opportunities to pick your first event!
              </p>
            ) : (
              <div className="space-y-2">
                {technicalEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3.5 rounded-2xl bg-white/85 border border-[#E0E7FF] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#1E1B4B]">
                        {ev.title}{' '}
                        <span className="font-normal text-[#5B4DF0] capitalize">
                          ({ev.eventType.replace('_', ' ')})
                        </span>
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {ev.dateISO} · {ev.organizer} — {ev.takeaway}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteTechnicalEvent(ev.id)}
                      className="text-xs text-[#B91C1C] hover:underline shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: FIRST-YEAR ACADEMIC HORIZON */}
      {selectedTab === 'horizon' && (
        <section className="careeros-surface careeros-glass rounded-[28px] p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#1E1B4B]">
              First Academic Year Horizon (Today → {profile.academicYearEndISO})
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              How your {profile.branch || 'B.Tech'} core foundations, technical events, and career goal milestones pace smoothly across the entire year without daily overload.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {horizonPhases.map((phase) => (
              <div
                key={phase.id}
                className="rounded-2xl bg-white/90 border border-[#E0E7FF] p-5 space-y-2.5"
              >
                <div className="text-xs font-bold text-[#5B4DF0]">{phase.windowLabel}</div>
                <h3 className="text-base font-bold text-[#1E1B4B]">{phase.phaseLabel}</h3>
                <ul className="list-disc pl-4 space-y-1 text-xs text-[#334155]">
                  {phase.focusAreas.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <p className="text-xs text-[#64748B] pt-1 border-t border-[#EEF2FF]">
                  {phase.outcomeSummary}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
