import React, { useState } from 'react';
import { AlertTriangle, Bell, Check, Cpu, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  ACADEMIC_LEVEL_LABELS,
  BTECH_BRANCHES,
  CAREER_PATHS,
  getBranchInterestOptions,
  getSelectableCareerPathsForBranch,
} from '../data/careerContent';
import { DEPARTMENT_CONFIGS } from '../data/cseFirstYearData';
import type {
  AcademicLevel,
  AppState,
  BTechBranch,
  CareerPathId,
  ExperienceLevel,
  LearningStyle,
  PreferredStudyTime,
  ReminderFrequency,
  SalaryGeography,
  StudentProfile,
} from '../types';
import { WEEKDAY_NAMES } from '../utils/studyPlanner';

interface SettingsViewProps {
  state: AppState;
  geminiConfigured: boolean;
  onUpdateProfile: (
    patch: Partial<StudentProfile>,
    regenerateRoadmap?: boolean,
    rebalancePlanner?: boolean
  ) => void;
  onResetDemoData: () => void;
  onReplayMascotTour?: () => void;
}

const COMMON_TIMEZONES = [
  'Asia/Kolkata',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Singapore',
  'UTC',
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  geminiConfigured,
  onUpdateProfile,
  onResetDemoData,
  onReplayMascotTour,
}) => {
  const { profile } = state;
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [goalDraft, setGoalDraft] = useState(profile.careerGoal);
  const [levelDraft, setLevelDraft] = useState<AcademicLevel>(profile.academicLevel);
  const [branchDraft, setBranchDraft] = useState<BTechBranch | ''>(profile.branch);
  const [expDraft, setExpDraft] = useState<ExperienceLevel>(profile.experienceLevel);
  const [pathDraft, setPathDraft] = useState<CareerPathId>(profile.selectedPathId);
  const [dailyMinutesDraft, setDailyMinutesDraft] = useState<number>(profile.dailyStudyMinutes);
  const [studyDaysDraft, setStudyDaysDraft] = useState<string[]>(profile.preferredStudyDays);
  const [studyTimeDraft, setStudyTimeDraft] = useState<PreferredStudyTime>(
    profile.preferredStudyTime
  );
  const [tzDraft, setTzDraft] = useState(profile.timezone);
  const [yearEndDraft, setYearEndDraft] = useState(profile.academicYearEndISO);
  const [salaryGeoDraft, setSalaryGeoDraft] = useState<SalaryGeography>(profile.salaryGeography);

  const [saveNotice, setSaveNotice] = useState('');
  const [browserNotifMsg, setBrowserNotifMsg] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const isMpcDraft = levelDraft === '12th_mpc';
  const activeBranchDraft: BTechBranch | '' = isMpcDraft ? '' : branchDraft || 'CSE';
  const interestPool = getBranchInterestOptions(levelDraft, activeBranchDraft);
  const selectablePaths = getSelectableCareerPathsForBranch(levelDraft, activeBranchDraft);

  const timezoneOptions = COMMON_TIMEZONES.includes(tzDraft)
    ? COMMON_TIMEZONES
    : [tzDraft, ...COMMON_TIMEZONES];

  const toggleDay = (day: string) => {
    setStudyDaysDraft((prev) =>
      prev.includes(day)
        ? prev.length > 1
          ? prev.filter((d) => d !== day)
          : prev
        : [...prev, day]
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    const levelChanged = levelDraft !== profile.academicLevel;
    const branchChanged = (isMpcDraft ? '' : branchDraft || 'CSE') !== profile.branch;
    const pathChanged = pathDraft !== profile.selectedPathId;
    const scheduleChanged =
      dailyMinutesDraft !== profile.dailyStudyMinutes ||
      expDraft !== profile.experienceLevel ||
      yearEndDraft !== profile.academicYearEndISO ||
      tzDraft !== profile.timezone ||
      studyDaysDraft.join(',') !== profile.preferredStudyDays.join(',');

    onUpdateProfile(
      {
        name: nameDraft.trim(),
        careerGoal: goalDraft.trim(),
        degreeProgram: isMpcDraft ? '12th_MPC' : 'BTech',
        academicLevel: levelDraft,
        branch: isMpcDraft ? '' : branchDraft || 'CSE',
        experienceLevel: expDraft,
        familiarity: expDraft === 'exploring' ? 'some_coding' : 'beginner',
        selectedPathId: pathDraft,
        longTermGoalUndecided: pathDraft === 'undecided',
        dailyStudyMinutes: dailyMinutesDraft,
        preferredStudyDays: studyDaysDraft,
        studyDaysPerWeek: studyDaysDraft.length,
        preferredStudyTime: studyTimeDraft,
        timezone: tzDraft,
        academicYearEndISO: yearEndDraft,
        salaryGeography: salaryGeoDraft,
      },
      levelChanged || pathChanged,
      levelChanged || branchChanged || pathChanged || scheduleChanged
    );

    setSaveNotice(
      levelChanged || branchChanged || pathChanged || scheduleChanged
        ? 'Profile saved—roadmap & daily study plan updated (completed work preserved).'
        : 'Profile changes saved.'
    );
    window.setTimeout(() => setSaveNotice(''), 4000);
  };

  const handleToggleBrowserNotifications = async (enabled: boolean) => {
    setBrowserNotifMsg('');
    if (!enabled) {
      onUpdateProfile({ browserNotificationsEnabled: false });
      return;
    }
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserNotifMsg('Browser notifications are not supported in this browser. In-app reminders remain active.');
      return;
    }
    if (Notification.permission === 'granted') {
      onUpdateProfile({ browserNotificationsEnabled: true });
      setBrowserNotifMsg('Browser notifications enabled while CareerOS is open.');
      return;
    }
    if (Notification.permission === 'denied') {
      setBrowserNotifMsg(
        'Browser notification permission was previously denied. CareerOS remains fully usable with in-app notifications.'
      );
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      onUpdateProfile({ browserNotificationsEnabled: true });
      setBrowserNotifMsg('Browser permission granted for alerts while CareerOS is open.');
    } else {
      onUpdateProfile({ browserNotificationsEnabled: false });
      setBrowserNotifMsg('Permission not granted—you can still view all reminders inside the bell menu.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <section className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-1">
        <h1 className="text-2xl font-bold text-[#1E1B4B]">Settings & Personalization</h1>
        <p className="text-sm text-[#475569]">
          Update your degree, department, experience level, daily study schedule, timezone, and notification controls.
        </p>
      </section>

      {/* Profile, Branch & Study Budget Form */}
      <form
        onSubmit={handleSaveProfile}
        className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-5"
      >
        <h2 className="text-base font-bold text-[#1E1B4B]">Student Profile, Branch & Study Plan</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-name" className="block text-xs font-semibold text-[#312E81] mb-1.5">
              Display Name
            </label>
            <input
              id="settings-name"
              type="text"
              required
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B]"
            />
          </div>

          <div>
            <label htmlFor="settings-level" className="block text-xs font-semibold text-[#312E81] mb-1.5">
              Academic Program & Year
            </label>
            <select
              id="settings-level"
              value={levelDraft}
              onChange={(e) => {
                const next = e.target.value as AcademicLevel;
                setLevelDraft(next);
                const nextBranch: BTechBranch | '' =
                  next === '12th_mpc' ? '' : branchDraft || 'CSE';
                if (next !== '12th_mpc' && !branchDraft) {
                  setBranchDraft('CSE');
                }
                const allowed = getSelectableCareerPathsForBranch(next, nextBranch);
                if (!allowed.includes(pathDraft)) {
                  const fallbackPath = next === '12th_mpc' ? 'tech_explorer' : 'undecided';
                  setPathDraft(fallbackPath);
                  if (goalDraft === CAREER_PATHS[pathDraft]?.title) {
                    setGoalDraft('');
                  }
                }
              }}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
            >
              {(['btech_1', 'btech_2', 'btech_3', 'btech_4', '12th_mpc'] as AcademicLevel[]).map(
                (lvl) => (
                  <option key={lvl} value={lvl}>
                    {ACADEMIC_LEVEL_LABELS[lvl]}
                  </option>
                )
              )}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {!isMpcDraft && (
            <div>
              <label htmlFor="settings-branch" className="block text-xs font-semibold text-[#312E81] mb-1.5">
                B.Tech Department
              </label>
              <select
                id="settings-branch"
                value={branchDraft || 'CSE'}
                onChange={(e) => {
                  const nextBranch = e.target.value as BTechBranch;
                  setBranchDraft(nextBranch);
                  const allowed = getSelectableCareerPathsForBranch(levelDraft, nextBranch);
                  if (!allowed.includes(pathDraft)) {
                    setPathDraft('undecided');
                    if (goalDraft === CAREER_PATHS[pathDraft]?.title) {
                      setGoalDraft('');
                    }
                  }
                }}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
              >
                {BTECH_BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {DEPARTMENT_CONFIGS[b]?.displayName || b}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="settings-experience" className="block text-xs font-semibold text-[#312E81] mb-1.5">
              Experience Level
            </label>
            <select
              id="settings-experience"
              value={expDraft}
              onChange={(e) => setExpDraft(e.target.value as ExperienceLevel)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
            >
              <option value="beginner">Beginner / New to this</option>
              <option value="exploring">I know a little / Want to explore more</option>
            </select>
          </div>
        </div>

        {!isMpcDraft && branchDraft && DEPARTMENT_CONFIGS[branchDraft] && (
          <div className="p-3.5 rounded-2xl bg-[#EEF2FF]/80 border border-[#C7D2FE] text-xs text-[#312E81]">
            <strong>{DEPARTMENT_CONFIGS[branchDraft].shortLabel} Plan Included:</strong>{' '}
            {DEPARTMENT_CONFIGS[branchDraft].summary}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-path" className="block text-xs font-semibold text-[#312E81] mb-1.5">
              Long-Term Career Goal
            </label>
            <select
              id="settings-path"
              value={selectablePaths.includes(pathDraft) ? pathDraft : selectablePaths[0]}
              onChange={(e) => setPathDraft(e.target.value as CareerPathId)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
            >
              {selectablePaths.map((pid) => (
                <option key={pid} value={pid}>
                  {CAREER_PATHS[pid].title}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-[#64748B]">
              {isMpcDraft
                ? 'Showing exploratory career options suited for 12th MPC.'
                : `Showing career options matched to ${DEPARTMENT_CONFIGS[activeBranchDraft as BTechBranch]?.shortLabel || activeBranchDraft}.`}
            </p>
          </div>

          <div>
            <label htmlFor="settings-geo" className="block text-xs font-semibold text-[#312E81] mb-1.5">
              Career Explorer Salary Geography
            </label>
            <select
              id="settings-geo"
              value={salaryGeoDraft}
              onChange={(e) => setSalaryGeoDraft(e.target.value as SalaryGeography)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
            >
              <option value="India">India (INR CTC)</option>
              <option value="United States">United States (USD)</option>
              <option value="Remote / Global">Remote / Global</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="settings-goal" className="block text-xs font-semibold text-[#312E81] mb-1.5">
            Personal Note / Career Target
          </label>
          <input
            id="settings-goal"
            type="text"
            value={goalDraft}
            onChange={(e) => setGoalDraft(e.target.value)}
            placeholder="Describe what you're aiming for by end of year..."
            className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B]"
          />
        </div>

        {/* Daily Study Budget, Time & Preferred Days */}
        <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="settings-budget" className="block text-xs font-semibold text-[#312E81] mb-1.5">
                Daily Study Budget (1–2 hrs)
              </label>
              <select
                id="settings-budget"
                value={dailyMinutesDraft}
                onChange={(e) => setDailyMinutesDraft(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
              >
                <option value={60}>60 min (1 hour/day)</option>
                <option value={75}>75 min (1 hr 15m/day)</option>
                <option value={90}>90 min (1.5 hours/day)</option>
                <option value={105}>105 min (1 hr 45m/day)</option>
                <option value={120}>120 min (2 hours/day)</option>
              </select>
            </div>

            <div>
              <label htmlFor="settings-time" className="block text-xs font-semibold text-[#312E81] mb-1.5">
                Preferred Time of Day
              </label>
              <select
                id="settings-time"
                value={studyTimeDraft}
                onChange={(e) => setStudyTimeDraft(e.target.value as PreferredStudyTime)}
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
              >
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="evening">Evening</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>

            <div>
              <label htmlFor="settings-tz" className="block text-xs font-semibold text-[#312E81] mb-1.5">
                Local Timezone (Streak Clock)
              </label>
              <select
                id="settings-tz"
                value={tzDraft}
                onChange={(e) => setTzDraft(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
              >
                {timezoneOptions.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <p className="text-xs font-semibold text-[#312E81] mb-1.5">Preferred Study Days</p>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAY_NAMES.map((day) => {
                  const active = studyDaysDraft.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-[#5B4DF0] text-white border-[#5B4DF0]'
                          : 'bg-white text-[#475569] border-[#CBD5E1]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="settings-horizon" className="block text-xs font-semibold text-[#312E81] mb-1.5">
                Academic Year End Date
              </label>
              <input
                id="settings-horizon"
                type="date"
                value={yearEndDraft}
                onChange={(e) => setYearEndDraft(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#1E1B4B] tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Interests & Learning Style */}
        <div>
          <p className="text-xs font-semibold text-[#312E81] mb-2">Interests</p>
          <div className="flex flex-wrap gap-2">
            {interestPool.map((item) => {
              const active = profile.interests.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    const next = active
                      ? profile.interests.filter((i) => i !== item)
                      : [...profile.interests, item];
                    onUpdateProfile({ interests: next });
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border ${
                    active
                      ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#312E81]'
                      : 'bg-white border-[#E2E8F0] text-[#475569]'
                  }`}
                >
                  {active ? '✓ ' : ''}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="settings-style" className="block text-xs font-semibold text-[#312E81] mb-1.5">
            Learning Style
          </label>
          <select
            id="settings-style"
            value={profile.learningStyle}
            onChange={(e) =>
              onUpdateProfile({ learningStyle: e.target.value as LearningStyle })
            }
            className="w-full sm:w-72 px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
          >
            <option value="mixed">Balanced Mix</option>
            <option value="visual_videos">Visual & Short Videos</option>
            <option value="hands_on">Hands-On Mini Activities</option>
            <option value="reading_notes">Clear Notes & Summaries</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA]"
          >
            <Check className="w-4 h-4" />
            Save Profile & Rebalance Plan
          </button>
          {saveNotice && (
            <span className="text-xs font-semibold text-[#065F46]">{saveNotice}</span>
          )}
        </div>
      </form>

      {/* Reminders & Accessibility */}
      <section className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#4F46E5]" />
          <h2 className="text-base font-bold text-[#1E1B4B]">Reminders & Accessibility</h2>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF]">
            <div>
              <p className="text-sm font-semibold text-[#1E1B4B]">Reminder Frequency</p>
              <p className="text-xs text-[#64748B]">
                Controls in-app alerts for today’s study plan tasks and tracked opportunity deadlines.
              </p>
            </div>
            <select
              value={profile.reminderFrequency}
              onChange={(e) => {
                const freq = e.target.value as ReminderFrequency;
                onUpdateProfile({
                  reminderFrequency: freq,
                  remindersEnabled: freq !== 'off',
                });
              }}
              aria-label="Reminder frequency"
              className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#1E1B4B]"
            >
              <option value="daily">Daily Study + Deadlines</option>
              <option value="deadline_only">Deadlines Only</option>
              <option value="weekly">Weekly Digest</option>
              <option value="off">Off</option>
            </select>
          </div>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#1E1B4B]">
                Browser Notifications (while tab is open)
              </p>
              <p className="text-xs text-[#64748B]">
                Optional browser alerts when permission is granted. CareerOS does not send background pushes while closed.
              </p>
            </div>
            <input
              type="checkbox"
              checked={profile.browserNotificationsEnabled}
              onChange={(e) => handleToggleBrowserNotifications(e.target.checked)}
              className="h-5 w-5 accent-[#4F46E5]"
            />
          </label>

          {browserNotifMsg && (
            <p className="text-xs text-[#4338CA] px-2">{browserNotifMsg}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-[#E2E8F0] cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#1E1B4B]">High Contrast Borders</p>
                <p className="text-xs text-[#64748B]">Increases card outline contrast</p>
              </div>
              <input
                type="checkbox"
                checked={profile.highContrast}
                onChange={(e) => onUpdateProfile({ highContrast: e.target.checked })}
                className="h-5 w-5 accent-[#4F46E5]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-[#E2E8F0] cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#1E1B4B]">Reduce Motion</p>
                <p className="text-xs text-[#64748B]">Disables UI transitions</p>
              </div>
              <input
                type="checkbox"
                checked={profile.reducedMotion}
                onChange={(e) => onUpdateProfile({ reducedMotion: e.target.checked })}
                className="h-5 w-5 accent-[#4F46E5]"
              />
            </label>
          </div>
        </div>
      </section>

      {/* AI & Data Transparency + Reset */}
      <section className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#4F46E5]" />
          <h2 className="text-base font-bold text-[#1E1B4B]">AI & Local Data Status</h2>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-1.5 text-xs text-[#334155]">
          <div className="flex items-center gap-2 font-semibold text-[#1E1B4B]">
            <ShieldCheck className="w-4 h-4 text-[#4F46E5]" />
            <span>
              Mentor & Coach Engine:{' '}
              {geminiConfigured
                ? 'Gemini Server Integration Active (with rule-based fallback)'
                : 'Local Rule-Based Fallback Mode (Gemini API key not configured)'}
            </span>
          </div>
          <p>
            Study plans, fire streak ledgers, quiz results, and goals persist locally in your browser (`careeros_state_v3`). Sample opportunities and Career Explorer salary ranges are explicitly labeled with sources and verification dates.
          </p>
        </div>

        {onReplayMascotTour && (
          <div className="pt-2 border-t border-[#EEF2FF] flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#1E1B4B]">AI Companion Welcome Tour</p>
              <p className="text-xs text-[#64748B]">
                Revisit the interactive introduction to CareerOS sections and features.
              </p>
            </div>
            <button
              type="button"
              onClick={onReplayMascotTour}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-[#5B4DF0] bg-[#EEF2FF] border border-[#C7D2FE] hover:bg-[#E0DCFF]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Replay Welcome Tour
            </button>
          </div>
        )}

        <div className="pt-2 border-t border-[#EEF2FF] flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#1E1B4B]">Reset Demo Data</p>
            <p className="text-xs text-[#64748B]">
              Clears your saved profile, study plan, streak points, quiz scores, and restarts onboarding.
            </p>
          </div>

          {!confirmResetOpen ? (
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] hover:bg-[#FEE2E2]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset demo data
            </button>
          ) : (
            <div className="flex items-center gap-2 p-2 rounded-2xl bg-[#FEF2F2] border border-[#FECACA]">
              <AlertTriangle className="w-4 h-4 text-[#B91C1C]" />
              <span className="text-xs font-semibold text-[#991B1B]">Erase all saved progress?</span>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-3 py-1 rounded-full text-xs font-medium bg-white text-[#475569] border border-[#E2E8F0]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmResetOpen(false);
                  onResetDemoData();
                }}
                className="px-3.5 py-1 rounded-full text-xs font-semibold bg-[#DC2626] text-white"
              >
                Confirm Reset
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
