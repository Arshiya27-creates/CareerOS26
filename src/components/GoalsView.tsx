import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Compass,
  Edit3,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import {
  ACADEMIC_LEVEL_LABELS,
  CAREER_PATHS,
  getSelectableCareerPathsForBranch,
} from '../data/careerContent';
import { DEPARTMENT_CONFIGS } from '../data/cseFirstYearData';
import type {
  AppState,
  BTechBranch,
  CareerPathId,
  GoalDomainCategory,
  NavPage,
  ShortTermGoal,
} from '../types';
import { getDefaultTimezone, getLocalDateStringInTimezone } from '../utils/streakEngine';
import {
  computeTargetDateISOFromDuration,
  formatGoalDurationLabel,
} from '../utils/studyPlanner';

interface GoalsViewProps {
  state: AppState;
  onUpdateLongTermGoal: (
    pathId: CareerPathId,
    careerGoalNote: string,
    isUndecided: boolean
  ) => void;
  onAddGoal: (goal: ShortTermGoal) => void;
  onUpdateGoal: (goalId: string, patch: Partial<ShortTermGoal>) => void;
  onDeleteGoal: (goalId: string) => void;
  onRestoreSuggestedGoals: () => void;
  onRegenerateTimetable: () => void;
  onNavigate: (page: NavPage) => void;
}

const DOMAIN_OPTIONS_BY_BRANCH: Record<
  string,
  { value: GoalDomainCategory; label: string }[]
> = {
  CSE: [
    { value: 'c_prog', label: 'C Programming' },
    { value: 'java', label: 'Java & OOP' },
    { value: 'git_github', label: 'Git & GitHub' },
    { value: 'aptitude', label: 'Aptitude & Reasoning' },
    { value: 'ai_tools', label: 'AI Tools Literacy' },
    { value: 'tech_events', label: 'Technical Events / Hackathons' },
    { value: 'python_ml', label: 'Python / ML Exploration' },
    { value: 'custom', label: 'Custom Topic / Other' },
  ],
  IT: [
    { value: 'c_prog', label: 'C Programming' },
    { value: 'java', label: 'Java & Web Foundations' },
    { value: 'git_github', label: 'Git & GitHub' },
    { value: 'aptitude', label: 'Aptitude & Reasoning' },
    { value: 'ai_tools', label: 'AI Tools Literacy' },
    { value: 'tech_events', label: 'Technical Events / Hackathons' },
    { value: 'custom', label: 'Custom Topic / Other' },
  ],
  CSM: [
    { value: 'c_prog', label: 'C Programming' },
    { value: 'python_ml', label: 'Python & ML Workflows' },
    { value: 'git_github', label: 'Git & GitHub' },
    { value: 'aptitude', label: 'Math & Aptitude' },
    { value: 'ai_tools', label: 'Responsible AI' },
    { value: 'tech_events', label: 'AI / Tech Events' },
    { value: 'custom', label: 'Custom Topic / Other' },
  ],
  'AI & Data Science': [
    { value: 'c_prog', label: 'C Programming' },
    { value: 'python_ml', label: 'Python & Data Analysis' },
    { value: 'git_github', label: 'Git & GitHub' },
    { value: 'aptitude', label: 'Math & Aptitude' },
    { value: 'ai_tools', label: 'Responsible AI' },
    { value: 'tech_events', label: 'Data / AI Events' },
    { value: 'custom', label: 'Custom Topic / Other' },
  ],
  Mechanical: [
    { value: 'cad_drafting', label: 'Engineering Drawing & CAD' },
    { value: 'mechanics_materials', label: 'Mechanics & Materials' },
    { value: 'workshop_prototyping', label: 'Workshop & Prototyping' },
    { value: 'c_prog', label: 'C / Python Eng. Computing' },
    { value: 'tech_events', label: 'SAE / Design Events' },
    { value: 'ai_tools', label: 'Math & Responsible AI' },
    { value: 'custom', label: 'Custom Topic / Other' },
  ],
  Civil: [
    { value: 'cad_drafting', label: 'AutoCAD & Civil Drafting' },
    { value: 'mechanics_materials', label: 'Structures & Concrete' },
    { value: 'surveying_bim', label: 'Surveying & Contouring' },
    { value: 'aptitude', label: 'Estimation Math & Aptitude' },
    { value: 'tech_events', label: 'Civil / Bridge Events' },
    { value: 'ai_tools', label: 'Docs & Responsible AI' },
    { value: 'custom', label: 'Custom Topic / Other' },
  ],
  ECE: [
    { value: 'circuits_electronics', label: 'Electronics & Digital Logic' },
    { value: 'embedded_c', label: 'Embedded C & Sensors' },
    { value: 'git_github', label: 'Git & Hardware Docs' },
    { value: 'tech_events', label: 'Hardware / IoT Events' },
    { value: 'ai_tools', label: 'Math & Datasheet AI Checks' },
    { value: 'custom', label: 'Custom Topic / Other' },
  ],
  EEE: [
    { value: 'circuits_electronics', label: 'DC/AC Networks & Safety' },
    { value: 'power_automation', label: 'Transformers, Motors & EV' },
    { value: 'c_prog', label: 'C & Sensor Control' },
    { value: 'aptitude', label: 'Phasor Math & Aptitude' },
    { value: 'tech_events', label: 'EV / Energy Events' },
    { value: 'ai_tools', label: 'Docs & Safety AI Checks' },
    { value: 'custom', label: 'Custom Topic / Other' },
  ],
};

