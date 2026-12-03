import React, { useState } from 'react';
import { AlertTriangle, Bell, Check, Cpu, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  ACADEMIC_LEVEL_LABELS,
  BTECH_BRANCHES,
  BTECH_INTEREST_OPTIONS,
  CAREER_PATHS,
  MPC_INTEREST_OPTIONS,
} from '../data/careerContent';
import type {
  AcademicLevel,
  AppState,
  BTechBranch,
  CareerPathId,
  LearningStyle,
  StudentProfile,
} from '../types';

interface SettingsViewProps {
  state: AppState;
  geminiConfigured: boolean;
  onUpdateProfile: (patch: Partial<StudentProfile>, regenerateRoadmap?: boolean) => void;
  onResetDemoData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  geminiConfigured,
  onUpdateProfile,
  onResetDemoData,
}) => {
  const { profile } = state;
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [goalDraft, setGoalDraft] = useState(profile.careerGoal);
  const [levelDraft, setLevelDraft] = useState<AcademicLevel>(profile.academicLevel);
  const [branchDraft, setBranchDraft] = useState<BTechBranch | ''>(profile.branch);
  const [pathDraft, setPathDraft] = useState<CareerPathId>(profile.selectedPathId);
  const [saveNotice, setSaveNotice] = useState('');
  const [browserNotifMsg, setBrowserNotifMsg] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const isMpcDraft = levelDraft === '12th_mpc';
  const interestPool = isMpcDraft ? MPC_INTEREST_OPTIONS : BTECH_INTEREST_OPTIONS;
  const selectablePaths: CareerPathId[] = isMpcDraft
    ? ['tech_explorer', 'ai_ml', 'app_dev', 'iot_robotics']
    : ['full_stack', 'ai_ml', 'data_science', 'cybersecurity', 'cloud_devops', 'app_dev', 'iot_robotics'];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    const levelChanged = levelDraft !== profile.academicLevel;
    const pathChanged = pathDraft !== profile.selectedPathId;

    onUpdateProfile(
      {
        name: nameDraft.trim(),
        careerGoal: goalDraft.trim(),
        academicLevel: levelDraft,
        branch: isMpcDraft ? '' : branchDraft || 'CSE',
        selectedPathId: pathDraft,
        studyDaysPerWeek:
          levelChanged && levelDraft === '12th_mpc'
            ? 2
            : levelChanged && profile.academicLevel === '12th_mpc'
            ? 4
            : profile.studyDaysPerWeek,
      },
      levelChanged || pathChanged
    );
    setSaveNotice(
      levelChanged || pathChanged
        ? 'Profile saved and roadmap updated for your academic level and selected track.'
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
          Update your academic level, learning schedule, notification preferences, and accessibility controls.
        </p>
      </section>

      {/* Profile & Academic Level Form */}
      <form
        onSubmit={handleSaveProfile}
        className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-5"
      >
        <h2 className="text-base font-bold text-[#1E1B4B]">Student Profile & Academic Level</h2>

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
              Academic Level
            </label>
            <select
              id="settings-level"
              value={levelDraft}
              onChange={(e) => {
                const next = e.target.value as AcademicLevel;
                setLevelDraft(next);
                if (next === '12th_mpc') {
                  setPathDraft('tech_explorer');
                } else if (pathDraft === 'tech_explorer') {
                  setPathDraft('full_stack');
                }
              }}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
            >
              {(['12th_mpc', 'btech_1', 'btech_2', 'btech_3'] as AcademicLevel[]).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {ACADEMIC_LEVEL_LABELS[lvl]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-xs text-[#64748B]">
          Changing your academic level updates your dashboard tone, recommended roadmap stages, and eligible sample opportunities.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {!isMpcDraft && (
            <div>
              <label htmlFor="settings-branch" className="block text-xs font-semibold text-[#312E81] mb-1.5">
                B.Tech Branch
              </label>
              <select
                id="settings-branch"
                value={branchDraft}
                onChange={(e) => setBranchDraft(e.target.value as BTechBranch)}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
              >
                {BTECH_BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="settings-path" className="block text-xs font-semibold text-[#312E81] mb-1.5">
              Career / Exploration Track
            </label>
            <select
              id="settings-path"
              value={pathDraft}
              onChange={(e) => setPathDraft(e.target.value as CareerPathId)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
            >
              {selectablePaths.map((pid) => (
                <option key={pid} value={pid}>
                  {CAREER_PATHS[pid].title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="settings-goal" className="block text-xs font-semibold text-[#312E81] mb-1.5">
            Personal Career / Learning Goal
          </label>
          <input
            id="settings-goal"
            type="text"
            value={goalDraft}
            onChange={(e) => setGoalDraft(e.target.value)}
            placeholder="Describe what you're aiming for this semester..."
            className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B]"
          />
        </div>

        {/* Interests */}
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

        {/* Learning Style & Weekly Cadence */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
            >
              <option value="mixed">Balanced Mix</option>
              <option value="visual_videos">Visual & Short Videos</option>
              <option value="hands_on">Hands-On Mini Activities</option>
              <option value="reading_notes">Clear Notes & Summaries</option>
            </select>
          </div>

          <div>
            <label htmlFor="settings-days" className="block text-xs font-semibold text-[#312E81] mb-1.5">
              Study Days per Week
            </label>
            <select
              id="settings-days"
              value={profile.studyDaysPerWeek}
              onChange={(e) =>
                onUpdateProfile({ studyDaysPerWeek: Number(e.target.value) })
              }
              className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-white"
            >
              {[1, 2, 3, 4, 5, 6].map((d) => (
                <option key={d} value={d}>
                  {d} {d === 1 ? 'day' : 'days'} / week
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA]"
          >
            <Check className="w-4 h-4" />
            Save Profile Changes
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
          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#1E1B4B]">In-App Notifications</p>
              <p className="text-xs text-[#64748B]">
                Show alerts inside CareerOS for saved opportunity deadlines and unlocked achievements.
              </p>
            </div>
            <input
              type="checkbox"
              checked={profile.remindersEnabled}
              onChange={(e) => onUpdateProfile({ remindersEnabled: e.target.checked })}
              className="h-5 w-5 accent-[#4F46E5]"
            />
          </label>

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
              Mentor Engine:{' '}
              {geminiConfigured
                ? 'Gemini Server Integration Active (with local fallback)'
                : 'Local Demo Mentor Mode (Gemini key not configured)'}
            </span>
          </div>
          <p>
            Opportunities, roadmaps, and notifications run locally in your browser using versioned storage. Demo sample opportunities are labeled explicitly and are not live external feeds.
          </p>
        </div>

        <div className="pt-2 border-t border-[#EEF2FF] flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#1E1B4B]">Reset Demo Data</p>
            <p className="text-xs text-[#64748B]">
              Clears your saved profile, progress, quiz scores, and restarts onboarding.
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
