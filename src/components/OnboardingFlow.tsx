import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Compass,
  Globe,
  GraduationCap,
  Layers,
  Shield,
  Sparkles,
} from 'lucide-react';
import { CareerOSRocketLogo, CuteRobotAgent } from './CuteAgentIllustrations';
import {
  ACADEMIC_LEVEL_LABELS,
  BTECH_BRANCHES,
  CAREER_PATHS,
  computeDiscoveryRecommendations,
  DISCOVERY_QUESTIONS,
  getBranchInterestOptions,
  getSelectableCareerPathsForBranch,
} from '../data/careerContent';
import { getBranchSelfRatingSkills } from '../data/branchFirstYearData';
import { DEPARTMENT_CONFIGS } from '../data/cseFirstYearData';
import type {
  AcademicLevel,
  BTechBranch,
  CareerPathId,
  DiscoveryAnswers,
  ExperienceLevel,
  LearningStyle,
  PreferredStudyTime,
  StudentProfile,
} from '../types';
import { WEEKDAY_NAMES } from '../utils/studyPlanner';

interface OnboardingFlowProps {
  step: number;
  profile: StudentProfile;
  discoveryAnswers: DiscoveryAnswers;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onUpdateDiscovery: (patch: Partial<DiscoveryAnswers>) => void;
  onSetStep: (step: number) => void;
  onComplete: () => void;
}

const LEARNING_STYLE_OPTIONS: { value: LearningStyle; label: string; desc: string }[] = [
  {
    value: 'visual_videos',
    label: 'Visual & Short Videos',
    desc: 'Beginner-friendly video explanations and visual analogies',
  },
  {
    value: 'hands_on',
    label: 'Hands-On Mini Activities',
    desc: 'Small guided coding exercises and practical mini-projects',
  },
  {
    value: 'reading_notes',
    label: 'Clear Notes & Summaries',
    desc: 'Structured written breakdowns and quick-check quizzes',
  },
  {
    value: 'mixed',
    label: 'Balanced Mix',
    desc: 'Short explanations paired with practice prompts and quizzes',
  },
];