const QUICK_DURATION_PRESETS: { value: number; unit: 'days' | 'months'; label: string }[] = [
  { value: 7, unit: 'days', label: '7 days' },
  { value: 14, unit: 'days', label: '14 days' },
  { value: 30, unit: 'days', label: '30 days' },
  { value: 2, unit: 'months', label: '2 months' },
  { value: 3, unit: 'months', label: '3 months' },
  { value: 6, unit: 'months', label: '6 months' },
];

export const GoalsView: React.FC<GoalsViewProps> = ({
  state,
  onUpdateLongTermGoal,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onRestoreSuggestedGoals,
  onRegenerateTimetable,
  onNavigate,
}) => {
  const { profile, shortTermGoals, dailyTasks, technicalEvents } = state;
  const tz = profile.timezone || getDefaultTimezone();
  const todayISO = getLocalDateStringInTimezone(tz);
  const branchCfg = profile.branch ? DEPARTMENT_CONFIGS[profile.branch] : undefined;
  const isFirstYear = profile.academicLevel === 'btech_1';
  const selectablePaths = getSelectableCareerPathsForBranch(
    profile.academicLevel,
    profile.branch
  );
  const domainOptions =
    DOMAIN_OPTIONS_BY_BRANCH[profile.branch || 'CSE'] || DOMAIN_OPTIONS_BY_BRANCH.CSE;

  // Long-Term Goal state
  const [selectedPathDraft, setSelectedPathDraft] = useState<CareerPathId>(
    selectablePaths.includes(profile.selectedPathId)
      ? profile.selectedPathId
      : selectablePaths[0] || 'undecided'
  );
  const [careerGoalNoteDraft, setCareerGoalNoteDraft] = useState(profile.careerGoal || '');
  const [longTermSavedMsg, setLongTermSavedMsg] = useState('');

  useEffect(() => {
    const nextValid = selectablePaths.includes(profile.selectedPathId)
      ? profile.selectedPathId
      : selectablePaths[0] || 'undecided';
    setSelectedPathDraft(nextValid);
    setCareerGoalNoteDraft(profile.careerGoal || '');
  }, [profile.selectedPathId, profile.careerGoal, profile.branch, profile.academicLevel]);

  // Add New Short-Term Goal form state
  const [showAddForm, setShowAddForm] = useState(shortTermGoals.length === 0);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<GoalDomainCategory>(
    domainOptions[0]?.value || 'custom'
  );
  const [newDurationValue, setNewDurationValue] = useState<number>(30);
  const [newDurationUnit, setNewDurationUnit] = useState<'days' | 'months'>('days');
  const [newPriority, setNewPriority] = useState<'high' | 'medium' | 'low'>('high');
  const [newWeeklyHours, setNewWeeklyHours] = useState<number>(3);
  const [addError, setAddError] = useState('');

  // Inline Edit Goal state
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategory, setEditCategory] = useState<GoalDomainCategory>('custom');
  const [editDurationValue, setEditDurationValue] = useState<number>(30);
  const [editDurationUnit, setEditDurationUnit] = useState<'days' | 'months'>('days');
  const [editPriority, setEditPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [editWeeklyHours, setEditWeeklyHours] = useState<number>(2);

  const [actionBanner, setActionBanner] = useState('');

  const flashBanner = (msg: string) => {
    setActionBanner(msg);
    window.setTimeout(() => setActionBanner(''), 4500);
  };

  const computedNewTargetISO = computeTargetDateISOFromDuration(
    todayISO,
    newDurationValue,
    newDurationUnit
  );

  const computedEditTargetISO = computeTargetDateISOFromDuration(
    todayISO,
    editDurationValue,
    editDurationUnit
  );

  const handleSaveLongTerm = (e: React.FormEvent) => {
    e.preventDefault();
    const isUndecided = selectedPathDraft === 'undecided';
    const fallbackTitle = isUndecided
      ? `Explore ${profile.branch || 'engineering'} options while progressing through goals`
      : CAREER_PATHS[selectedPathDraft]?.title || '';
    onUpdateLongTermGoal(
      selectedPathDraft,
      careerGoalNoteDraft.trim() || fallbackTitle,
      isUndecided
    );
    setLongTermSavedMsg(
      'Long-term goal saved and personalized timetable + roadmap updated!'
    );
    window.setTimeout(() => setLongTermSavedMsg(''), 4000);
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    if (!newTitle.trim()) {
      setAddError('Please enter a short-term goal title.');
      return;
    }
    const safeDurationVal = Math.max(1, Math.min(newDurationUnit === 'days' ? 365 : 24, newDurationValue || 1));
    const targetISO = computeTargetDateISOFromDuration(todayISO, safeDurationVal, newDurationUnit);

    const newGoal: ShortTermGoal = {
      id: `goal-custom-${Date.now()}`,
      title: newTitle.trim(),
      description:
        newDesc.trim() ||
        `Complete "${newTitle.trim()}" in ${safeDurationVal} ${newDurationUnit} with steady daily sessions.`,
      whyItMatters: `Personal short-term goal tailored to finish within ${safeDurationVal} ${
        safeDurationVal === 1 ? newDurationUnit.slice(0, -1) : newDurationUnit
      }.`,
      category: newCategory,
      isRequired: false,
      isSuggested: false,
      startDateISO: todayISO,
      durationValue: safeDurationVal,
      durationUnit: newDurationUnit,
      targetDateISO: targetISO,
      priority: newPriority,
      estimatedWeeklyMinutes: Math.max(30, newWeeklyHours * 60),
      measurableMilestones: [
        `Complete scheduled study blocks for "${newTitle.trim()}"`,
        `Finish target check-in by ${targetISO}`,
      ],
    };

    onAddGoal(newGoal);
    setNewTitle('');
    setNewDesc('');
    setShowAddForm(false);
    flashBanner(
      `Added "${newGoal.title}" (${formatGoalDurationLabel(newGoal)}) and refreshed your personalized timetable!`
    );
  };

  const startEditingGoal = (g: ShortTermGoal) => {
    setEditingGoalId(g.id);
    setEditTitle(g.title);
    setEditDesc(g.description);
    setEditCategory(g.category);
    setEditDurationValue(g.durationValue || 30);
    setEditDurationUnit(g.durationUnit || 'days');
    setEditPriority(g.priority);
    setEditWeeklyHours(Math.max(1, Math.round((g.estimatedWeeklyMinutes || 120) / 60)));
  };

  const handleSaveEditGoal = (goalId: string) => {
    if (!editTitle.trim()) return;
    const safeVal = Math.max(
      1,
      Math.min(editDurationUnit === 'days' ? 365 : 24, editDurationValue || 1)
    );
    const targetISO = computeTargetDateISOFromDuration(todayISO, safeVal, editDurationUnit);
    onUpdateGoal(goalId, {
      title: editTitle.trim(),
      description: editDesc.trim(),
      category: editCategory,
      startDateISO: todayISO,
      durationValue: safeVal,
      durationUnit: editDurationUnit,
      targetDateISO: targetISO,
      priority: editPriority,
      estimatedWeeklyMinutes: Math.max(30, editWeeklyHours * 60),
    });
    setEditingGoalId(null);
    flashBanner(
      `Updated "${editTitle.trim()}" (${safeVal} ${
        safeVal === 1 ? editDurationUnit.slice(0, -1) : editDurationUnit
      }) and rebuilt your personalized timetable!`
    );
  };

  // Preview next 4 scheduled days from current personalized timetable
  const previewDayMap = new Map<string, typeof dailyTasks>();
  for (const t of dailyTasks) {
    if (t.scheduledDateISO >= todayISO) {
      const list = previewDayMap.get(t.scheduledDateISO) || [];
      list.push(t);
      previewDayMap.set(t.scheduledDateISO, list);
    }
  }
  const previewDates = Array.from(previewDayMap.keys()).sort().slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="careeros-surface careeros-glass rounded-[28px] p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[#5B4DF0]">
              {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
              {profile.branch ? ` · ${branchCfg?.displayName || profile.branch}` : ''} ·{' '}
              {profile.dailyStudyMinutes} min/day budget
            </div>
            <h1 className="text-2xl font-extrabold text-[#1E1B4B] flex items-center gap-2.5">
              <Target className="w-6 h-6 text-[#5B4DF0]" />
              Update Your Long-Term & Short-Term Goals
            </h1>
            <p className="text-sm text-[#475569] max-w-2xl leading-relaxed">
              Choose your long-term career direction, customize or create short-term goals, and pick
              in how many <strong>days or months</strong> you want to finish each one. CareerOS
              automatically prepares your personalized daily timetable around your choices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('explorer')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold bg-white border border-[#C7D2FE] text-[#312E81] hover:bg-[#EEF2FF] whitespace-nowrap"
            >
              <Compass className="w-4 h-4 text-[#5B4DF0]" />
              Career Explorer
            </button>
            <button
              type="button"
              onClick={() => {
                onRegenerateTimetable();
                onNavigate('planner');
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#5B4DF0] to-[#7C6AF6] hover:from-[#4F46E5] hover:to-[#6C5DF6] shadow-sm whitespace-nowrap"
            >
              <Calendar className="w-4 h-4" />
              Prepare & View Timetable
            </button>
          </div>
        </div>

        {actionBanner && (
          <div
            role="status"
            className="p-3 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#065F46]"
          >
            {actionBanner}
          </div>
        )}
      </section>

      {/* SECTION 1: LONG-TERM CAREER GOAL */}
      <section
        aria-labelledby="long-term-goal-heading"
        className="careeros-surface careeros-glass rounded-[28px] p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id="long-term-goal-heading"
              className="text-lg font-bold text-[#1E1B4B] flex items-center gap-2"
            >
              <Compass className="w-5 h-5 text-[#5B4DF0]" />
              Long-Term Career Goal
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
              Showing roles matched to{' '}
              <strong>
                {profile.branch
                  ? DEPARTMENT_CONFIGS[profile.branch as BTechBranch]?.shortLabel || profile.branch
                  : 'your academic track'}
              </strong>
              . Compare salaries and beginner roadmaps anytime in Career Explorer.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B4DF0] hover:underline"
          >
            Compare All Roles in Career Explorer
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <form onSubmit={handleSaveLongTerm} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="goals-long-term-select"
                className="block text-xs font-semibold text-[#312E81] mb-1.5"
              >
                Target Career Track
              </label>
              <select
                id="goals-long-term-select"
                value={selectedPathDraft}
                onChange={(e) => {
                  const nextId = e.target.value as CareerPathId;
                  setSelectedPathDraft(nextId);
                  if (nextId !== 'undecided' && CAREER_PATHS[nextId]) {
                    setCareerGoalNoteDraft(CAREER_PATHS[nextId].title);
                  }
                }}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white text-sm text-[#1E1B4B]"
              >
                {selectablePaths.map((pid) => (
                  <option key={pid} value={pid}>
                    {CAREER_PATHS[pid]?.title || pid}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="goals-long-term-note"
                className="block text-xs font-semibold text-[#312E81] mb-1.5"
              >
                Personal Goal Statement (optional)
              </label>
              <input
                id="goals-long-term-note"
                type="text"
                value={careerGoalNoteDraft}
                onChange={(e) => setCareerGoalNoteDraft(e.target.value)}
                maxLength={140}
                placeholder="e.g., Become a Full-Stack Engineer & build 2 real apps"
                className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white text-sm text-[#1E1B4B]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-[#5B4DF0] hover:bg-[#4F46E5]"
            >
              <Check className="w-4 h-4" />
              Save Long-Term Goal
            </button>
            {longTermSavedMsg && (
              <span className="text-xs font-semibold text-[#065F46]">{longTermSavedMsg}</span>
            )}
          </div>
        </form>
      </section>

      {/* SECTION 2: SUGGESTED STARTER GOALS BANNER (NON-MANDATORY) */}
      <section className="rounded-[26px] border border-[#C7D2FE] bg-gradient-to-r from-[#F4F2FF]/90 to-[#EEF4FF]/90 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4338CA]">
            <Sparkles className="w-4 h-4 text-[#5B4DF0]" />
            {isFirstYear
              ? `Suggested Starter Goals for B.Tech 1st Year (${profile.branch || 'Engineering'})`
              : `Suggested Foundation Goals (${profile.branch || ACADEMIC_LEVEL_LABELS[profile.academicLevel]})`}
          </div>
          <p className="text-xs sm:text-sm text-[#334155] leading-relaxed max-w-2xl">
            {isFirstYear
              ? `If you are in 1st year (${profile.branch || 'B.Tech'}), completing these foundational goals is a great head start—not mandatory! You can keep any you like, change how many days or months you want for each, edit them, or remove them completely.`
              : `Want quick starter ideas for ${profile.branch || 'your track'}? Add our suggested goals anytime and adjust each goal's days or months timeframe to fit your schedule.`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onRestoreSuggestedGoals();
            flashBanner(
              `Added suggested ${profile.branch || ''} starter goals—edit any goal's days or months timeframe below!`
            );
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold bg-white border border-[#A5B4FC] text-[#312E81] hover:bg-[#EEF2FF] shadow-xs shrink-0 whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#5B4DF0]" />
          {shortTermGoals.length === 0 ? 'Load Suggested 1st-Year Goals' : 'Add Missing Suggested Goals'}
        </button>
      </section>

      {/* SECTION 3: SHORT-TERM GOALS LIST + DAYS/MONTHS ADD & EDIT */}
      <section
        aria-labelledby="short-term-goals-heading"
        className="careeros-surface careeros-glass rounded-[28px] p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="short-term-goals-heading"
              className="text-lg font-bold text-[#1E1B4B]"
            >
              Your Short-Term Goals ({shortTermGoals.length})
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              Every goal includes your chosen completion timeframe in <strong>days or months</strong>.
              Your daily timetable updates automatically whenever you add, edit, or delete a goal.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-white bg-[#5B4DF0] hover:bg-[#4F46E5]"
          >
            <Plus className="w-4 h-4" />
            {showAddForm ? 'Close Form' : 'Add Short-Term Goal'}
          </button>
        </div>

        {/* Add Short-Term Goal Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateGoal}
            className="p-5 rounded-2xl bg-white border-2 border-[#C7D2FE] space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1E1B4B]">
                Create a Short-Term Goal & Set Completion Time
              </h3>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-xs font-medium text-[#64748B] hover:text-[#1E1B4B]"
              >
                Cancel
              </button>
            </div>

            {addError && <p className="text-xs font-semibold text-[#B91C1C]">{addError}</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="gv-new-title" className="block text-xs font-semibold text-[#312E81] mb-1">
                  Goal Title
                </label>
                <input
                  id="gv-new-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Master C Arrays & Build CLI Gradebook"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm text-[#1E1B4B]"
                />
              </div>

              <div>
                <label htmlFor="gv-new-cat" className="block text-xs font-semibold text-[#312E81] mb-1">
                  Subject / Focus Area (guides timetable tasks)
                </label>
                <select
                  id="gv-new-cat"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as GoalDomainCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
                >
                  {domainOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Days or Months Duration Picker */}
            <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="gv-new-duration"
                  className="text-xs font-bold text-[#1E1B4B] flex items-center gap-1.5"
                >
                  <Clock className="w-4 h-4 text-[#5B4DF0]" />
                  In how many days or months do you want to complete this goal?
                </label>
                <span className="text-xs font-semibold text-[#4338CA] tabular-nums">
                  {todayISO} → {computedNewTargetISO}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  id="gv-new-duration"
                  type="number"
                  min={1}
                  max={newDurationUnit === 'days' ? 365 : 24}
                  value={newDurationValue}
                  onChange={(e) =>
                    setNewDurationValue(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="w-24 px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm font-bold text-[#1E1B4B] tabular-nums"
                />

                <div
                  role="group"
                  aria-label="Duration unit"
                  className="inline-flex rounded-full p-1 bg-[#EEF2FF] border border-[#C7D2FE]"
                >
                  {(['days', 'months'] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => {
                        setNewDurationUnit(unit);
                        if (unit === 'months' && newDurationValue > 12) {
                          setNewDurationValue(2);
                        } else if (unit === 'days' && newDurationValue <= 6) {
                          setNewDurationValue(30);
                        }
                      }}
                      className={`px-3.5 py-1 rounded-full text-xs font-semibold capitalize transition-colors ${
                        newDurationUnit === unit
                          ? 'bg-[#5B4DF0] text-white'
                          : 'text-[#475569] hover:text-[#1E1B4B]'
                      }`}
                    >
                      {unit}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_DURATION_PRESETS.map((preset) => {
                    const active =
                      newDurationValue === preset.value && newDurationUnit === preset.unit;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setNewDurationValue(preset.value);
                          setNewDurationUnit(preset.unit);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                          active
                            ? 'bg-[#EEF2FF] border-[#5B4DF0] text-[#312E81]'
                            : 'bg-white border-[#E2E8F0] text-[#64748B] hover:border-[#A5B4FC]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="gv-new-desc" className="block text-xs font-semibold text-[#312E81] mb-1">
                What will you practice or build? (optional)
              </label>
              <textarea
                id="gv-new-desc"
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="e.g., Practice 2 problems per study day and push a clean folder to GitHub"
                className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-xs text-[#1E1B4B]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4">
                <label className="text-xs font-semibold text-[#312E81]">
                  Priority:{' '}
                  <select
                    value={newPriority}
                    onChange={(e) =>
                      setNewPriority(e.target.value as 'high' | 'medium' | 'low')
                    }
                    className="ml-1 px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-white"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </label>
                <label className="text-xs font-semibold text-[#312E81]">
                  Weekly Focus (hrs):{' '}
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={newWeeklyHours}
                    onChange={(e) =>
                      setNewWeeklyHours(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="ml-1 w-16 px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-white tabular-nums"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-[#5B4DF0] hover:bg-[#4F46E5]"
              >
                <Plus className="w-4 h-4" />
                Save Goal & Update Timetable
              </button>
            </div>
          </form>
        )}

        {/* Active Goals Grid */}
        {shortTermGoals.length === 0 ? (
          <div className="rounded-2xl bg-white/85 border border-[#E0E7FF] p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-[#1E1B4B]">
              You don’t have any active short-term goals right now.
            </p>
            <p className="text-xs text-[#64748B] max-w-md mx-auto">
              Add your own goal with a custom number of days or months above, or load our suggested
              1st-year starter goals to build your personalized timetable.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#5B4DF0]"
              >
                Create Custom Goal
              </button>
              <button
                type="button"
                onClick={onRestoreSuggestedGoals}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#312E81]"
              >
                Load Suggested Goals
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shortTermGoals.map((goal) => {
              const isEditing = editingGoalId === goal.id;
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
                  className="rounded-2xl bg-white/95 border border-[#E0E7FF] p-5 flex flex-col justify-between gap-3.5 shadow-xs"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#5B4DF0]">
                          Editing Goal & Timeframe
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditingGoalId(null)}
                          className="text-xs text-[#64748B] hover:text-[#1E1B4B]"
                        >
                          Cancel
                        </button>
                      </div>

                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        aria-label="Edit goal title"
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm font-semibold text-[#1E1B4B]"
                      />

                      <textarea
                        rows={2}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        aria-label="Edit goal description"
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs text-[#475569]"
                      />

                      <div className="p-3 rounded-xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-[#312E81]">
                          <span>Complete in how many days or months?</span>
                          <span className="tabular-nums text-[#5B4DF0]">
                            Due {computedEditTargetISO}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            max={editDurationUnit === 'days' ? 365 : 24}
                            value={editDurationValue}
                            onChange={(e) =>
                              setEditDurationValue(Math.max(1, Number(e.target.value) || 1))
                            }
                            aria-label="Duration value"
                            className="w-20 px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-xs font-bold tabular-nums"
                          />
                          <div className="inline-flex rounded-full p-0.5 bg-[#EEF2FF] border border-[#C7D2FE]">
                            {(['days', 'months'] as const).map((unit) => (
                              <button
                                key={unit}
                                type="button"
                                onClick={() => setEditDurationUnit(unit)}
                                className={`px-3 py-1 rounded-full text-[11px] font-semibold capitalize ${
                                  editDurationUnit === unit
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

                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <select
                          value={editCategory}
                          onChange={(e) =>
                            setEditCategory(e.target.value as GoalDomainCategory)
                          }
                          aria-label="Category"
                          className="px-2 py-1.5 rounded-lg border border-[#CBD5E1] bg-white"
                        >
                          {domainOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <select
                          value={editPriority}
                          onChange={(e) =>
                            setEditPriority(e.target.value as 'high' | 'medium' | 'low')
                          }
                          aria-label="Priority"
                          className="px-2 py-1.5 rounded-lg border border-[#CBD5E1] bg-white"
                        >
                          <option value="high">High</option>
                          <option value="medium">Medium</option>
                          <option value="low">Low</option>
                        </select>
                        <input
                          type="number"
                          min={1}
                          max={14}
                          value={editWeeklyHours}
                          onChange={(e) =>
                            setEditWeeklyHours(Math.max(1, Number(e.target.value) || 1))
                          }
                          aria-label="Weekly hours"
                          className="px-2 py-1.5 rounded-lg border border-[#CBD5E1] bg-white tabular-nums"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleSaveEditGoal(goal.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-white bg-[#5B4DF0] hover:bg-[#4F46E5]"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Save & Rebuild Plan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${
                              goal.isSuggested
                                ? 'bg-[#EEF2FF] text-[#4338CA]'
                                : 'bg-[#ECFDF5] text-[#065F46]'
                            }`}
                          >
                            {goal.isSuggested ? 'Suggested Starter' : 'Personal Goal'} ·{' '}
                            {goal.priority}
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditingGoal(goal)}
                              aria-label={`Edit ${goal.title}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F8FAFF] border border-[#CBD5E1] text-[11px] font-semibold text-[#312E81] hover:bg-[#EEF2FF]"
                            >
                              <Edit3 className="w-3 h-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteGoal(goal.id);
                                flashBanner(
                                  `Removed "${goal.title}" and updated your personalized timetable.`
                                );
                              }}
                              aria-label={`Delete ${goal.title}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </div>
                        </div>

                        <h3 className="text-base font-bold text-[#1E1B4B] leading-snug">
                          {goal.title}
                        </h3>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          {goal.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#4338CA] tabular-nums">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F3FF] border border-[#E0E7FF]">
                            <Clock className="w-3 h-3" />
                            Timeframe: {formatGoalDurationLabel(goal)}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[#F8FAFF] border border-[#E2E8F0] text-[#475569]">
                            Due {goal.targetDateISO}
                          </span>
                        </div>

                        {goal.whyItMatters && (
                          <div className="p-2.5 rounded-xl bg-[#F8FAFF] border border-[#EEF2FF] text-xs text-[#312E81]">
                            <strong>Why it helps: </strong>
                            {goal.whyItMatters}
                          </div>
                        )}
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
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 4: PERSONALIZED TIMETABLE PREVIEW */}
      <section className="careeros-surface careeros-glass rounded-[28px] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1E1B4B] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#5B4DF0]" />
              Personalized Timetable Preview ({profile.dailyStudyMinutes} min/day ·{' '}
              {profile.preferredStudyDays.join(', ')})
            </h2>
            <p className="text-xs text-[#64748B]">
              Automatically balances your {shortTermGoals.length} active goal
              {shortTermGoals.length === 1 ? '' : 's'} and gives higher priority to shorter days/months targets.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#5B4DF0] hover:bg-[#4F46E5]"
          >
            Open Full Daily Timetable
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {previewDates.length === 0 ? (
          <p className="text-xs text-[#64748B]">
            Add a short-term goal or select a long-term career path above to generate your personalized study timetable.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {previewDates.map((d) => {
              const tasks = previewDayMap.get(d) || [];
              const mins = tasks.reduce((s, t) => s + t.estimatedMinutes, 0);
              return (
                <div
                  key={d}
                  className="rounded-2xl bg-white/90 border border-[#E0E7FF] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1E1B4B] tabular-nums">
                      {d === todayISO ? `${d} (Today)` : d}
                    </span>
                    <span className="font-mono text-[#5B4DF0] tabular-nums">{mins} min</span>
                  </div>
                  <div className="space-y-1.5">
                    {tasks.map((t) => (
                      <div
                        key={t.id}
                        className="p-2 rounded-xl bg-[#F8FAFF] border border-[#EEF2FF]"
                      >
                        <div className="text-xs font-semibold text-[#1E1B4B] line-clamp-1">
                          {t.title}
                        </div>
                        <div className="text-[11px] text-[#64748B] truncate">
                          {t.goalLabel} · {t.estimatedMinutes}m
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
