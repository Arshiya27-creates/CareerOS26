import React, { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  Flame,
  Home,
  Map as MapIcon,
  Menu,
  MessageCircle,
  Search,
  Settings,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { CareerExplorerView } from './components/CareerExplorerView';
import {
  CareerOSRocketLogo,
  TrophyEmblemVisual,
} from './components/CuteAgentIllustrations';
import { DiscoveryModal } from './components/DiscoveryModal';
import { FloatingCompanionGuide } from './components/FloatingCompanionGuide';
import { GoalsView } from './components/GoalsView';
import { HomeDashboard } from './components/HomeDashboard';
import { LearnView } from './components/LearnView';
import { MascotWelcomeModal } from './components/MascotWelcomeModal';
import { MentorPanel } from './components/MentorPanel';
import { NotificationPopover } from './components/NotificationPopover';
import { OnboardingFlow } from './components/OnboardingFlow';
import { OpportunitiesView } from './components/OpportunitiesView';
import { RoadmapView } from './components/RoadmapView';
import { SearchModal } from './components/SearchModal';
import { SettingsView } from './components/SettingsView';
import { StudyPlannerView } from './components/StudyPlannerView';
import { TaskQuizModal } from './components/TaskQuizModal';
import { TrackProgressView } from './components/TrackProgressView';
import {
  ACADEMIC_LEVEL_LABELS,
  buildRoadmapForProfile,
  CAREER_PATHS,
  getSelectableCareerPathsForBranch,
} from './data/careerContent';
import { createBranchSuggestedGoals } from './data/branchFirstYearData';
import type {
  AppState,
  CareerPathId,
  DailyStudyTask,
  DiscoveryAnswers,
  MentorMessage,
  NavPage,
  NotificationItem,
  QuizResult,
  SalaryGeography,
  ShortTermGoal,
  StudentProfile,
  TechnicalEventLog,
  TopicStatus,
} from './types';
import { generateLocalDemoMentorReply } from './utils/mentorFallback';
import { safeFetchJson, streamMentorChat } from './utils/safeFetch';
import {
  createInitialStreakState,
  evaluateMissedDaysAndStreak,
  evaluateQualifyingCompletionForDate,
  getDefaultTimezone,
  getLocalDateStringInTimezone,
} from './utils/streakEngine';
import {
  buildWelcomeNotifications,
  computeDerivedStats,
  createDefaultState,
  ensureSuggestedGoals,
  evaluateAchievementsAndNotifications,
  loadAppState,
  recordActivityToday,
  saveAppState,
  STORAGE_KEY,
  syncRoadmapUnlocks,
} from './utils/storage';
import {
  buildOrRebalanceDailyPlan,
  generateRuleBasedStudyCoach,
  getDefaultAcademicYearEndISO,
} from './utils/studyPlanner';

const NAV_ITEMS: { id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'planner', label: 'Study Plan', icon: Calendar },
  { id: 'goals', label: 'Update Goals', icon: Target },
  { id: 'explorer', label: 'Career Explorer', icon: Compass },
  { id: 'roadmap', label: 'Flowchart', icon: MapIcon },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
  { id: 'progress', label: 'Track Progress', icon: TrendingUp },
  { id: 'ask', label: 'Ask CareerOS', icon: MessageCircle },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activePage, setActivePage] = useState<NavPage>('home');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedOppId, setSelectedOppId] = useState<string | null>(null);
  const [activeQuizTask, setActiveQuizTask] = useState<DailyStudyTask | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMentorDrawerOpen, setMobileMentorDrawerOpen] = useState(false);
  const [desktopMentorMinimized, setDesktopMentorMinimized] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [discoveryOpen, setDiscoveryOpen] = useState(false);
  const [manualTourOpen, setManualTourOpen] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [mentorSending, setMentorSending] = useState(false);
  const [mentorError, setMentorError] = useState('');
  const [pendingMentorPrompt, setPendingMentorPrompt] = useState<string | null>(null);
  const [coachLoading, setCoachLoading] = useState(false);

  // Persist every state transition safely
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Apply user accessibility preferences on document root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('high-contrast', Boolean(state.profile.highContrast));
    root.classList.toggle('reduce-motion', Boolean(state.profile.reducedMotion));
  }, [state.profile.highContrast, state.profile.reducedMotion]);

  // Reconcile ended missed days idempotently on focus and every 60s
  useEffect(() => {
    const reconcileStreak = () => {
      setState((prev) => {
        if (!prev.onboardingComplete) return prev;
        const tz = prev.profile.timezone || getDefaultTimezone();
        const nextStreak = evaluateMissedDaysAndStreak(prev.streak, tz);
        if (nextStreak === prev.streak) return prev;
        return { ...prev, streak: nextStreak };
      });
    };
    window.addEventListener('focus', reconcileStreak);
    const timer = window.setInterval(reconcileStreak, 60000);
    return () => {
      window.removeEventListener('focus', reconcileStreak);
      window.clearInterval(timer);
    };
  }, []);

  // Query server Gemini integration status honestly
  useEffect(() => {
    let active = true;
    safeFetchJson<{ geminiConfigured?: boolean }>('/api/ai/status', {}, 5000).then((res) => {
      if (active) setGeminiConfigured(Boolean(res.ok && res.data?.geminiConfigured));
    });
    return () => {
      active = false;
    };
  }, []);

  // Global Ctrl+K / Cmd+K search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (state.onboardingComplete) {
          setSearchOpen((open) => !open);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.onboardingComplete]);

  const commitState = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      const { earnedAchievementIds, notifications } = evaluateAchievementsAndNotifications(next);
      return {
        ...next,
        earnedAchievementIds,
        notifications,
      };
    });
  }, []);

  const handleNavigate = (page: NavPage, itemId?: string) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    setNotifOpen(false);
    if (page === 'learn' && itemId) {
      setSelectedTopicId(itemId);
    }
    if (page === 'opportunities' && itemId) {
      setSelectedOppId(itemId);
    }
  };

  // Onboarding handlers
  const handleUpdateOnboardingProfile = (patch: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const handleCompleteOnboarding = () => {
    setState((prev) => {
      const tz = prev.profile.timezone || getDefaultTimezone();
      const shortTermGoals = ensureSuggestedGoals(
        prev.profile,
        prev.shortTermGoals,
        prev.goalsCustomized
      );
      const dailyTasks = buildOrRebalanceDailyPlan(prev.profile, shortTermGoals, []);
      const stages = syncRoadmapUnlocks(
        buildRoadmapForProfile(
          prev.profile.academicLevel,
          prev.profile.selectedPathId,
          prev.profile.completedPriorSkills
        )
      );
      const notifications = buildWelcomeNotifications(prev.profile);
      return {
        ...prev,
        onboardingComplete: true,
        shortTermGoals,
        dailyTasks,
        streak: createInitialStreakState(tz),
        stages,
        notifications,
      };
    });
    setActivePage(state.profile.academicLevel !== '12th_mpc' ? 'planner' : 'home');
  };

  // Study Plan & Task Quiz handlers
  const handleTaskQuizPassed = (
    taskId: string,
    result: QuizResult,
    actualMinutes: number
  ) => {
    let earnedTodayNotification = false;
    let newPoints = 0;

    commitState((prev) => {
      const tz = prev.profile.timezone || getDefaultTimezone();
      const targetTask = prev.dailyTasks.find((t) => t.id === taskId);
      const targetDate = targetTask?.scheduledDateISO || getLocalDateStringInTimezone(tz);

      const updatedTasks = prev.dailyTasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'completed' as const,
              actualMinutesSpent: actualMinutes,
              lastQuizScorePercent: result.percentage,
              lastQuizAttemptAtISO: result.completedAtISO,
              completedAtISO: result.completedAtISO,
            }
          : t
      );

      const { nextStreak, newlyQualified } = evaluateQualifyingCompletionForDate(
        prev.streak,
        updatedTasks,
        targetDate,
        tz
      );

      if (newlyQualified) {
        earnedTodayNotification = true;
        newPoints = nextStreak.flamePoints;
      }

      return {
        ...prev,
        dailyTasks: updatedTasks,
        quizResults: [result, ...prev.quizResults],
        activityDates: recordActivityToday(prev.activityDates, tz),
        streak: nextStreak,
      };
    });

    if (
      earnedTodayNotification &&
      state.profile.browserNotificationsEnabled &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification('CareerOS Streak +1 🔥', {
          body: `All study tasks & quizzes passed! Total: ${newPoints} flame points.`,
        });
      } catch {
        // Ignore browser notification errors safely
      }
    }
  };

  const handleTaskQuizFailed = (taskId: string, result: QuizResult) => {
    commitState((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: t.status === 'completed' ? 'completed' : ('quiz_required' as const),
              lastQuizScorePercent: result.percentage,
              lastQuizAttemptAtISO: result.completedAtISO,
            }
          : t
      ),
      quizResults: [result, ...prev.quizResults],
    }));
  };

  const handleEditTask = (taskId: string, patch: Partial<DailyStudyTask>) => {
    commitState((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks
        .map((t) => (t.id === taskId ? { ...t, ...patch } : t))
        .sort((a, b) => a.scheduledDateISO.localeCompare(b.scheduledDateISO)),
    }));
  };

  const handleDeleteCustomTask = (taskId: string) => {
    commitState((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.filter((t) => !(t.id === taskId && t.isCustom)),
    }));
  };

  const handleAddCustomTask = (task: DailyStudyTask) => {
    commitState((prev) => ({
      ...prev,
      dailyTasks: [...prev.dailyTasks, task].sort((a, b) =>
        a.scheduledDateISO.localeCompare(b.scheduledDateISO)
      ),
    }));
  };

  const handleRebalancePlan = () => {
    commitState((prev) => ({
      ...prev,
      dailyTasks: buildOrRebalanceDailyPlan(
        prev.profile,
        prev.shortTermGoals,
        prev.dailyTasks
      ),
    }));
  };

  const handleUpdateScheduleSettings = (
    dailyMinutes: number,
    preferredDays: string[],
    rebalance: boolean
  ) => {
    commitState((prev) => {
      const nextProfile: StudentProfile = {
        ...prev.profile,
        dailyStudyMinutes: dailyMinutes,
        preferredStudyDays: preferredDays,
        studyDaysPerWeek: preferredDays.length,
      };
      return {
        ...prev,
        profile: nextProfile,
        dailyTasks: rebalance
          ? buildOrRebalanceDailyPlan(nextProfile, prev.shortTermGoals, prev.dailyTasks)
          : prev.dailyTasks,
      };
    });
  };

  const handleAddCustomGoal = (goal: ShortTermGoal) => {
    commitState((prev) => {
      const nextGoals = [...prev.shortTermGoals, { ...goal, isRequired: false }];
      return {
        ...prev,
        goalsCustomized: true,
        shortTermGoals: nextGoals,
        dailyTasks: buildOrRebalanceDailyPlan(prev.profile, nextGoals, prev.dailyTasks),
      };
    });
  };

  const handleUpdateGoal = (goalId: string, patch: Partial<ShortTermGoal>) => {
    commitState((prev) => {
      const nextGoals = prev.shortTermGoals.map((g) =>
        g.id === goalId ? { ...g, ...patch, isRequired: false } : g
      );
      return {
        ...prev,
        goalsCustomized: true,
        shortTermGoals: nextGoals,
        dailyTasks: buildOrRebalanceDailyPlan(prev.profile, nextGoals, prev.dailyTasks),
      };
    });
  };

  const handleDeleteCustomGoal = (goalId: string) => {
    commitState((prev) => {
      const nextGoals = prev.shortTermGoals.filter((g) => g.id !== goalId);
      return {
        ...prev,
        goalsCustomized: true,
        shortTermGoals: nextGoals,
        dailyTasks: buildOrRebalanceDailyPlan(prev.profile, nextGoals, prev.dailyTasks),
      };
    });
  };

  const handleRestoreSuggestedGoals = () => {
    commitState((prev) => {
      const tz = prev.profile.timezone || getDefaultTimezone();
      const todayISO = getLocalDateStringInTimezone(tz);
      const branch = prev.profile.branch || 'CSE';
      const suggested = createBranchSuggestedGoals(
        branch,
        prev.profile.academicYearEndISO || getDefaultAcademicYearEndISO(),
        todayISO
      );
      const existingIds = new Set(prev.shortTermGoals.map((g) => g.id));
      const existingTitles = new Set(
        prev.shortTermGoals.map((g) => g.title.trim().toLowerCase())
      );
      const additions = suggested.filter(
        (sg) =>
          !existingIds.has(sg.id) && !existingTitles.has(sg.title.trim().toLowerCase())
      );
      const nextGoals = [...prev.shortTermGoals, ...additions];
      return {
        ...prev,
        goalsCustomized: true,
        shortTermGoals: nextGoals,
        dailyTasks: buildOrRebalanceDailyPlan(prev.profile, nextGoals, prev.dailyTasks),
      };
    });
  };

  const handleLogTechnicalEvent = (ev: TechnicalEventLog) => {
    commitState((prev) => {
      const nextEvents = [ev, ...prev.technicalEvents];
      const nextGoals = prev.shortTermGoals.map((g) =>
        g.category === 'tech_events'
          ? { ...g, completedCount: nextEvents.length }
          : g
      );
      return {
        ...prev,
        technicalEvents: nextEvents,
        shortTermGoals: nextGoals,
        activityDates: recordActivityToday(prev.activityDates, prev.profile.timezone),
      };
    });
  };

  const handleDeleteTechnicalEvent = (evId: string) => {
    commitState((prev) => {
      const nextEvents = prev.technicalEvents.filter((e) => e.id !== evId);
      const nextGoals = prev.shortTermGoals.map((g) =>
        g.category === 'tech_events'
          ? { ...g, completedCount: nextEvents.length }
          : g
      );
      return {
        ...prev,
        technicalEvents: nextEvents,
        shortTermGoals: nextGoals,
      };
    });
  };

  const handleRefreshAiCoach = async () => {
    setCoachLoading(true);
    const tz = state.profile.timezone || getDefaultTimezone();
    const todayISO = getLocalDateStringInTimezone(tz);
    const todayTasks = state.dailyTasks.filter((t) => t.scheduledDateISO === todayISO);
    const recentQuiz = state.quizResults[0]
      ? `${state.quizResults[0].topicTitle}: ${state.quizResults[0].percentage}%`
      : undefined;

    if (geminiConfigured) {
      const pendingSummary = todayTasks
        .filter((t) => t.status !== 'completed')
        .map((t) => `${t.title} (${t.estimatedMinutes}m)`)
        .join('; ');
      const res = await safeFetchJson<{
        coach?: { message: string; whyTodayMatters: string; adaptationTip: string };
      }>(
        '/api/ai/coach',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: state.profile.name,
            branch: state.profile.branch || 'CSE',
            academicLevel: ACADEMIC_LEVEL_LABELS[state.profile.academicLevel],
            experienceLevel: state.profile.experienceLevel,
            dailyStudyMinutes: state.profile.dailyStudyMinutes,
            careerPath: state.profile.longTermGoalUndecided
              ? 'Still Exploring (Undecided)'
              : state.profile.careerGoal || CAREER_PATHS[state.profile.selectedPathId]?.title,
            todayTasks: pendingSummary || 'All scheduled tasks completed today',
            recentQuizSummary: recentQuiz,
            missedDaysCount: state.streak.penalizedMissedDates.length,
            flamePoints: state.streak.flamePoints,
          }),
        },
        9000
      );
      if (res.ok && res.data?.coach?.message) {
        commitState((prev) => ({
          ...prev,
          studyCoachNote: {
            message: res.data!.coach!.message,
            whyTodayMatters: res.data!.coach!.whyTodayMatters,
            adaptationTip: res.data!.coach!.adaptationTip,
            mode: 'gemini',
            updatedAtISO: new Date().toISOString(),
          },
        }));
        setCoachLoading(false);
        return;
      }
    }

    const ruleNote = generateRuleBasedStudyCoach(state);
    commitState((prev) => ({
      ...prev,
      studyCoachNote: ruleNote,
    }));
    setCoachLoading(false);
  };

  // Career Explorer handlers
  const handleSelectLongTermGoal = (
    pathId: CareerPathId,
    goalTitle: string,
    isUndecided: boolean
  ) => {
    commitState((prev) => {
      const nextProfile: StudentProfile = {
        ...prev.profile,
        selectedPathId: pathId,
        careerGoal: goalTitle,
        longTermGoalUndecided: isUndecided,
        hasExistingGoal: !isUndecided,
      };
      const newStages = syncRoadmapUnlocks(
        buildRoadmapForProfile(
          nextProfile.academicLevel,
          pathId,
          nextProfile.completedPriorSkills
        )
      );
      const nextTasks = buildOrRebalanceDailyPlan(
        nextProfile,
        prev.shortTermGoals,
        prev.dailyTasks
      );
      return {
        ...prev,
        profile: nextProfile,
        stages: newStages,
        dailyTasks: nextTasks,
      };
    });
  };

  const handleChangeSalaryGeography = (geo: SalaryGeography) => {
    commitState((prev) => ({
      ...prev,
      profile: { ...prev.profile, salaryGeography: geo },
    }));
  };

  // Roadmap & Learning handlers
  const handleToggleSubtopic = (topicId: string, subtopicId: string) => {
    commitState((prev) => {
      const stages = prev.stages.map((stage) => ({
        ...stage,
        topics: stage.topics.map((topic) => {
          if (topic.id !== topicId) return topic;
          const subtopics = topic.subtopics.map((s) =>
            s.id === subtopicId ? { ...s, completed: !s.completed } : s
          );
          const anyDone = subtopics.some((s) => s.completed);
          const nextStatus: TopicStatus =
            topic.status === 'completed'
              ? 'completed'
              : anyDone && (topic.status === 'ready' || topic.status === 'locked')
              ? 'in_progress'
              : topic.status;
          return { ...topic, subtopics, status: nextStatus };
        }),
      }));
      return {
        ...prev,
        stages: syncRoadmapUnlocks(stages),
        activityDates: recordActivityToday(prev.activityDates, prev.profile.timezone),
      };
    });
  };

  const handleCompleteActivity = (topicId: string, reflection: string) => {
    commitState((prev) => {
      const stages = prev.stages.map((stage) => ({
        ...stage,
        topics: stage.topics.map((topic) => {
          if (topic.id !== topicId) return topic;
          return {
            ...topic,
            status: 'completed' as const,
            subtopics: topic.subtopics.map((s) => ({ ...s, completed: true })),
          };
        }),
      }));
      const reflections = reflection
        ? { ...prev.reflections, [topicId]: reflection }
        : prev.reflections;

      return {
        ...prev,
        stages: syncRoadmapUnlocks(stages),
        reflections,
        activityDates: recordActivityToday(prev.activityDates, prev.profile.timezone),
      };
    });
  };

  const handleSaveQuizResult = (topicId: string, result: QuizResult) => {
    commitState((prev) => {
      const stages = prev.stages.map((stage) => ({
        ...stage,
        topics: stage.topics.map((topic) => {
          if (topic.id !== topicId) return topic;
          return { ...topic, status: 'completed' as const };
        }),
      }));
      return {
        ...prev,
        stages: syncRoadmapUnlocks(stages),
        quizResults: [result, ...prev.quizResults],
        activityDates: recordActivityToday(prev.activityDates, prev.profile.timezone),
      };
    });
  };

  const handleChangePath = (newPathId: CareerPathId, updatedDiscovery?: DiscoveryAnswers) => {
    commitState((prev) => {
      const nextProfile: StudentProfile = {
        ...prev.profile,
        selectedPathId: newPathId,
        longTermGoalUndecided: newPathId === 'undecided',
      };
      const newStages = syncRoadmapUnlocks(
        buildRoadmapForProfile(
          nextProfile.academicLevel,
          newPathId,
          nextProfile.completedPriorSkills
        )
      );
      return {
        ...prev,
        profile: nextProfile,
        discoveryAnswers: updatedDiscovery || prev.discoveryAnswers,
        stages: newStages,
        dailyTasks: buildOrRebalanceDailyPlan(
          nextProfile,
          prev.shortTermGoals,
          prev.dailyTasks
        ),
      };
    });
  };

  const handleToggleSaveOpp = (oppId: string) => {
    commitState((prev) => {
      const exists = prev.savedOpportunityIds.includes(oppId);
      const savedOpportunityIds = exists
        ? prev.savedOpportunityIds.filter((id) => id !== oppId)
        : [...prev.savedOpportunityIds, oppId];
      return { ...prev, savedOpportunityIds };
    });
  };

  const handleToggleReminderOpp = (oppId: string) => {
    commitState((prev) => {
      const current = prev.opportunityReminderIds || [];
      const exists = current.includes(oppId);
      const opportunityReminderIds = exists
        ? current.filter((id) => id !== oppId)
        : [...current, oppId];
      return { ...prev, opportunityReminderIds };
    });
  };

  const handleToggleAppliedOpp = (oppId: string) => {
    commitState((prev) => {
      const exists = prev.appliedOpportunityIds.includes(oppId);
      const appliedOpportunityIds = exists
        ? prev.appliedOpportunityIds.filter((id) => id !== oppId)
        : [...prev.appliedOpportunityIds, oppId];
      return { ...prev, appliedOpportunityIds };
    });
  };

  const handleUpdateSettingsProfile = (
    patch: Partial<StudentProfile>,
    regenerateRoadmap = false,
    rebalancePlanner = false
  ) => {
    commitState((prev) => {
      const nextProfile: StudentProfile = { ...prev.profile, ...patch };
      const allowedPaths = getSelectableCareerPathsForBranch(
        nextProfile.academicLevel,
        nextProfile.branch
      );
      let shouldRegenerateRoadmap = regenerateRoadmap;
      if (!allowedPaths.includes(nextProfile.selectedPathId)) {
        nextProfile.selectedPathId =
          nextProfile.academicLevel === '12th_mpc' ? 'tech_explorer' : 'undecided';
        nextProfile.longTermGoalUndecided = nextProfile.selectedPathId === 'undecided';
        shouldRegenerateRoadmap = true;
      }
      const branchChanged = nextProfile.branch !== prev.profile.branch;
      let nextGoals = prev.shortTermGoals;
      if (branchChanged && !prev.goalsCustomized) {
        const tz = nextProfile.timezone || getDefaultTimezone();
        const todayISO = getLocalDateStringInTimezone(tz);
        nextGoals = createBranchSuggestedGoals(
          nextProfile.branch,
          nextProfile.academicYearEndISO || getDefaultAcademicYearEndISO(),
          todayISO
        );
      } else {
        nextGoals = ensureSuggestedGoals(nextProfile, prev.shortTermGoals, prev.goalsCustomized);
      }
      const stages = shouldRegenerateRoadmap
        ? syncRoadmapUnlocks(
            buildRoadmapForProfile(
              nextProfile.academicLevel,
              nextProfile.selectedPathId,
              nextProfile.completedPriorSkills
            )
          )
        : prev.stages;
      const dailyTasks = rebalancePlanner
        ? buildOrRebalanceDailyPlan(nextProfile, nextGoals, prev.dailyTasks)
        : prev.dailyTasks;
      return {
        ...prev,
        profile: nextProfile,
        shortTermGoals: nextGoals,
        dailyTasks,
        stages,
      };
    });
  };

  const handleResetDemoData = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setState(createDefaultState());
    setActivePage('home');
    setSelectedTopicId(null);
    setSelectedOppId(null);
    setActiveQuizTask(null);
    setMentorError('');
  };

  // Mentor Messaging (Gemini server-side when configured, otherwise Local Demo Mentor)
  const handleSendMentorMessage = useCallback(
    async (text: string) => {
      const userMsg: MentorMessage = {
        id: `msg-u-${Date.now()}`,
        role: 'user',
        content: text,
        timestampISO: new Date().toISOString(),
        mode: 'user',
      };

      setMentorError('');
      setMentorSending(true);
      commitState((prev) => ({
        ...prev,
        mentorMessages: [...prev.mentorMessages, userMsg],
      }));

      const stats = computeDerivedStats(state);
      const recentQuiz = state.quizResults[0]
        ? `${state.quizResults[0].topicTitle}: ${state.quizResults[0].percentage}%`
        : undefined;

      if (geminiConfigured) {
        const aiMsgId = `msg-a-${Date.now()}`;
        let createdBubble = false;
        try {
          await streamMentorChat(
            {
              message: text,
              history: state.mentorMessages.slice(-6).map((m) => ({
                role: m.role,
                content: m.content,
              })),
              studentContext: {
                name: state.profile.name,
                academicLevel: ACADEMIC_LEVEL_LABELS[state.profile.academicLevel],
                branch: state.profile.branch,
                experienceLevel: state.profile.experienceLevel,
                currentPage: activePage,
                careerPath:
                  (CAREER_PATHS[state.profile.selectedPathId] || CAREER_PATHS.undecided).title,
                careerGoal: state.profile.careerGoal,
                interests: state.profile.interests,
                learningStyle: state.profile.learningStyle,
                studyDaysPerWeek: state.profile.studyDaysPerWeek,
                streakCount: stats.flamePoints,
                completedTopicsCount: stats.completedTopics,
                totalTopicsCount: stats.totalTopics,
                nextTopicTitle: stats.nextRecommendedTopic?.topic.title,
                recentQuizSummary: recentQuiz,
                savedOpportunitiesCount: state.savedOpportunityIds.length,
              },
            },
            {
              timeoutMs: 13000,
              onChunk: (_delta, accumulated) => {
                if (!createdBubble) {
                  createdBubble = true;
                  const newAiMsg: MentorMessage = {
                    id: aiMsgId,
                    role: 'assistant',
                    content: accumulated,
                    timestampISO: new Date().toISOString(),
                    mode: 'gemini',
                  };
                  commitState((prev) => ({
                    ...prev,
                    mentorMessages: [...prev.mentorMessages, newAiMsg],
                  }));
                } else {
                  setState((prev) => ({
                    ...prev,
                    mentorMessages: prev.mentorMessages.map((m) =>
                      m.id === aiMsgId ? { ...m, content: accumulated } : m
                    ),
                  }));
                }
              },
            }
          );
          setMentorSending(false);
          return;
        } catch (err) {
          if (createdBubble) {
            setState((prev) => ({
              ...prev,
              mentorMessages: prev.mentorMessages.filter((m) => m.id !== aiMsgId),
            }));
          }
          const cleanReason =
            err instanceof Error && !err.message.includes('Unexpected token')
              ? err.message
              : 'Live AI is temporarily busy.';
          setMentorError(`${cleanReason} Switched to Local Demo Mentor for this reply.`);
        }
      }

      const fallback = generateLocalDemoMentorReply(text, state, activePage);
      const demoMsg: MentorMessage = {
        id: `msg-d-${Date.now()}`,
        role: 'assistant',
        content: fallback.content,
        timestampISO: new Date().toISOString(),
        mode: 'demo',
        suggestedAction: fallback.suggestedAction,
      };
      commitState((prev) => ({
        ...prev,
        mentorMessages: [...prev.mentorMessages, demoMsg],
      }));
      setMentorSending(false);
    },
    [activePage, commitState, geminiConfigured, state]
  );

  const handleMarkAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const handleClickNotification = (notif: NotificationItem) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notif.id ? { ...n, read: true } : n
      ),
    }));
    handleNavigate(notif.targetPage, notif.targetId);
  };

  // First-run Onboarding Gate
  if (!state.onboardingComplete) {
    return (
      <OnboardingFlow
        step={state.onboardingStep}
        profile={state.profile}
        discoveryAnswers={state.discoveryAnswers}
        onUpdateProfile={handleUpdateOnboardingProfile}
        onUpdateDiscovery={(patch) =>
          setState((prev) => ({
            ...prev,
            discoveryAnswers: { ...prev.discoveryAnswers, ...patch },
          }))
        }
        onSetStep={(step) => setState((prev) => ({ ...prev, onboardingStep: step }))}
        onComplete={handleCompleteOnboarding}
      />
    );
  }

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const studentInitial = (state.profile.name || 'S').trim().charAt(0).toUpperCase();
  const isMascotWelcomeOpen = !state.hasSeenMascotIntro || manualTourOpen;

  return (
    <div className="careeros-canvas h-dvh overflow-hidden lg:h-auto lg:min-h-screen lg:overflow-visible text-[#1E1B4B] flex flex-col lg:flex-row">
      {/* Left Floating Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 sticky top-4 h-[calc(100vh-2rem)] lg:ml-4 lg:my-4 rounded-[28px] careeros-glass overflow-hidden justify-between"
      >
        <div className="p-4 space-y-4 overflow-y-auto">
          <div className="flex flex-col items-center text-center pt-2 pb-1">
            <CareerOSRocketLogo className="w-11 h-11 mb-2" />
            <div className="font-display text-xl font-extrabold text-[#1E1B4B] tracking-tight leading-none">
              Career<span className="text-[#5B4DF0]">OS</span>
            </div>
            <div className="text-[11px] font-medium text-[#64748B] mt-1">
              Your AI Career Companion
            </div>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-r from-[#6C5DF6] via-[#897CF9] to-[#EDE9FE]/55 text-white font-semibold shadow-[0_8px_18px_-8px_rgba(91,77,240,0.55)]'
                      : 'text-[#5B6082] hover:bg-[#EEF2FF]/70 hover:text-[#1E1B4B]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#7B809A]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Motivational Card */}
        <div className="relative p-4 pt-5 bg-gradient-to-b from-[#F5F3FF]/70 via-[#E8E2FF] to-[#D6CCFF] border-t border-white/70 text-center space-y-1.5 shrink-0">
          <div className="flex justify-center">
            <TrophyEmblemVisual className="w-8 h-8" />
          </div>
          <div className="text-xs font-extrabold text-[#1E1B4B] leading-snug">
            Dream Big. Achieve More.
          </div>
          <p className="text-[10px] text-[#475569] leading-relaxed tabular-nums">
            🔥 {state.streak.flamePoints} pts · {state.streak.consecutiveDays}d run
          </p>
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1E1B4B]/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full p-5 flex flex-col justify-between shadow-2xl overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CareerOSRocketLogo className="w-9 h-9" />
                  <div>
                    <div className="font-bold text-base text-[#1E1B4B]">CareerOS</div>
                    <div className="text-[11px] text-[#5B4DF0]">Your AI Career Companion</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-full text-[#64748B] hover:bg-[#F1F5F9]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-medium ${
                        active
                          ? 'bg-gradient-to-r from-[#6C5DF6] to-[#897CF9] text-white font-semibold'
                          : 'text-[#475569] hover:bg-[#F8FAFF]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-b from-[#F5F3FF] to-[#DFD6FF] text-center text-xs text-[#1E1B4B] mt-4">
              <TrophyEmblemVisual className="w-7 h-7 mx-auto mb-1" />
              <p className="font-bold">Dream Big. Achieve More.</p>
              <p className="text-[#475569] mt-0.5 tabular-nums">
                {ACADEMIC_LEVEL_LABELS[state.profile.academicLevel]} · 🔥 {state.streak.flamePoints} pts
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column + Right Assistant */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* Top Bar */}
        <header className="shrink-0 sticky top-0 z-30 px-4 sm:px-6 pt-3.5 pb-2.5">
          <div className="flex items-center justify-between gap-3 max-w-[1440px] mx-auto">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-full bg-white/90 border border-white shadow-xs text-[#312E81]"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Floating Pill Search Trigger */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search skills, study tasks, careers, and opportunities"
                className="flex items-center justify-between gap-3 w-full max-w-md px-4 py-2 rounded-full bg-white/85 backdrop-blur-md border border-white shadow-[0_8px_22px_-12px_rgba(91,77,240,0.22)] hover:bg-white text-left text-xs sm:text-sm text-[#64748B] transition-colors"
              >
                <span className="flex items-center gap-2 truncate">
                  <Search className="w-4 h-4 text-[#5B4DF0] shrink-0" />
                  <span className="truncate">Search skills, study tasks, careers, or opportunities...</span>
                </span>
                <kbd className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-[#F1F3FF] border border-[#E0E7FF] text-[10px] font-mono font-semibold text-[#4338CA] shrink-0">
                  Ctrl + K
                </kbd>
              </button>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Compact Header Fire Streak Pill */}
              <button
                type="button"
                onClick={() => handleNavigate('progress')}
                aria-label={`Streak: ${state.streak.flamePoints} flame points`}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-white shadow-xs text-xs font-bold text-[#9A3412] hover:bg-white transition-colors tabular-nums whitespace-nowrap"
              >
                <Flame className="w-3.5 h-3.5 text-[#EA580C] fill-current" />
                <span>{state.streak.flamePoints}</span>
              </button>

              {activePage !== 'ask' && (
                <button
                  type="button"
                  onClick={() => setMobileMentorDrawerOpen(true)}
                  className="xl:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold bg-white/90 text-[#312E81] border border-white shadow-xs"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#5B4DF0]" />
                  <span>Mentor</span>
                </button>
              )}

              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label={`Notifications (${unreadCount} unread)`}
                  aria-expanded={notifOpen}
                  className="relative p-2.5 rounded-full bg-white/90 backdrop-blur-md border border-white shadow-xs text-[#312E81] hover:bg-white transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <NotificationPopover
                  isOpen={notifOpen}
                  remindersEnabled={state.profile.remindersEnabled}
                  notifications={state.notifications}
                  onClose={() => setNotifOpen(false)}
                  onMarkAllRead={handleMarkAllRead}
                  onClickNotification={handleClickNotification}
                />
              </div>

              {/* Circular Purple Student Avatar Button */}
              <button
                type="button"
                onClick={() => handleNavigate('settings')}
                className="flex items-center gap-2 p-0.5 sm:pr-3 rounded-full bg-white/90 backdrop-blur-md border border-white shadow-xs hover:bg-white transition-colors"
                aria-label="Open student profile settings"
              >
                <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7C6AF6] to-[#5B4DF0] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {studentInitial}
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-[#1E1B4B] max-w-[110px] truncate">
                  {state.profile.name || 'Student'}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Body Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-visible">
          <div className="flex gap-5 p-4 sm:p-6 pt-2 pb-8 max-w-[1440px] w-full mx-auto">
            <main className="flex-1 min-w-0">
              {activePage === 'home' && (
                <HomeDashboard
                  state={state}
                  onNavigate={handleNavigate}
                  onToggleSaveOpportunity={handleToggleSaveOpp}
                  onAskMentorPrompt={(prompt) => {
                    setPendingMentorPrompt(prompt);
                    setDesktopMentorMinimized(false);
                    if (window.innerWidth < 1280) {
                      setMobileMentorDrawerOpen(true);
                    }
                  }}
                />
              )}
              {activePage === 'planner' && (
                <StudyPlannerView
                  state={state}
                  geminiConfigured={geminiConfigured}
                  onStartTaskQuiz={(task) => setActiveQuizTask(task)}
                  onEditTask={handleEditTask}
                  onDeleteCustomTask={handleDeleteCustomTask}
                  onAddCustomTask={handleAddCustomTask}
                  onRebalancePlan={handleRebalancePlan}
                  onUpdateScheduleSettings={handleUpdateScheduleSettings}
                  onAddCustomGoal={handleAddCustomGoal}
                  onUpdateGoal={handleUpdateGoal}
                  onDeleteCustomGoal={handleDeleteCustomGoal}
                  onRestoreSuggestedGoals={handleRestoreSuggestedGoals}
                  onLogTechnicalEvent={handleLogTechnicalEvent}
                  onDeleteTechnicalEvent={handleDeleteTechnicalEvent}
                  onRefreshAiCoach={handleRefreshAiCoach}
                  coachLoading={coachLoading}
                  onNavigate={handleNavigate}
                />
              )}
              {activePage === 'goals' && (
                <GoalsView
                  state={state}
                  onUpdateLongTermGoal={handleSelectLongTermGoal}
                  onAddGoal={handleAddCustomGoal}
                  onUpdateGoal={handleUpdateGoal}
                  onDeleteGoal={handleDeleteCustomGoal}
                  onRestoreSuggestedGoals={handleRestoreSuggestedGoals}
                  onRegenerateTimetable={handleRebalancePlan}
                  onNavigate={handleNavigate}
                />
              )}
              {activePage === 'explorer' && (
                <CareerExplorerView
                  state={state}
                  onSelectLongTermGoal={handleSelectLongTermGoal}
                  onChangeSalaryGeography={handleChangeSalaryGeography}
                  onOpenStudyPlan={() => handleNavigate('planner')}
                />
              )}
              {activePage === 'roadmap' && (
                <RoadmapView
                  state={state}
                  onOpenTopicInLearn={(topicId) => handleNavigate('learn', topicId)}
                  onToggleSubtopic={handleToggleSubtopic}
                  onChangePath={(pid) => handleChangePath(pid)}
                  onOpenDiscovery={() => setDiscoveryOpen(true)}
                  onNavigate={handleNavigate}
                  onStartTaskQuiz={(task) => setActiveQuizTask(task)}
                />
              )}
              {activePage === 'learn' && (
                <LearnView
                  state={state}
                  selectedTopicId={selectedTopicId}
                  geminiConfigured={geminiConfigured}
                  onSelectTopic={(id) => setSelectedTopicId(id)}
                  onToggleSubtopic={handleToggleSubtopic}
                  onCompleteActivity={handleCompleteActivity}
                  onSaveQuizResult={handleSaveQuizResult}
                  onNavigateToRoadmap={() => handleNavigate('roadmap')}
                />
              )}
              {activePage === 'opportunities' && (
                <OpportunitiesView
                  state={state}
                  initialSelectedId={selectedOppId}
                  onToggleSave={handleToggleSaveOpp}
                  onToggleReminder={handleToggleReminderOpp}
                  onToggleApplied={handleToggleAppliedOpp}
                  onUpdateReminderSettings={(patch) => handleUpdateSettingsProfile(patch)}
                />
              )}
              {activePage === 'progress' && (
                <TrackProgressView state={state} onNavigate={handleNavigate} />
              )}
              {activePage === 'ask' && (
                <MentorPanel
                  state={state}
                  geminiConfigured={geminiConfigured}
                  variant="full"
                  activePage={activePage}
                  pendingPrompt={pendingMentorPrompt}
                  onConsumePendingPrompt={() => setPendingMentorPrompt(null)}
                  onSendMessage={handleSendMentorMessage}
                  onClearHistory={() =>
                    setState((prev) => ({ ...prev, mentorMessages: [] }))
                  }
                  onNavigate={handleNavigate}
                  isSending={mentorSending}
                  errorBanner={mentorError}
                />
              )}
              {activePage === 'settings' && (
                <SettingsView
                  state={state}
                  geminiConfigured={geminiConfigured}
                  onUpdateProfile={handleUpdateSettingsProfile}
                  onResetDemoData={handleResetDemoData}
                  onReplayMascotTour={() => setManualTourOpen(true)}
                />
              )}
            </main>

            {/* Persistent Right Mentor Panel on Desktop */}
            {activePage !== 'ask' && !desktopMentorMinimized && (
              <aside
                aria-label="CareerOS Mentor panel"
                className="hidden xl:block w-84 shrink-0 sticky top-20 h-[calc(100vh-6.5rem)]"
              >
                <MentorPanel
                  state={state}
                  geminiConfigured={geminiConfigured}
                  variant="sidebar"
                  activePage={activePage}
                  pendingPrompt={pendingMentorPrompt}
                  onConsumePendingPrompt={() => setPendingMentorPrompt(null)}
                  onSendMessage={handleSendMentorMessage}
                  onClearHistory={() =>
                    setState((prev) => ({ ...prev, mentorMessages: [] }))
                  }
                  onNavigate={handleNavigate}
                  onMinimize={() => setDesktopMentorMinimized(true)}
                  isSending={mentorSending}
                  errorBanner={mentorError}
                />
              </aside>
            )}
          </div>
        </div>
      </div>

      {/* Unified Contextual AI Companion Guide + Reopen Trigger */}
      {!isMascotWelcomeOpen && (
        <FloatingCompanionGuide
          activePage={activePage}
          state={state}
          desktopMentorMinimized={desktopMentorMinimized}
          onOpenMentorWithPrompt={(prompt) => {
            setPendingMentorPrompt(prompt);
            setDesktopMentorMinimized(false);
            if (window.innerWidth < 1280) {
              setMobileMentorDrawerOpen(true);
            }
          }}
          onOpenMentorPanel={() => setDesktopMentorMinimized(false)}
          onReplayWelcomeTour={() => setManualTourOpen(true)}
        />
      )}

      {/* Tablet / Mobile Mentor Drawer */}
      {mobileMentorDrawerOpen && activePage !== 'ask' && (
        <div className="fixed inset-0 z-50 xl:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-[#1E1B4B]/30"
            onClick={() => setMobileMentorDrawerOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md h-full bg-[#EDF2FF] p-3 flex flex-col">
            <div className="flex justify-end pb-2">
              <button
                type="button"
                onClick={() => setMobileMentorDrawerOpen(false)}
                aria-label="Close mentor panel"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#E0E7FF] text-xs font-semibold text-[#312E81]"
              >
                <X className="w-4 h-4" />
                Close
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <MentorPanel
                state={state}
                geminiConfigured={geminiConfigured}
                variant="sidebar"
                activePage={activePage}
                pendingPrompt={pendingMentorPrompt}
                onConsumePendingPrompt={() => setPendingMentorPrompt(null)}
                onSendMessage={handleSendMentorMessage}
                onClearHistory={() =>
                  setState((prev) => ({ ...prev, mentorMessages: [] }))
                }
                onNavigate={(p, id) => {
                  setMobileMentorDrawerOpen(false);
                  handleNavigate(p, id);
                }}
                isSending={mentorSending}
                errorBanner={mentorError}
              />
            </div>
          </div>
        </div>
      )}

      {/* Compact Mobile Bottom Nav */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden shrink-0 bg-white/95 backdrop-blur-md border-t border-[#E0E7FF] px-2 py-1.5 flex items-center justify-around"
      >
        {(
          [
            { id: 'home', label: 'Home', icon: Home },
            { id: 'planner', label: 'Plan', icon: Calendar },
            { id: 'goals', label: 'Goals', icon: Target },
            { id: 'explorer', label: 'Careers', icon: Compass },
            { id: 'ask', label: 'Mentor', icon: MessageCircle },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activePage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleNavigate(tab.id)}
              className={`flex flex-col items-center justify-center px-2.5 py-1 rounded-xl text-[11px] font-medium min-w-[54px] ${
                active ? 'text-[#5B4DF0] font-bold' : 'text-[#64748B]'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Task Verification Quiz Modal */}
      <TaskQuizModal
        task={activeQuizTask}
        state={state}
        geminiConfigured={geminiConfigured}
        onClose={() => setActiveQuizTask(null)}
        onTaskQuizPassed={handleTaskQuizPassed}
        onTaskQuizFailed={handleTaskQuizFailed}
      />

      {/* Global Search & Discovery Modals */}
      <SearchModal
        isOpen={searchOpen}
        state={state}
        onClose={() => setSearchOpen(false)}
        onSelectResult={handleNavigate}
      />

      <DiscoveryModal
        isOpen={discoveryOpen}
        level={state.profile.academicLevel}
        branch={state.profile.branch}
        interests={state.profile.interests}
        currentPathId={state.profile.selectedPathId}
        initialAnswers={state.discoveryAnswers}
        onClose={() => setDiscoveryOpen(false)}
        onApplyPath={(pathId, answers) => {
          handleChangePath(pathId, answers);
          setDiscoveryOpen(false);
        }}
      />

      {/* Interactive First-Time AI Mascot Welcome Guide */}
      <MascotWelcomeModal
        isOpen={isMascotWelcomeOpen}
        state={state}
        onFinish={(startPage) => {
          setManualTourOpen(false);
          setState((prev) => ({ ...prev, hasSeenMascotIntro: true }));
          if (startPage) {
            handleNavigate(startPage);
          }
        }}
        onSkip={() => {
          setManualTourOpen(false);
          setState((prev) => ({ ...prev, hasSeenMascotIntro: true }));
        }}
      />
    </div>
  );
}