export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  step,
  profile,
  discoveryAnswers,
  onUpdateProfile,
  onUpdateDiscovery,
  onSetStep,
  onComplete,
}) => {
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [showDiscoveryInline, setShowDiscoveryInline] = useState<boolean>(false);

  const isMpc = profile.academicLevel === '12th_mpc';
  const branchCfg = profile.branch ? DEPARTMENT_CONFIGS[profile.branch] : undefined;
  const selfRatingSkills = useMemo(
    () => getBranchSelfRatingSkills(profile.branch),
    [profile.branch]
  );

  const stepsMeta = useMemo(
    () => [
      { id: 'welcome', label: 'Program & Year' },
      { id: 'background', label: isMpc ? 'Curiosity & Level' : 'Branch & Experience' },
      { id: 'path', label: 'Career Goal' },
      { id: 'schedule', label: 'Daily Budget & Timezone' },
      { id: 'review', label: 'Review & Launch' },
    ],
    [isMpc]
  );

  const safeStep = Math.min(Math.max(step, 0), stepsMeta.length - 1);
  const interestOptions = useMemo(
    () => getBranchInterestOptions(profile.academicLevel, profile.branch),
    [profile.academicLevel, profile.branch]
  );

  const recommendations = useMemo(
    () =>
      computeDiscoveryRecommendations(
        profile.academicLevel,
        profile.branch,
        profile.interests,
        discoveryAnswers
      ),
    [profile.academicLevel, profile.branch, profile.interests, discoveryAnswers]
  );

  const selectablePaths = useMemo(
    () =>
      getSelectableCareerPathsForBranch(profile.academicLevel, profile.branch).map(
        (id) => CAREER_PATHS[id]
      ),
    [profile.academicLevel, profile.branch]
  );

  const handleSelectLevel = (level: AcademicLevel) => {
    setErrorMsg('');
    const isNextMpc = level === '12th_mpc';
    const nextPatch: Partial<StudentProfile> = {
      academicLevel: level,
      degreeProgram: isNextMpc ? '12th_MPC' : 'BTech',
      studyDaysPerWeek: isNextMpc ? 2 : profile.preferredStudyDays.length || 5,
      dailyStudyMinutes: isNextMpc ? 45 : profile.dailyStudyMinutes || 90,
    };
    if (isNextMpc) {
      nextPatch.branch = '';
      nextPatch.selectedPathId = 'tech_explorer';
      nextPatch.longTermGoalUndecided = false;
    } else {
      if (!profile.branch) nextPatch.branch = 'CSE';
      if (profile.selectedPathId === 'tech_explorer') {
        nextPatch.selectedPathId = 'undecided';
        nextPatch.longTermGoalUndecided = true;
      }
    }
    onUpdateProfile(nextPatch);
  };

  const handleSelectExperience = (exp: ExperienceLevel) => {
    onUpdateProfile({
      experienceLevel: exp,
      familiarity: exp === 'beginner' ? 'beginner' : 'some_coding',
    });
  };

  const toggleInterest = (item: string) => {
    const exists = profile.interests.includes(item);
    const updated = exists
      ? profile.interests.filter((i) => i !== item)
      : [...profile.interests, item];
    onUpdateProfile({ interests: updated });
  };

  const toggleStudyDay = (day: string) => {
    const exists = profile.preferredStudyDays.includes(day);
    const updated = exists
      ? profile.preferredStudyDays.length > 1
        ? profile.preferredStudyDays.filter((d) => d !== day)
        : profile.preferredStudyDays
      : [...profile.preferredStudyDays, day];
    onUpdateProfile({
      preferredStudyDays: updated,
      studyDaysPerWeek: updated.length,
    });
  };

  const handleNext = () => {
    setErrorMsg('');
    if (safeStep === 0 && !profile.name.trim()) {
      setErrorMsg('Please enter your display name so CareerOS can personalize your space.');
      return;
    }
    if (safeStep === 1 && !isMpc && !profile.branch) {
      setErrorMsg('Please select your BTech department so CareerOS stays branch-aware.');
      return;
    }
    if (safeStep < stepsMeta.length - 1) {
      onSetStep(safeStep + 1);
    } else {
      onComplete();
    }
  };

  const handleQuickFinish = () => {
    if (!profile.name.trim()) {
      setErrorMsg('Please enter your name first before entering the dashboard.');
      return;
    }
    if (!isMpc && !profile.branch) {
      onUpdateProfile({ branch: 'CSE' });
    }
    onComplete();
  };

  return (
    <div className="careeros-canvas min-h-screen text-[#1E1B4B] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full mx-auto">
        {/* Top brand bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <CareerOSRocketLogo className="w-10 h-10" />
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#1E1B4B]">
                Career<span className="text-[#5B4DF0]">OS</span>
              </h1>
              <p className="text-xs text-[#5B4DF0] font-medium">Your AI Career Companion</p>
            </div>
          </div>

          {safeStep > 0 && profile.name.trim() && (
            <button
              type="button"
              onClick={handleQuickFinish}
              className="text-xs font-medium text-[#4338CA] hover:text-[#312E81] underline underline-offset-4 px-3 py-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]"
            >
              Finish with current defaults
            </button>
          )}
        </div>

        {/* Main Card */}
        <div className="careeros-glass rounded-[28px] overflow-hidden">
          {/* Progress header */}
          <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-[#EEF2FF] bg-gradient-to-r from-[#F8FAFF]/90 to-[#F3EFFF]/90">
            <div className="flex items-center justify-between text-xs text-[#4338CA] font-medium mb-3">
              <span>
                Step {safeStep + 1} of {stepsMeta.length} · {stepsMeta[safeStep].label}
              </span>
              <span className="tabular-nums">
                {Math.round(((safeStep + 1) / stepsMeta.length) * 100)}% setup
              </span>
            </div>
            <div
              className="w-full h-2 bg-[#E0E7FF] rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={safeStep + 1}
              aria-valuemin={1}
              aria-valuemax={stepsMeta.length}
              aria-label="Onboarding progress"
            >
              <div
                className="h-full bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] rounded-full transition-all duration-200"
                style={{ width: `${((safeStep + 1) / stepsMeta.length) * 100}%` }}
              />
            </div>
            <div className="hidden sm:flex items-center justify-between gap-2 mt-3">
              {stepsMeta.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={idx > safeStep && !profile.name.trim()}
                  onClick={() => {
                    if (idx <= safeStep || profile.name.trim()) {
                      setErrorMsg('');
                      onSetStep(idx);
                    }
                  }}
                  className={`text-xs font-medium transition-colors whitespace-nowrap ${
                    idx === safeStep
                      ? 'text-[#312E81] font-semibold'
                      : idx < safeStep
                      ? 'text-[#4F46E5] hover:underline'
                      : 'text-[#94A3B8]'
                  }`}
                >
                  {idx < safeStep ? '✓ ' : `${idx + 1}. `}
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Step Body */}
          <div className="p-6 sm:p-8">
            {errorMsg && (
              <div
                role="alert"
                className="mb-5 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#991B1B]"
              >
                {errorMsg}
              </div>
            )}

            {/* STEP 0: Name & Program/Year */}
            {safeStep === 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B] mb-2">
                      Turn your academic year into a supportive daily plan
                    </h2>
                    <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                      Whether you are completely new to tech or already know a little, CareerOS builds a realistic 1–2 hour study rhythm saved locally on your device.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="student-name"
                      className="block text-sm font-semibold text-[#1E1B4B] mb-2"
                    >
                      What should CareerOS call you?
                    </label>
                    <input
                      id="student-name"
                      type="text"
                      value={profile.name}
                      onChange={(e) => {
                        setErrorMsg('');
                        onUpdateProfile({ name: e.target.value });
                      }}
                      placeholder="e.g., Aarav, Ananya, Karthik"
                      maxLength={48}
                      className="w-full px-4 py-3 rounded-2xl border border-[#C7D2FE] bg-white text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#1E1B4B] mb-3">
                      Select your degree program & current year
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(
                        [
                          {
                            id: 'btech_1',
                            title: 'B.Tech 1st Year (Recommended)',
                            hint: 'Branch-specific foundation plan (CSE, CSM, ECE, EEE, Mechanical, Civil, AI & DS, IT) + 1–2 hr timetable',
                          },
                          {
                            id: 'btech_2',
                            title: 'B.Tech 2nd Year',
                            hint: 'Build core skills, projects, and hackathon experience',
                          },
                          {
                            id: 'btech_3',
                            title: 'B.Tech 3rd Year',
                            hint: 'Portfolio projects, internships & deadline tracking',
                          },
                          {
                            id: 'btech_4',
                            title: 'B.Tech 4th Year',
                            hint: 'Capstone delivery, placement prep & career readiness',
                          },
                          {
                            id: '12th_mpc',
                            title: '12th Grade MPC',
                            hint: 'Light 2-day/week exploration alongside board exams',
                          },
                        ] as { id: AcademicLevel; title: string; hint: string }[]
                      ).map((lvl) => {
                        const active = profile.academicLevel === lvl.id;
                        return (
                          <button
                            key={lvl.id}
                            type="button"
                            onClick={() => handleSelectLevel(lvl.id)}
                            className={`text-left p-3.5 rounded-2xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] ${
                              active
                                ? 'bg-[#EEF2FF] border-[#6366F1] shadow-sm'
                                : 'bg-white border-[#E2E8F0] hover:border-[#A5B4FC] hover:bg-[#F8FAFF]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="font-semibold text-sm text-[#1E1B4B]">
                                {lvl.title}
                              </span>
                              {active && (
                                <span className="w-5 h-5 rounded-full bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
                                  <Check className="w-3 h-3" />
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#475569] leading-relaxed">{lvl.hint}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-3xl overflow-hidden border border-white bg-gradient-to-b from-[#EEF2FF] via-[#F2EEFF] to-[#E2DDFE] p-6 text-center space-y-3 shadow-xs">
                    <div className="inline-block bg-white/95 rounded-2xl px-4 py-2 text-xs font-bold text-[#1E1B4B] shadow-xs">
                      Let’s build your future together!
                    </div>
                    <CuteRobotAgent className="w-36 h-36 mx-auto" />
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#5B4DF0]">
                        Branch-Aware & Supportive
                      </p>
                      <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                        {isMpc
                          ? 'In 12th MPC, we keep things curious and calm—zero college-level pressure.'
                          : 'BTech includes tailored 1st-year core plans across CSE, CSM, ECE, EEE, Mechanical, Civil, AI & DS, and IT paired with Career Explorer.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 1: Department + Experience Level + Optional Skill Self-Rating */}
            {safeStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#1E1B4B] mb-1">
                    {isMpc
                      ? 'What areas of technology make you curious?'
                      : `Your B.Tech Department & Starting Experience`}
                  </h2>
                  <p className="text-sm text-[#475569]">
                    {isMpc
                      ? 'Pick anything you would enjoy exploring calmly.'
                      : 'Both Beginner and Exploring experience levels receive the same core foundation goals for your branch—we adapt explanations and exploration depth to match you.'}
                  </p>
                </div>

                {!isMpc && (
                  <div className="space-y-2.5">
                    <p className="text-sm font-semibold text-[#1E1B4B]">
                      Select your B.Tech Department
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {BTECH_BRANCHES.map((b) => {
                        const active = profile.branch === b;
                        return (
                          <button
                            key={b}
                            type="button"
                            onClick={() => {
                              setErrorMsg('');
                              const nextBranch = b as BTechBranch;
                              const allowed = getSelectableCareerPathsForBranch(
                                profile.academicLevel,
                                nextBranch
                              );
                              const patch: Partial<StudentProfile> = { branch: nextBranch };
                              if (!allowed.includes(profile.selectedPathId)) {
                                patch.selectedPathId = 'undecided';
                                patch.longTermGoalUndecided = true;
                                if (
                                  profile.careerGoal === CAREER_PATHS[profile.selectedPathId]?.title
                                ) {
                                  patch.careerGoal = '';
                                }
                              }
                              onUpdateProfile(patch);
                            }}
                            className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors whitespace-nowrap ${
                              active
                                ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                                : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#818CF8]'
                            }`}
                          >
                            {b}
                          </button>
                        );
                      })}
                    </div>

                    {branchCfg && (
                      <div className="p-3.5 rounded-2xl bg-[#EEF2FF]/75 border border-[#C7D2FE] text-xs text-[#312E81]">
                        <strong>{branchCfg.displayName}:</strong> {branchCfg.summary}
                      </div>
                    )}
                  </div>
                )}

                {/* Two primary Experience Levels */}
                <div className="space-y-2.5">
                  <p className="text-sm font-semibold text-[#1E1B4B]">
                    Your experience with careers & programming
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        {
                          id: 'beginner',
                          title: 'Beginner / New to this',
                          desc: 'Plain-language onboarding, step-by-step dry runs, and zero assumed coding background.',
                        },
                        {
                          id: 'exploring',
                          title: 'I know a little / Want to explore more',
                          desc: 'Lighter recap with edge-case hints, deeper project suggestions, and faster exploration.',
                        },
                      ] as const
                    ).map((exp) => {
                      const active = profile.experienceLevel === exp.id;
                      return (
                        <button
                          key={exp.id}
                          type="button"
                          onClick={() => handleSelectExperience(exp.id)}
                          className={`text-left p-4 rounded-2xl border transition-all ${
                            active
                              ? 'bg-[#EEF2FF] border-[#5B4DF0] shadow-xs'
                              : 'bg-white border-[#E2E8F0] hover:border-[#A5B4FC]'
                          }`}
                        >
                          <div className="text-sm font-bold text-[#1E1B4B] mb-1">{exp.title}</div>
                          <p className="text-xs text-[#475569] leading-relaxed">{exp.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                  {profile.branch && !isMpc && (
                    <p className="text-xs text-[#4338CA] flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 shrink-0" />
                      Both options include friendly suggested {profile.branch} 1st-year goals that you can edit with your own days/months pace anytime.
                    </p>
                  )}
                </div>

                {/* Interests */}
                <div>
                  <p className="text-sm font-semibold text-[#1E1B4B] mb-2">
                    Areas you’re curious about (optional)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {interestOptions.map((item) => {
                      const active = profile.interests.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleInterest(item)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                            active
                              ? 'bg-[#EEF2FF] text-[#312E81] border-[#6366F1] font-semibold'
                              : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#A5B4FC]'
                          }`}
                        >
                          {active ? '✓ ' : ''}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Current Skill Self-Rating */}
                {!isMpc && (
                  <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-[#1E1B4B]">
                        Optional: Quick current skill self-rating (1 = brand new, 5 = comfortable)
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Helps tailor coach encouragement to your starting comfort.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selfRatingSkills.map((sk) => {
                        const val = profile.skillSelfRatings?.[sk.key] || 1;
                        return (
                          <div
                            key={sk.key}
                            className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-[#E2E8F0]"
                          >
                            <span className="text-xs font-medium text-[#1E1B4B]">{sk.label}</span>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={n}
                                  type="button"
                                  onClick={() =>
                                    onUpdateProfile({
                                      skillSelfRatings: {
                                        ...profile.skillSelfRatings,
                                        [sk.key]: n,
                                      },
                                    })
                                  }
                                  className={`w-6 h-6 rounded-full text-[11px] font-bold tabular-nums transition-colors ${
                                    val === n
                                      ? 'bg-[#5B4DF0] text-white'
                                      : 'bg-[#F1F5FF] text-[#475569] hover:bg-[#E0E7FF]'
                                  }`}
                                >
                                  {n}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: Long-Term Career Goal (Selectable or Undecided) */}
            {safeStep === 2 && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold text-[#1E1B4B] mb-1">
                      Long-term career direction (optional right now)
                    </h2>
                    <p className="text-sm text-[#475569]">
                      Pick an area that sounds interesting, stay Undecided and explore inside Career Explorer later, or try the 3-question discovery check.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDiscoveryInline((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    {showDiscoveryInline ? 'Hide Discovery Helper' : 'Help Me Decide'}
                  </button>
                </div>

                {showDiscoveryInline && (
                  <div className="space-y-4 p-5 rounded-2xl bg-[#F5F7FF] border border-[#E0E7FF]">
                    {DISCOVERY_QUESTIONS.map((q) => (
                      <div key={q.id} className="space-y-2">
                        <p className="text-sm font-medium text-[#1E1B4B]">
                          {(isMpc && q.mpcQuestion) || q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt) => {
                            const selected = discoveryAnswers[q.id] === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => onUpdateDiscovery({ [q.id]: opt.value })}
                                className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${
                                  selected
                                    ? 'bg-white border-[#4F46E5] text-[#1E1B4B] font-semibold shadow-sm'
                                    : 'bg-white/70 border-[#E2E8F0] text-[#475569] hover:bg-white'
                                }`}
                              >
                                {(isMpc && opt.mpcLabel) || opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[#E0E7FF]">
                      {recommendations.map((rec, idx) => {
                        const meta = CAREER_PATHS[rec.pathId];
                        return (
                          <button
                            key={rec.pathId}
                            type="button"
                            onClick={() =>
                              onUpdateProfile({
                                selectedPathId: rec.pathId,
                                longTermGoalUndecided: false,
                                careerGoal: meta.title,
                              })
                            }
                            className="text-left p-3.5 rounded-2xl border bg-white border-[#C7D2FE] hover:border-[#4F46E5]"
                          >
                            <div className="text-xs text-[#4F46E5] font-semibold">
                              {idx === 0 ? 'Top match' : `Match ${idx + 1}`}
                            </div>
                            <div className="font-bold text-sm text-[#1E1B4B]">{meta.shortTitle}</div>
                            <p className="text-xs text-[#64748B]">{rec.reasons[0]}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectablePaths.map((path) => {
                    const active = profile.selectedPathId === path.id;
                    return (
                      <button
                        key={path.id}
                        type="button"
                        onClick={() =>
                          onUpdateProfile({
                            selectedPathId: path.id,
                            longTermGoalUndecided: path.id === 'undecided',
                            careerGoal:
                              path.id === 'undecided'
                                ? `Explore ${profile.branch || 'engineering'} roles while completing 1st-year foundations`
                                : path.title,
                          })
                        }
                        className={`text-left p-4 rounded-2xl border transition-all ${
                          active
                            ? 'bg-[#EEF2FF] border-[#4F46E5] shadow-sm'
                            : 'bg-white border-[#E2E8F0] hover:border-[#A5B4FC]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-sm text-[#1E1B4B]">{path.title}</span>
                          {active && (
                            <span className="text-xs font-semibold text-[#4F46E5]">Selected</span>
                          )}
                        </div>
                        <p className="text-xs text-[#475569] leading-relaxed">{path.tagline}</p>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label
                    htmlFor="career-goal-input"
                    className="block text-sm font-semibold text-[#1E1B4B] mb-1.5"
                  >
                    Personal goal note (optional)
                  </label>
                  <input
                    id="career-goal-input"
                    type="text"
                    value={profile.careerGoal}
                    onChange={(e) => onUpdateProfile({ careerGoal: e.target.value })}
                    placeholder="e.g., Master C & Java in 1st year and publish 2 projects on GitHub"
                    maxLength={140}
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white text-sm text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  />
                </div>
              </div>
            )}

            {/* STEP 3: Daily Budget (1-2 hrs), Preferred Days/Times, Timezone & Reminders */}
            {safeStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#1E1B4B] mb-1">
                    Set a realistic daily study budget & schedule
                  </h2>
                  <p className="text-sm text-[#475569]">
                    We recommend 1 to 2 hours per study day so your plan stays sustainable alongside college lectures and labs.
                  </p>
                </div>

                {/* Daily Study Time Budget */}
                <div className="p-5 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-5 h-5 text-[#5B4DF0]" />
                      <div>
                        <p className="text-sm font-semibold text-[#1E1B4B]">
                          Available study time per study day
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Default target is between 1 and 2 hours (editable anytime).
                        </p>
                      </div>
                    </div>
                    <span className="text-base font-bold text-[#5B4DF0] tabular-nums">
                      {profile.dailyStudyMinutes} min/day
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { mins: 60, label: '60 min (1 hr)' },
                      { mins: 75, label: '75 min (1.25 hrs)' },
                      { mins: 90, label: '90 min (1.5 hrs · Recommended)' },
                      { mins: 105, label: '105 min (1.75 hrs)' },
                      { mins: 120, label: '120 min (2 hrs)' },
                    ].map((opt) => (
                      <button
                        key={opt.mins}
                        type="button"
                        onClick={() => onUpdateProfile({ dailyStudyMinutes: opt.mins })}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors tabular-nums ${
                          profile.dailyStudyMinutes === opt.mins
                            ? 'bg-[#5B4DF0] text-white border-[#5B4DF0]'
                            : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#818CF8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preferred Study Days & Time of Day */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white border border-[#E0E7FF] space-y-2.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B4B]">
                      <Calendar className="w-4 h-4 text-[#5B4DF0]" />
                      Preferred study days ({profile.preferredStudyDays.length}/wk)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {WEEKDAY_NAMES.map((day) => {
                        const active = profile.preferredStudyDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleStudyDay(day)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                              active
                                ? 'bg-[#5B4DF0] text-white border-[#5B4DF0]'
                                : 'bg-[#F8FAFF] text-[#64748B] border-[#CBD5E1]'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-[#E0E7FF] space-y-3">
                    <div>
                      <label
                        htmlFor="pref-study-time"
                        className="block text-xs font-semibold text-[#1E1B4B] mb-1"
                      >
                        Preferred study window
                      </label>
                      <select
                        id="pref-study-time"
                        value={profile.preferredStudyTime}
                        onChange={(e) =>
                          onUpdateProfile({
                            preferredStudyTime: e.target.value as PreferredStudyTime,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs bg-[#F8FAFF]"
                      >
                        <option value="morning">Morning (before classes)</option>
                        <option value="afternoon">Afternoon (between/after labs)</option>
                        <option value="evening">Evening (after college)</option>
                        <option value="flexible">Flexible</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="student-timezone"
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#1E1B4B] mb-1"
                      >
                        <Globe className="w-3.5 h-3.5 text-[#5B4DF0]" />
                        Your local timezone (for fire streak calendar days)
                      </label>
                      <input
                        id="student-timezone"
                        type="text"
                        value={profile.timezone}
                        onChange={(e) => onUpdateProfile({ timezone: e.target.value })}
                        placeholder="e.g., Asia/Kolkata"
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs bg-[#F8FAFF] font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Preferred Learning Style + Reminders */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#1E1B4B]">Preferred learning style</p>
                    <select
                      value={profile.learningStyle}
                      onChange={(e) =>
                        onUpdateProfile({ learningStyle: e.target.value as LearningStyle })
                      }
                      aria-label="Preferred learning style"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs bg-white"
                    >
                      {LEARNING_STYLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label} — {opt.desc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex items-start justify-between gap-3 p-3.5 rounded-2xl border border-[#E2E8F0] bg-white cursor-pointer">
                    <div>
                      <p className="text-xs font-bold text-[#1E1B4B]">
                        In-app study & deadline reminders
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        Gentle in-app alerts when planned tasks or bookmarked deadlines approach.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={profile.remindersEnabled}
                      onChange={(e) =>
                        onUpdateProfile({
                          remindersEnabled: e.target.checked,
                          reminderFrequency: e.target.checked ? 'daily' : 'off',
                        })
                      }
                      className="mt-1 h-4 w-4 accent-[#5B4DF0]"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* STEP 4: Review & Launch */}
            {safeStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#1E1B4B] mb-1">
                    Ready to launch your CareerOS plan, {profile.name}?
                  </h2>
                  <p className="text-sm text-[#475569]">
                    Review your starting setup. Everything can be adjusted later in Study Plan, Career Explorer, or Settings.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
                      <GraduationCap className="w-4 h-4" />
                      Student Setup
                    </div>
                    <p className="font-bold text-base text-[#1E1B4B]">{profile.name}</p>
                    <p className="text-xs sm:text-sm text-[#475569]">
                      {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
                      {!isMpc && profile.branch ? ` · ${profile.branch}` : ''} ·{' '}
                      {profile.experienceLevel === 'beginner'
                        ? 'Beginner / New to this'
                        : 'Knows a little / Exploring'}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
                      <Layers className="w-4 h-4" />
                      Long-Term Career Goal
                    </div>
                    <p className="font-bold text-base text-[#1E1B4B]">
                      {CAREER_PATHS[profile.selectedPathId].title}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {profile.careerGoal || CAREER_PATHS[profile.selectedPathId].tagline}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
                      <BookOpen className="w-4 h-4" />
                      Timetable & Timezone
                    </div>
                    <p className="text-sm text-[#1E1B4B] font-semibold tabular-nums">
                      {profile.dailyStudyMinutes} min/day · {profile.preferredStudyDays.join(', ')}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Timezone: {profile.timezone} · Window: {profile.preferredStudyTime}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
                      <Sparkles className="w-4 h-4" />
                      {!isMpc && profile.branch
                        ? `Suggested ${profile.branch} 1st-Year Goals`
                        : 'Light 12th MPC Exploration'}
                    </div>
                    <p className="text-xs text-[#334155] leading-relaxed">
                      {!isMpc && branchCfg
                        ? branchCfg.summary
                        : 'Includes Career Explorer, calm 2-day/week tech concepts, and board-friendly exploration.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Navigation */}
            <div className="mt-8 pt-5 border-t border-[#EEF2FF] flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={safeStep === 0}
                onClick={() => {
                  setErrorMsg('');
                  onSetStep(Math.max(0, safeStep - 1));
                }}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition-colors ${
                  safeStep === 0
                    ? 'opacity-40 cursor-not-allowed border-[#E2E8F0] text-[#94A3B8]'
                    : 'border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFF]'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:from-[#4338CA] hover:to-[#6D28D9] shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#4F46E5]"
              >
                {safeStep === stepsMeta.length - 1 ? 'Enter My Dashboard' : 'Continue'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
