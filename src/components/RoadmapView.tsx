import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Clock,
  Compass,
  Lock,
  PlayCircle,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS, CAREER_PATHS } from '../data/careerContent';
import type { AppState, CareerPathId, TopicStatus } from '../types';
import { computeDerivedStats } from '../utils/storage';

interface RoadmapViewProps {
  state: AppState;
  onOpenTopicInLearn: (topicId: string) => void;
  onToggleSubtopic: (topicId: string, subtopicId: string) => void;
  onChangePath: (pathId: CareerPathId) => void;
  onOpenDiscovery: () => void;
}

function statusDisplay(status: TopicStatus) {
  switch (status) {
    case 'completed':
      return {
        label: 'Completed',
        icon: CheckCircle2,
        cls: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
      };
    case 'quiz_due':
      return {
        label: 'Quiz due',
        icon: Sparkles,
        cls: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
      };
    case 'in_progress':
      return {
        label: 'In progress',
        icon: PlayCircle,
        cls: 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]',
      };
    case 'ready':
      return {
        label: 'Ready',
        icon: CircleDot,
        cls: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
      };
    default:
      return {
        label: 'Locked',
        icon: Lock,
        cls: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
      };
  }
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  state,
  onOpenTopicInLearn,
  onToggleSubtopic,
  onChangePath,
  onOpenDiscovery,
}) => {
  const { profile, stages, reflections } = state;
  const stats = computeDerivedStats(state);
  const pathMeta = CAREER_PATHS[profile.selectedPathId];
  const isMpc = profile.academicLevel === '12th_mpc';

  const [collapsedStages, setCollapsedStages] = useState<Record<string, boolean>>({});
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (stats.nextRecommendedTopic) {
      initial[stats.nextRecommendedTopic.topic.id] = true;
    }
    return initial;
  });
  const [pendingSwitchPath, setPendingSwitchPath] = useState<CareerPathId | null>(null);

  const selectablePaths: CareerPathId[] = isMpc
    ? ['tech_explorer', 'ai_ml', 'app_dev', 'iot_robotics']
    : ['full_stack', 'ai_ml', 'data_science', 'cybersecurity', 'cloud_devops', 'app_dev', 'iot_robotics'];

  const handleWhatNext = () => {
    if (stats.nextRecommendedTopic) {
      onOpenTopicInLearn(stats.nextRecommendedTopic.topic.id);
    } else if (stages[0]?.topics[0]) {
      onOpenTopicInLearn(stages[0].topics[0].id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 shadow-[0_8px_24px_-18px_rgba(67,56,202,0.16)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-semibold text-[#4F46E5]">
              {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
              {!isMpc && profile.branch ? ` · ${profile.branch}` : ''} · {pathMeta.difficultyLabel}
            </div>
            <h1 className="text-2xl font-bold text-[#1E1B4B]">{pathMeta.title} Roadmap</h1>
            <p className="text-sm text-[#475569] leading-relaxed">{pathMeta.tagline}</p>
            <p className="text-xs text-[#64748B]">
              Note: This roadmap is educational guidance tailored to your level—not certified career advice—and you can customize or switch paths anytime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleWhatNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:from-[#4338CA] hover:to-[#6D28D9]"
            >
              <Sparkles className="w-4 h-4" />
              What should I do next?
            </button>
            <button
              type="button"
              onClick={onOpenDiscovery}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold text-[#4338CA] bg-[#EEF2FF] hover:bg-[#E0E7FF]"
            >
              <Compass className="w-4 h-4" />
              Career Discovery
            </button>
          </div>
        </div>

        {/* Progress + Switcher */}
        <div className="pt-4 border-t border-[#EEF2FF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <span className="font-semibold text-[#1E1B4B] tabular-nums">
              {stats.completedTopics} of {stats.totalTopics} topics completed ({stats.progressPercent}%)
            </span>
            <span className="text-[#64748B]">{pathMeta.weeklyHoursHint}</span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="roadmap-path-select" className="text-xs font-medium text-[#475569]">
              Switch track:
            </label>
            <select
              id="roadmap-path-select"
              value={profile.selectedPathId}
              onChange={(e) => {
                const nextId = e.target.value as CareerPathId;
                if (nextId !== profile.selectedPathId) {
                  setPendingSwitchPath(nextId);
                }
              }}
              className="px-3 py-1.5 rounded-full border border-[#C7D2FE] bg-[#F8FAFF] text-xs font-semibold text-[#312E81]"
            >
              {selectablePaths.map((pid) => (
                <option key={pid} value={pid}>
                  {CAREER_PATHS[pid].shortTitle}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Confirm Path Regeneration Banner */}
        {pendingSwitchPath && (
          <div
            role="region"
            aria-label="Confirm roadmap change"
            className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#92400E]">
                Switch roadmap to {CAREER_PATHS[pendingSwitchPath].title}?
              </p>
              <p className="text-xs text-[#78350F]">
                Your completed quizzes, learning calendar history, and saved reflections stay preserved.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPendingSwitchPath(null)}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[#78350F] bg-white border border-[#FDE68A]"
              >
                Keep current
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangePath(pendingSwitchPath);
                  setPendingSwitchPath(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Confirm switch
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Example Projects Hint for B.Tech */}
      {!isMpc && pathMeta.exampleProjects.length > 0 && (
        <div className="px-5 py-3.5 rounded-2xl bg-[#F5F7FF] border border-[#E0E7FF] flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#312E81]">
          <span className="font-semibold">Suggested Portfolio Projects:</span>
          {pathMeta.exampleProjects.map((proj, idx) => (
            <span key={proj}>
              {idx > 0 ? '· ' : ''}
              {proj}
            </span>
          ))}
        </div>
      )}

      {/* Stages Accordion */}
      <div className="space-y-5">
        {stages.map((stage) => {
          const isCollapsed = Boolean(collapsedStages[stage.id]);
          const completedCount = stage.topics.filter((t) => t.status === 'completed').length;

          return (
            <section
              key={stage.id}
              className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white overflow-hidden shadow-[0_8px_24px_-18px_rgba(67,56,202,0.14)]"
            >
              <button
                type="button"
                onClick={() =>
                  setCollapsedStages((prev) => ({ ...prev, [stage.id]: !prev[stage.id] }))
                }
                aria-expanded={!isCollapsed}
                className="w-full px-6 py-4 bg-gradient-to-r from-[#F8FAFF] to-[#F5F3FF] border-b border-[#EEF2FF] flex items-center justify-between gap-4 text-left"
              >
                <div className="flex items-center gap-3">
                  {isCollapsed ? (
                    <ChevronRight className="w-5 h-5 text-[#4F46E5] shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#4F46E5] shrink-0" />
                  )}
                  <div>
                    <h2 className="text-base font-bold text-[#1E1B4B]">{stage.title}</h2>
                    <p className="text-xs text-[#64748B]">{stage.subtitle}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#4338CA] tabular-nums whitespace-nowrap">
                  {completedCount}/{stage.topics.length} completed
                </span>
              </button>

              {!isCollapsed && (
                <div className="divide-y divide-[#EEF2FF]">
                  {stage.topics.map((topic) => {
                    const badge = statusDisplay(topic.status);
                    const StatusIcon = badge.icon;
                    const isTopicOpen = Boolean(expandedTopics[topic.id]);
                    const doneSubtopics = topic.subtopics.filter((s) => s.completed).length;

                    return (
                      <div key={topic.id} className="p-5 sm:p-6 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge.cls}`}
                              >
                                <StatusIcon className="w-3.5 h-3.5" />
                                {badge.label}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs text-[#64748B] tabular-nums">
                                <Clock className="w-3.5 h-3.5" />
                                {topic.estimatedMinutes} min
                              </span>
                              <span className="text-xs text-[#64748B] tabular-nums">
                                · {doneSubtopics}/{topic.subtopics.length} subtopics checked
                              </span>
                            </div>
                            <h3 className="text-base font-bold text-[#1E1B4B]">{topic.title}</h3>
                            <p className="text-sm text-[#475569]">{topic.description}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTopics((prev) => ({
                                  ...prev,
                                  [topic.id]: !prev[topic.id],
                                }))
                              }
                              className="px-3.5 py-2 rounded-full text-xs font-medium text-[#475569] bg-[#F8FAFF] border border-[#E2E8F0] hover:border-[#A5B4FC]"
                            >
                              {isTopicOpen ? 'Hide subtopics' : 'Subtopics'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenTopicInLearn(topic.id)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA]"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              {topic.status === 'quiz_due'
                                ? 'Open & Take Quiz'
                                : topic.status === 'completed'
                                ? 'Review Lesson'
                                : 'Open Lesson'}
                            </button>
                          </div>
                        </div>

                        {isTopicOpen && (
                          <div className="pt-2 pl-1 space-y-2">
                            {topic.subtopics.map((sub) => (
                              <label
                                key={sub.id}
                                className="flex items-center gap-2.5 text-sm text-[#334155] cursor-pointer hover:text-[#1E1B4B]"
                              >
                                <input
                                  type="checkbox"
                                  checked={sub.completed}
                                  onChange={() => onToggleSubtopic(topic.id, sub.id)}
                                  className="h-4 w-4 accent-[#4F46E5] rounded"
                                />
                                <span className={sub.completed ? 'line-through text-[#64748B]' : ''}>
                                  {sub.title}
                                </span>
                              </label>
                            ))}

                            {reflections[topic.id] && (
                              <div className="mt-2 p-3 rounded-xl bg-[#F8FAFF] border border-[#E0E7FF] text-xs text-[#334155]">
                                <span className="font-semibold text-[#4338CA]">Your reflection: </span>
                                {reflections[topic.id]}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
