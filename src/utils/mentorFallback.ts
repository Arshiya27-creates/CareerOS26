import {
  ACADEMIC_LEVEL_LABELS,
  CAREER_PATHS,
  SAMPLE_OPPORTUNITIES,
} from '../data/careerContent';
import { DEPARTMENT_CONFIGS } from '../data/cseFirstYearData';
import type { AppState, NavPage } from '../types';
import { getDefaultTimezone, getLocalDateStringInTimezone } from './streakEngine';
import { computeDerivedStats, isOpportunityExpired } from './storage';
import { isBranchFullPlanSupported } from './studyPlanner';

export interface FallbackMentorReply {
  content: string;
  suggestedAction?: {
    label: string;
    page: NavPage;
    topicId?: string;
  };
}

export function generateLocalDemoMentorReply(
  userPrompt: string,
  state: AppState,
  activePage: NavPage = 'home'
): FallbackMentorReply {
  const q = userPrompt.toLowerCase();
  const { profile, streak } = state;
  const stats = computeDerivedStats(state);
  const name = profile.name || 'there';
  const levelLabel = ACADEMIC_LEVEL_LABELS[profile.academicLevel];
  const pathMeta = CAREER_PATHS[profile.selectedPathId] || CAREER_PATHS.undecided;
  const nextTopic = stats.nextRecommendedTopic?.topic;
  const isMpc = profile.academicLevel === '12th_mpc';
  const isFirstYearOrBeginner =
    profile.academicLevel === 'btech_1' || isMpc || profile.experienceLevel === 'beginner';
  const fullCsePlan = isBranchFullPlanSupported(profile);
  const tz = profile.timezone || getDefaultTimezone();
  const todayISO = getLocalDateStringInTimezone(tz);
  const todayPendingTask = state.dailyTasks.find(
    (t) => t.scheduledDateISO === todayISO && t.status !== 'completed'
  );

  const branchLabel = profile.branch || 'Engineering';

  if (q.includes('tech term') || q.includes('api') || q.includes('github') || q.includes('deploy')) {
    return {
      content: isFirstYearOrBeginner
        ? `Happy to explain in simple words, ${name}! Never worry about asking basics:\n\n• Git & GitHub: Think of Git as "Save History" for your code (so you can undo mistakes), and GitHub as an online folder to store and share your projects.\n• API: Like a waiter in a restaurant—it takes a request from your app to a server and brings back the data.\n• Deployment: Putting your finished project on the internet so anyone can open it via a link.`
        : `Quick refresher for ${levelLabel} (${branchLabel}):\n\n• APIs: Design clean request/response contracts (REST or JSON over HTTP) with proper validation and error codes.\n• Git/GitHub: Use feature branches, descriptive commits, and clear READMEs for internship portfolios.\n• Deployment: Host a live demo + environment config so recruiters can click and verify your work.`,
      suggestedAction: { label: 'Open Learning Lessons', page: 'learn', topicId: nextTopic?.id },
    };
  }

  if (q.includes('project') || q.includes('course') || q.includes('certif')) {
    return {
      content: isFirstYearOrBeginner
        ? `Great place to start, ${name}! For ${levelLabel} (${branchLabel}), keep projects tiny and practical:\n\n1. Start with one concept at a time in Learn or your Study Plan.\n2. Build a small beginner project (like a student calculator, unit converter, or simple portfolio page) instead of rushing into big frameworks.\n3. Focus on real skill-building over collecting random certificates.`
        : `For ${levelLabel} (${branchLabel}) on ${pathMeta.shortTitle}, build 1–2 end-to-end projects that solve a real problem (with clean GitHub documentation and live testing). Pair them with targeted certifications only when they strengthen a core skill.`,
      suggestedAction: { label: 'Browse Career Projects', page: 'explorer' },
    };
  }

  if (q.includes('career') || q.includes('salary') || q.includes('explore') || q.includes('undecided')) {
    return {
      content: `Hi ${name}! Inside Career Explorer you can explore ${branchLabel} roles and compare any two options side-by-side—including everyday work, beginner projects, Foundation vs Specialized skills, and approximate India/US/Remote salary ranges.\n\nIt is completely fine to stay marked Undecided while building your first-year core skills.`,
      suggestedAction: { label: 'Open Career Explorer', page: 'explorer' },
    };
  }

  if (q.includes('streak') || q.includes('flame') || q.includes('miss')) {
    return {
      content: `Your Fire Streak currently sits at 🔥 ${streak.flamePoints} point(s) with a ${streak.consecutiveDays}-day consecutive run (${tz}).\n\nRule: completing all scheduled tasks + topic quizzes for a day earns +1 point. If a full local calendar day passes without completion, 10 points are deducted (floor 0) and the consecutive run resets—never twice for the same day. Use Rebalance in Study Plan anytime life gets busy.`,
      suggestedAction: { label: 'View Streak Ledger', page: 'progress' },
    };
  }

  if (q.includes('next') || q.includes('what should i') || q.includes('start') || q.includes('today')) {
    if (activePage === 'explorer') {
      return {
        content: `Since you're in Career Explorer, pick 2 ${branchLabel} roles that sound interesting and tap "Compare" to see how their daily work, skills, and beginner projects differ!`,
        suggestedAction: { label: 'Stay in Career Explorer', page: 'explorer' },
      };
    }
    if (fullCsePlan && todayPendingTask) {
      return {
        content: `Today's priority in your ${profile.dailyStudyMinutes}-minute ${branchLabel} Study Plan is "${todayPendingTask.title}" (${todayPendingTask.estimatedMinutes} min).\n\nStep-by-step: ${todayPendingTask.instructions}\n\nFinish it and pass the quick topic check (${todayPendingTask.quizPassThreshold}%) to lock in your day credit!`,
        suggestedAction: { label: 'Open Study Plan', page: 'planner' },
      };
    }

    if (!isMpc && !fullCsePlan && profile.branch) {
      const cfg = DEPARTMENT_CONFIGS[profile.branch];
      return {
        content: `Since you are in ${cfg.displayName}, CareerOS keeps your plan branch-aware.\n\nNext step: ${cfg.recommendedNextSteps[0]}`,
        suggestedAction: { label: 'Explore Career Paths', page: 'explorer' },
      };
    }

    if (!nextTopic) {
      return {
        content: `Great work, ${name}! You have completed every topic currently in your ${pathMeta.title} roadmap (${stats.completedTopics}/${stats.totalTopics}). You can review your progress or compare new tracks in Career Explorer.`,
        suggestedAction: { label: 'Review Progress', page: 'progress' },
      };
    }

    const cadenceNote = isMpc
      ? `Since you are in ${levelLabel} on a calm ${profile.studyDaysPerWeek}-day-a-week rhythm, a single ${nextTopic.estimatedMinutes}-minute session is plenty.`
      : `At your ${levelLabel} stage${profile.branch ? ` (${profile.branch})` : ''}, this fits cleanly into your ${profile.dailyStudyMinutes} min/day budget.`;

    return {
      content: `Your best next step right now is "${nextTopic.title}" (${nextTopic.estimatedMinutes} min).\n\nWhy it fits: ${nextTopic.description} ${cadenceNote}`,
      suggestedAction: {
        label: nextTopic.status === 'quiz_due' ? 'Take Topic Quiz' : 'Open Next Lesson',
        page: 'learn',
        topicId: nextTopic.id,
      },
    };
  }

  if (q.includes('explain') || q.includes('simple') || q.includes('simply')) {
    if (fullCsePlan && todayPendingTask) {
      return {
        content: `Here is "${todayPendingTask.title}" explained simply:\n\nGoal: ${todayPendingTask.learningOutcome}\n\nStep by step in ${todayPendingTask.estimatedMinutes} min: ${todayPendingTask.instructions}`,
        suggestedAction: { label: 'Go to Study Plan', page: 'planner' },
      };
    }
    const focusTopic = nextTopic || stats.lastCompletedTopic;
    if (focusTopic) {
      const analogy = isFirstYearOrBeginner
        ? `Think of it step by step: understand the basic idea first, try one tiny example by hand, and only then check your output.`
        : `In practical engineering terms, "${focusTopic.title}" breaks down into small testable components you can combine in projects.`;
      return {
        content: `Here is "${focusTopic.title}" in plain language:\n\n${focusTopic.lessonSummary}\n\nSimple tip: ${analogy}\n\nKey takeaway: ${focusTopic.keyTakeaways[0] || focusTopic.description}`,
        suggestedAction: { label: 'Read Full Lesson', page: 'learn', topicId: focusTopic.id },
      };
    }
  }

  if (q.includes('quiz') || q.includes('test me')) {
    const quizTarget = stats.lastCompletedTopic || nextTopic;
    if (fullCsePlan && todayPendingTask) {
      return {
        content: `Open Study Plan and click "Complete Task & Quiz" on "${todayPendingTask.title}" to take its topic-specific check (${todayPendingTask.quizPassThreshold}% pass threshold).`,
        suggestedAction: { label: 'Open Study Plan', page: 'planner' },
      };
    }
    if (quizTarget) {
      return {
        content: `Let’s check your understanding of "${quizTarget.title}" using the interactive quiz panel so your score saves accurately to Track Progress.`,
        suggestedAction: { label: 'Start Quiz Now', page: 'learn', topicId: quizTarget.id },
      };
    }
  }

  if (q.includes('opportunit') || q.includes('intern') || q.includes('hackathon') || q.includes('scholarship')) {
    const activeOpps = SAMPLE_OPPORTUNITIES.filter(
      (o) => !isOpportunityExpired(o.deadlineISO) && o.eligibilityLevels.includes(profile.academicLevel)
    ).slice(0, 2);

    const listText =
      activeOpps.length > 0
        ? activeOpps.map((o) => `• ${o.title} (${o.category}, closes ${o.deadlineISO} ${o.deadlineTimezone})`).join('\n')
        : '• Explore the Opportunities board to filter workshops, hackathons, and scholarships.';

    const starterNote = isFirstYearOrBeginner
      ? `\n\nTip: A hackathon is simply a beginner-friendly 24–48 hour team event where students build small ideas and learn together—joining workshops counts too!`
      : '';

    return {
      content: `Here are sample demo opportunities matched to ${levelLabel} (seeded examples, not live external feeds):\n\n${listText}${starterNote}\n\nYou have ${state.savedOpportunityIds.length} saved item(s) and ${(state.opportunityReminderIds || []).length} deadline reminder(s).`,
      suggestedAction: { label: 'Browse Opportunities', page: 'opportunities' },
    };
  }

  if (q.includes('roadmap') || q.includes('review') || q.includes('progress')) {
    const quizLine =
      stats.totalQuizzesTaken > 0
        ? `You have completed ${stats.totalQuizzesTaken} quiz(zes) with an average of ${stats.averageQuizPercent}%.`
        : `You haven’t taken a quiz yet—completing one after your next session locks in recall.`;
    return {
      content: `Progress check-in for ${name} (${levelLabel}${profile.branch ? ` · ${profile.branch}` : ''} · ${pathMeta.shortTitle}):\n\n• Overall Progress: ${stats.progressPercent}%\n• Fire Streak: 🔥 ${streak.flamePoints} pts (${streak.consecutiveDays}d consecutive)\n• ${quizLine}\n\nYou can rebalance your daily timetable anytime without losing completed work.`,
      suggestedAction: { label: 'Open Progress Ledger', page: 'progress' },
    };
  }

  const toneIntro = isMpc
    ? `Hi ${name}! Because you're balancing 12th Grade MPC studies, let's keep tech exploration light and encouraging.`
    : isFirstYearOrBeginner
    ? `Hi ${name}! Since you're in ${levelLabel}${profile.branch ? ` (${profile.branch})` : ''}, no question is too basic—we'll go step by step inside your ${profile.dailyStudyMinutes} min/day plan.`
    : `Hi ${name}! As a ${levelLabel}${profile.branch ? ` (${profile.branch})` : ''} student, staying within ${profile.dailyStudyMinutes} min/day keeps your coursework and career projects balanced.`;

  return {
    content: `${toneIntro}\n\nRight now your progress is ${stats.progressPercent}% with 🔥 ${streak.flamePoints} streak points. Ask me to explain any term in simple words, compare career paths, or plan today's tasks.`,
    suggestedAction: fullCsePlan
      ? { label: 'Open Today’s Study Plan', page: 'planner' }
      : nextTopic
      ? { label: `Go to ${nextTopic.title}`, page: 'learn', topicId: nextTopic.id }
      : { label: 'Open Career Explorer', page: 'explorer' },
  };
}
