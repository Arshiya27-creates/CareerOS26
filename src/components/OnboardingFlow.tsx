import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Compass,
  GraduationCap,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  ACADEMIC_LEVEL_LABELS,
  BTECH_BRANCHES,
  BTECH_INTEREST_OPTIONS,
  CAREER_PATHS,
  computeDiscoveryRecommendations,
  DISCOVERY_QUESTIONS,
  MPC_INTEREST_OPTIONS,
  PRIOR_SKILL_OPTIONS,
} from '../data/careerContent';
import type {
  AcademicLevel,
  BTechBranch,
  CareerPathId,
  DiscoveryAnswers,
  LearningStyle,
  StudentProfile,
} from '../types';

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
    desc: 'Small guided exercises, sketches, and practical tasks',
  },
  {
    value: 'reading_notes',
    label: 'Clear Notes & Summaries',
    desc: 'Structured written breakdowns and quick-check quizzes',
  },
  {
    value: 'mixed',
    label: 'Balanced Mix',
    desc: 'Short explanations paired with videos and practice prompts',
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
  const [showDiscoveryInline, setShowDiscoveryInline] = useState<boolean>(
    profile.academicLevel === 'btech_1' || !profile.hasExistingGoal
  );

  const isMpc = profile.academicLevel === '12th_mpc';
  const isBtech1 = profile.academicLevel === 'btech_1';
  const isBtech23 = profile.academicLevel === 'btech_2' || profile.academicLevel === 'btech_3';

  const stepsMeta = useMemo(
    () => [
      { id: 'welcome', label: 'You & Level' },
      { id: 'interests', label: isMpc ? 'Curiosity & Pace' : 'Branch & Skills' },
      { id: 'path', label: isMpc ? 'Starter Path' : 'Career Discovery' },
      { id: 'schedule', label: 'Schedule & Reminders' },
      { id: 'review', label: 'Review' },
    ],
    [isMpc]
  );

  const safeStep = Math.min(Math.max(step, 0), stepsMeta.length - 1);
  const interestOptions = isMpc ? MPC_INTEREST_OPTIONS : BTECH_INTEREST_OPTIONS;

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

  const selectablePaths = useMemo(() => {
    const ids: CareerPathId[] = isMpc
      ? ['tech_explorer', 'ai_ml', 'app_dev', 'iot_robotics']
      : ['full_stack', 'ai_ml', 'data_science', 'cybersecurity', 'cloud_devops', 'app_dev', 'iot_robotics'];
    return ids.map((id) => CAREER_PATHS[id]);
  }, [isMpc]);

  const handleSelectLevel = (level: AcademicLevel) => {
    setErrorMsg('');
    const nextPatch: Partial<StudentProfile> = {
      academicLevel: level,
      studyDaysPerWeek: level === '12th_mpc' ? 2 : 4,
    };
    if (level === '12th_mpc') {
      nextPatch.branch = '';
      nextPatch.selectedPathId = 'tech_explorer';
      nextPatch.hasExistingGoal = false;
      nextPatch.completedPriorSkills = [];
    } else if (profile.selectedPathId === 'tech_explorer') {
      nextPatch.selectedPathId = 'full_stack';
    }
    if (level === 'btech_1') {
      setShowDiscoveryInline(true);
    }
    onUpdateProfile(nextPatch);
  };

  const toggleInterest = (item: string) => {
    const exists = profile.interests.includes(item);
    const updated = exists
      ? profile.interests.filter((i) => i !== item)
      : [...profile.interests, item];
    onUpdateProfile({ interests: updated });
  };

  const toggleSkill = (skill: string) => {
    const exists = profile.completedPriorSkills.includes(skill);
    const updated = exists
      ? profile.completedPriorSkills.filter((s) => s !== skill)
      : [...profile.completedPriorSkills, skill];
    onUpdateProfile({ completedPriorSkills: updated });
  };

  const handleNext = () => {
    setErrorMsg('');
    if (safeStep === 0) {
      if (!profile.name.trim()) {
        setErrorMsg('Please enter your display name so CareerOS can personalize your space.');
        return;
      }
    }
    if (safeStep === 1) {
      if (!isMpc && !profile.branch) {
        setErrorMsg('Please select your B.Tech branch so recommendations match your coursework.');
        return;
      }
      if (profile.interests.length === 0) {
        setErrorMsg('Select at least one area you are curious about.');
        return;
      }
    }
    if (safeStep === 2 && !profile.selectedPathId) {
      setErrorMsg('Choose a starting learning path—you can change it anytime later.');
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
      setErrorMsg('Please enter your name first before jumping to the dashboard.');
      return;
    }
    if (!isMpc && !profile.branch) {
      onUpdateProfile({ branch: 'CSE' });
    }
    onComplete();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EEF4FF] via-[#F7F6FF] to-[#EDE9FE] text-[#1E1B4B] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full mx-auto">
        {/* Top brand bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <img
              src="/src/assets/images/mentor_emblem_1796283426190.jpg"
              alt="CareerOS Companion Emblem"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-xl object-cover border border-[#C7D2FE] shadow-sm"
            />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#1E1B4B]">CareerOS</h1>
              <p className="text-xs text-[#4F46E5] font-medium">Your AI Career Companion</p>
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
        <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-[#E0E7FF] shadow-[0_20px_50px_-24px_rgba(67,56,202,0.18)] overflow-hidden">
          {/* Progress header */}
          <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-[#EEF2FF] bg-gradient-to-r from-[#F8FAFF] to-[#F5F3FF]">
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

            {/* STEP 0: Name & Academic Level */}
            {safeStep === 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B] mb-2">
                      Let’s tailor CareerOS to where you are right now
                    </h2>
                    <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                      Your answers adjust the dashboard, pacing, mentor tone, and opportunities—all saved locally on your device.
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
                      Select your current academic stage
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(
                        [
                          {
                            id: '12th_mpc',
                            title: '12th Grade MPC',
                            hint: 'Light 2-day/week tech exploration alongside boards',
                          },
                          {
                            id: 'btech_1',
                            title: 'B.Tech 1st Year',
                            hint: 'Discover paths within your branch & start light projects',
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
                        ] as { id: AcademicLevel; title: string; hint: string }[]
                      ).map((lvl) => {
                        const active = profile.academicLevel === lvl.id;
                        return (
                          <button
                            key={lvl.id}
                            type="button"
                            onClick={() => handleSelectLevel(lvl.id)}
                            className={`text-left p-4 rounded-2xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] ${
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
                  <div className="rounded-3xl overflow-hidden border border-[#E0E7FF] bg-[#F5F7FF]">
                    <img
                      src="/src/assets/images/hero_career_companion_1796283426004.jpg"
                      alt="Ascending glass pathway illustration"
                      referrerPolicy="no-referrer"
                      className="w-full h-48 sm:h-56 object-cover"
                    />
                    <div className="p-5 space-y-2">
                      <p className="text-xs font-semibold text-[#4F46E5]">
                        Thoughtful Guidance, Zero Overwhelm
                      </p>
                      <p className="text-sm text-[#334155] leading-relaxed">
                        {isMpc
                          ? 'In 12th MPC, we keep things curious and calm—no college-level pressure or unrealistic daily quotas.'
                          : 'Your B.Tech roadmap adapts to your branch, prior skills, and whether you already have a goal in mind.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 1: Conditional Branch / Interests / Prior Skills */}
            {safeStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#1E1B4B] mb-1">
                    {isMpc
                      ? 'What areas of technology make you curious?'
                      : `Tell us about your ${ACADEMIC_LEVEL_LABELS[profile.academicLevel]} background`}
                  </h2>
                  <p className="text-sm text-[#475569]">
                    {isMpc
                      ? 'No prior coding experience needed—pick anything you would enjoy exploring calmly.'
                      : 'We use your branch and current comfort level to avoid repeating basics or jumping too far ahead.'}
                  </p>
                </div>

                {/* Branch selection ONLY for B.Tech students */}
                {!isMpc && (
                  <div>
                    <p className="text-sm font-semibold text-[#1E1B4B] mb-2">
                      Your B.Tech Engineering Branch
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
                              onUpdateProfile({ branch: b as BTechBranch });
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
                  </div>
                )}

                {/* Interests */}
                <div>
                  <p className="text-sm font-semibold text-[#1E1B4B] mb-2">
                    {isMpc
                      ? 'Pick 1 or more topics you’d like to explore (CSE, Apps, AI, IoT, Robotics…)'
                      : 'Select your current areas of interest'}
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {interestOptions.map((item) => {
                      const active = profile.interests.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            setErrorMsg('');
                            toggleInterest(item);
                          }}
                          className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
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

                {/* Familiarity & Learning Style */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-semibold text-[#1E1B4B] mb-2">
                      Current familiarity with coding & tech
                    </p>
                    <div className="space-y-2">
                      {(
                        [
                          {
                            value: 'beginner',
                            label: isMpc
                              ? 'Total beginner (just starting to explore)'
                              : 'Beginner (just getting comfortable)',
                          },
                          {
                            value: 'some_coding',
                            label: 'Tried a few basics (HTML, Python, or C loops)',
                          },
                          {
                            value: 'intermediate',
                            label: isMpc
                              ? 'Built a few small school/personal scripts'
                              : 'Built small projects or coursework labs',
                          },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => onUpdateProfile({ familiarity: opt.value })}
                          className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-colors ${
                            profile.familiarity === opt.value
                              ? 'bg-[#EEF2FF] border-[#6366F1] text-[#1E1B4B] font-medium'
                              : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#C7D2FE]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#1E1B4B] mb-2">
                      Preferred learning style
                    </p>
                    <div className="space-y-2">
                      {LEARNING_STYLE_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => onUpdateProfile({ learningStyle: opt.value })}
                          className={`w-full text-left px-4 py-2.5 rounded-xl border transition-colors ${
                            profile.learningStyle === opt.value
                              ? 'bg-[#EEF2FF] border-[#6366F1] text-[#1E1B4B]'
                              : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#C7D2FE]'
                          }`}
                        >
                          <div className="text-sm font-medium">{opt.label}</div>
                          <div className="text-xs text-[#64748B]">{opt.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* B.Tech 2nd/3rd year prior skills */}
                {isBtech23 && (
                  <div>
                    <p className="text-sm font-semibold text-[#1E1B4B] mb-2">
                      Skills or topics you already feel comfortable with (optional)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {PRIOR_SKILL_OPTIONS.map((skill) => {
                        const active = profile.completedPriorSkills.includes(skill);
                        return (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => toggleSkill(skill)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                              active
                                ? 'bg-[#E0E7FF] text-[#312E81] border-[#6366F1]'
                                : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#A5B4FC]'
                            }`}
                          >
                            {active ? '✓ ' : '+ '}
                            {skill}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: Career Goal / Discovery Quiz / Path Selection */}
            {safeStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#1E1B4B] mb-1">
                    {isMpc
                      ? 'Choose a gentle exploration path'
                      : isBtech1
                      ? 'Discover career paths in your engineering branch'
                      : 'Select your target path or take the discovery guide'}
                  </h2>
                  <p className="text-sm text-[#475569]">
                    Recommendations are educational guidance—not a fixed test—and you can switch anytime.
                  </p>
                </div>

                {/* B.Tech 2nd & 3rd Year: Ask if they already have a career goal */}
                {isBtech23 && (
                  <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-3">
                    <p className="text-sm font-semibold text-[#1E1B4B]">
                      Do you already have a career goal in mind?
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateProfile({ hasExistingGoal: true });
                          setShowDiscoveryInline(false);
                        }}
                        className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                          profile.hasExistingGoal
                            ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                            : 'bg-white text-[#334155] border-[#CBD5E1]'
                        }`}
                      >
                        Yes, I’ll pick my goal directly
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateProfile({ hasExistingGoal: false });
                          setShowDiscoveryInline(true);
                        }}
                        className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                          !profile.hasExistingGoal
                            ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                            : 'bg-white text-[#334155] border-[#CBD5E1]'
                        }`}
                      >
                        I’m unsure — help me discover options
                      </button>
                    </div>
                  </div>
                )}

                {/* Discovery Quiz (shown for B.Tech 1st year, or 2nd/3rd year when unsure, or optional for MPC) */}
                {(isBtech1 || (isBtech23 && showDiscoveryInline) || (isMpc && showDiscoveryInline)) && (
                  <div className="space-y-4 p-5 rounded-2xl bg-[#F5F7FF] border border-[#E0E7FF]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Compass className="w-4 h-4 text-[#4F46E5]" />
                        <h3 className="text-sm font-bold text-[#1E1B4B]">
                          Quick Career Discovery Check (Guidance Only)
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowDiscoveryInline(false)}
                        className="text-xs font-medium text-[#4F46E5] hover:underline"
                      >
                        Skip & browse all paths
                      </button>
                    </div>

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

                    {/* Transparent Recommendation Summary */}
                    <div className="pt-2 border-t border-[#E0E7FF]">
                      <p className="text-xs font-semibold text-[#4338CA] mb-2">
                        Top suggested matches based on your answers (click any to select):
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {recommendations.map((rec, idx) => {
                          const meta = CAREER_PATHS[rec.pathId];
                          const isChosen = profile.selectedPathId === rec.pathId;
                          return (
                            <button
                              key={rec.pathId}
                              type="button"
                              onClick={() =>
                                onUpdateProfile({
                                  selectedPathId: rec.pathId,
                                  careerGoal: profile.careerGoal || meta.title,
                                })
                              }
                              className={`text-left p-3.5 rounded-2xl border transition-all ${
                                isChosen
                                  ? 'bg-white border-[#4F46E5] ring-2 ring-[#C7D2FE]'
                                  : 'bg-white/80 border-[#E2E8F0] hover:border-[#818CF8]'
                              }`}
                            >
                              <div className="text-xs text-[#4F46E5] font-semibold mb-0.5">
                                {idx === 0 ? 'Best match' : `Option ${idx + 1}`}
                              </div>
                              <div className="font-bold text-sm text-[#1E1B4B] mb-1">
                                {meta.shortTitle}
                              </div>
                              <p className="text-xs text-[#64748B] leading-snug">
                                {rec.reasons[0]}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {isMpc && !showDiscoveryInline && (
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F5F7FF] border border-[#E0E7FF]">
                    <span className="text-sm text-[#334155]">
                      Want a 3-question check to see which beginner tech area fits you best?
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowDiscoveryInline(true)}
                      className="px-4 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#C7D2FE] text-[#4338CA] hover:bg-[#EEF2FF] whitespace-nowrap"
                    >
                      Try quick guide
                    </button>
                  </div>
                )}

                {/* Direct Path Cards */}
                <div>
                  <p className="text-sm font-semibold text-[#1E1B4B] mb-2.5">
                    {isMpc
                      ? 'Pick your exploration focus (default: Tech & Engineering Explorer)'
                      : 'Choose or compare your active roadmap track'}
                  </p>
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
                              careerGoal: profile.careerGoal || path.title,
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
                          <p className="text-xs text-[#475569] leading-relaxed mb-2">
                            {path.tagline}
                          </p>
                          <div className="text-xs text-[#64748B]">
                            {path.difficultyLabel} · {path.weeklyHoursHint}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="career-goal-input"
                    className="block text-sm font-semibold text-[#1E1B4B] mb-1.5"
                  >
                    Personal goal statement (optional)
                  </label>
                  <input
                    id="career-goal-input"
                    type="text"
                    value={profile.careerGoal}
                    onChange={(e) => onUpdateProfile({ careerGoal: e.target.value })}
                    placeholder={
                      isMpc
                        ? 'e.g., Explore CSE & AI calmly before college without hurting board prep'
                        : 'e.g., Build 2 full-stack projects and prepare for summer internships'
                    }
                    maxLength={140}
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white text-sm text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  />
                </div>
              </div>
            )}

            {/* STEP 3: Schedule & Reminders */}
            {safeStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#1E1B4B] mb-1">
                    Set a comfortable study rhythm
                  </h2>
                  <p className="text-sm text-[#475569]">
                    {isMpc
                      ? 'We default 12th MPC students to 2 relaxed study days per week—never pressuring daily streaks.'
                      : 'Choose how many days per week you want to make steady progress and how reminders behave.'}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-5 h-5 text-[#4F46E5]" />
                      <div>
                        <p className="text-sm font-semibold text-[#1E1B4B]">
                          Weekly study days target
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {isMpc
                            ? 'Recommended for 12th MPC: 2 days/week'
                            : 'Recommended for B.Tech: 3–5 days/week'}
                        </p>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-[#4F46E5] tabular-nums">
                      {profile.studyDaysPerWeek} days/wk
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5, 6].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => onUpdateProfile({ studyDaysPerWeek: days })}
                        className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors tabular-nums ${
                          profile.studyDaysPerWeek === days
                            ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                            : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#818CF8]'
                        }`}
                      >
                        {days} {days === 1 ? 'day' : 'days'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-start justify-between gap-4 p-4 rounded-2xl border border-[#E2E8F0] bg-white cursor-pointer hover:border-[#C7D2FE]">
                    <div>
                      <p className="text-sm font-semibold text-[#1E1B4B]">
                        In-app study & deadline reminders
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Show notifications inside CareerOS when a saved opportunity deadline is approaching or you earn an achievement.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={profile.remindersEnabled}
                      onChange={(e) => onUpdateProfile({ remindersEnabled: e.target.checked })}
                      className="mt-1 h-5 w-5 accent-[#4F46E5] rounded"
                    />
                  </label>

                  {profile.remindersEnabled && (
                    <div className="p-4 rounded-2xl border border-[#E2E8F0] bg-white flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#1E1B4B]">
                          Saved deadline alert window
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Notify inside the app when a saved sample opportunity closes soon.
                        </p>
                      </div>
                      <select
                        value={profile.deadlineAlertDays}
                        onChange={(e) =>
                          onUpdateProfile({ deadlineAlertDays: Number(e.target.value) })
                        }
                        aria-label="Saved deadline alert window"
                        className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm text-[#1E1B4B] bg-[#F8FAFF]"
                      >
                        <option value={7}>7 days before</option>
                        <option value={14}>14 days before</option>
                        <option value={30}>30 days before</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 4: Review & Finish */}
            {safeStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#1E1B4B] mb-1">
                    Ready to launch your CareerOS space, {profile.name}?
                  </h2>
                  <p className="text-sm text-[#475569]">
                    Review your starting setup below. Everything can be adjusted anytime in Settings or My Roadmap.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
                      <GraduationCap className="w-4 h-4" />
                      Student Profile
                    </div>
                    <p className="font-bold text-base text-[#1E1B4B]">{profile.name}</p>
                    <p className="text-sm text-[#475569]">
                      {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
                      {!isMpc && profile.branch ? ` · ${profile.branch}` : ''}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
                      <Layers className="w-4 h-4" />
                      Selected Learning Track
                    </div>
                    <p className="font-bold text-base text-[#1E1B4B]">
                      {CAREER_PATHS[profile.selectedPathId].title}
                    </p>
                    <p className="text-sm text-[#475569]">
                      {profile.careerGoal || CAREER_PATHS[profile.selectedPathId].tagline}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
                      <BookOpen className="w-4 h-4" />
                      Interests & Style
                    </div>
                    <p className="text-sm text-[#1E1B4B] font-medium">
                      {profile.interests.join(' · ') || 'General exploration'}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Style: {LEARNING_STYLE_OPTIONS.find((l) => l.value === profile.learningStyle)?.label}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
                      <Sparkles className="w-4 h-4" />
                      Cadence & Guidance Note
                    </div>
                    <p className="text-sm text-[#1E1B4B] font-medium">
                      {profile.studyDaysPerWeek} study days/week ·{' '}
                      {profile.remindersEnabled ? 'In-app reminders on' : 'Reminders paused'}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Roadmaps & opportunities include curated demo guidance—not live external feeds.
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
