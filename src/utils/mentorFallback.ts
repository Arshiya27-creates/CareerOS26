import {
  ACADEMIC_LEVEL_LABELS,
  CAREER_PATHS,
  SAMPLE_OPPORTUNITIES,
} from '../data/careerContent';
import type { AppState, NavPage } from '../types';
import { computeDerivedStats, isOpportunityExpired } from './storage';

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
  state: AppState
): FallbackMentorReply {
  const q = userPrompt.toLowerCase();
  const { profile } = state;
  const stats = computeDerivedStats(state);
  const name = profile.name || 'there';
  const levelLabel = ACADEMIC_LEVEL_LABELS[profile.academicLevel];
  const pathMeta = CAREER_PATHS[profile.selectedPathId];
  const nextTopic = stats.nextRecommendedTopic?.topic;
  const isMpc = profile.academicLevel === '12th_mpc';

  if (q.includes('next') || q.includes('what should i') || q.includes('start')) {
    if (!nextTopic) {
      return {
        content: `Great work, ${name}! You have completed every topic currently in your ${pathMeta.title} roadmap (${stats.completedTopics}/${stats.totalTopics}). You can take a fresh quiz in Learn, explore a new track in Settings, or review saved demo opportunities.`,
        suggestedAction: { label: 'Review Progress', page: 'progress' },
      };
    }

    const cadenceNote = isMpc
      ? `Since you are in ${levelLabel} on a calm ${profile.studyDaysPerWeek}-day-a-week rhythm, a single ${nextTopic.estimatedMinutes}-minute session is plenty.`
      : `At your ${levelLabel} stage${profile.branch ? ` (${profile.branch})` : ''}, this fits cleanly into your ${profile.studyDaysPerWeek}-day weekly schedule.`;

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
    const focusTopic = nextTopic || stats.lastCompletedTopic;
    if (focusTopic) {
      const analogy = isMpc
        ? `Think of it like solving a step-by-step MPC Physics numerical: you identify what is given (input), apply a clear rule (logic), and check your final unit (output).`
        : `In practical engineering terms, "${focusTopic.title}" breaks down into small verifiable pieces so bugs stay easy to spot and test.`;
      return {
        content: `Here is "${focusTopic.title}" in plain language:\n\n${focusTopic.lessonSummary}\n\nSimple example: ${analogy}\n\nKey takeaway: ${focusTopic.keyTakeaways[0] || focusTopic.description}`,
        suggestedAction: { label: 'Read Full Lesson', page: 'learn', topicId: focusTopic.id },
      };
    }
  }

  if (q.includes('quiz') || q.includes('test me')) {
    const quizTarget = stats.lastCompletedTopic || nextTopic;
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
        ? activeOpps.map((o) => `• ${o.title} (${o.category}, ${o.dateRangeLabel})`).join('\n')
        : '• Explore the Opportunities board to filter workshops, hackathons, and scholarships.';

    return {
      content: `Here are sample demo opportunities matched to ${levelLabel} (remember these are demo examples, not live external feeds):\n\n${listText}\n\nYou currently have ${state.savedOpportunityIds.length} saved item(s). Open Opportunities to inspect details or bookmark deadlines.`,
      suggestedAction: { label: 'Browse Opportunities', page: 'opportunities' },
    };
  }

  if (q.includes('roadmap') || q.includes('review') || q.includes('progress')) {
    const quizLine =
      stats.totalQuizzesTaken > 0
        ? `You have completed ${stats.totalQuizzesTaken} quiz(zes) with an average of ${stats.averageQuizPercent}%.`
        : `You haven’t taken a quiz yet—completing one after your next topic is a great way to check recall.`;
    return {
      content: `Roadmap check-in for ${name} (${levelLabel} · ${pathMeta.shortTitle}):\n\n• Progress: ${stats.completedTopics} of ${stats.totalTopics} topics completed (${stats.progressPercent}%).\n• ${quizLine}\n• Cadence: ${stats.streakValue} ${stats.streakUnitLabel}.\n\nEducational roadmaps are flexible guides—you can adjust or regenerate your path anytime without losing completed history.`,
      suggestedAction: { label: 'Open My Roadmap', page: 'roadmap' },
    };
  }

  // General tailored response
  const toneIntro = isMpc
    ? `Hi ${name}! Because you're balancing 12th Grade MPC studies, let's keep tech exploration light and encouraging.`
    : `Hi ${name}! Thinking about this as a ${levelLabel}${profile.branch ? ` (${profile.branch})` : ''} student on the ${pathMeta.shortTitle} path is a smart approach.`;

  return {
    content: `${toneIntro}\n\nRight now, your roadmap is ${stats.progressPercent}% complete${nextTopic ? `, and "${nextTopic.title}" is queued up next` : ''}. Try breaking your question into one concrete 25-minute goal, or use the quick action chips below to review your roadmap, open a lesson, or take a short quiz.\n\n(Local Demo Mentor — connect a Gemini API key in environment secrets for live generative mentoring.)`,
    suggestedAction: nextTopic
      ? { label: `Go to ${nextTopic.title}`, page: 'learn', topicId: nextTopic.id }
      : { label: 'Explore Roadmap', page: 'roadmap' },
  };
}
