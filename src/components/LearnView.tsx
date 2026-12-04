import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS, CAREER_PATHS } from '../data/careerContent';
import type { AppState, QuizQuestion, QuizResult, RoadmapTopic } from '../types';
import { safeFetchJson } from '../utils/safeFetch';

interface LearnViewProps {
  state: AppState;
  selectedTopicId: string | null;
  geminiConfigured: boolean;
  onSelectTopic: (topicId: string) => void;
  onToggleSubtopic: (topicId: string, subtopicId: string) => void;
  onCompleteActivity: (topicId: string, reflection: string) => void;
  onSaveQuizResult: (topicId: string, result: QuizResult) => void;
  onNavigateToRoadmap: () => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  state,
  selectedTopicId,
  geminiConfigured,
  onSelectTopic,
  onToggleSubtopic,
  onCompleteActivity,
  onSaveQuizResult,
  onNavigateToRoadmap,
}) => {
  const { profile, stages, reflections, quizResults } = state;
  const [filterMode, setFilterMode] = useState<'all' | 'active' | 'completed'>('all');
  const [reflectionDraft, setReflectionDraft] = useState<string>('');
  const [activitySavedMsg, setActivitySavedMsg] = useState<string>('');

  // Quiz State
  const [quizOpen, setQuizOpen] = useState(false);
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [quizSource, setQuizSource] = useState<'curated' | 'gemini'>('curated');
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [validationMsg, setValidationMsg] = useState('');

  const allTopics = useMemo(() => {
    const list: { stageTitle: string; topic: RoadmapTopic }[] = [];
    for (const s of stages) {
      for (const t of s.topics) {
        list.push({ stageTitle: s.title, topic: t });
      }
    }
    return list;
  }, [stages]);

  const filteredTopics = useMemo(() => {
    return allTopics.filter(({ topic }) => {
      if (filterMode === 'completed') return topic.status === 'completed';
      if (filterMode === 'active') return topic.status !== 'completed';
      return true;
    });
  }, [allTopics, filterMode]);

  const currentEntry =
    allTopics.find((e) => e.topic.id === selectedTopicId) ||
    filteredTopics[0] ||
    allTopics[0] ||
    null;

  const currentTopic = currentEntry?.topic || null;

  const topicQuizHistory = useMemo(
    () =>
      currentTopic
        ? quizResults.filter((q) => q.topicId === currentTopic.id)
        : [],
    [quizResults, currentTopic]
  );

  const handleSelect = (topicId: string) => {
    onSelectTopic(topicId);
    setQuizOpen(false);
    setQuizSubmitted(false);
    setValidationMsg('');
    setQuizError('');
    setActivitySavedMsg('');
    setReflectionDraft(reflections[topicId] || '');
  };

  const handleOpenCuratedQuiz = (topic: RoadmapTopic) => {
    setActiveQuestions(topic.quiz);
    setQuizSource('curated');
    setAnswers({});
    setQuizSubmitted(false);
    setValidationMsg('');
    setQuizError('');
    setQuizOpen(true);
  };

  const handleGenerateAiQuiz = async (topic: RoadmapTopic) => {
    setQuizLoading(true);
    setQuizError('');
    setValidationMsg('');
    setQuizSubmitted(false);
    setAnswers({});

    try {
      const res = await safeFetchJson<{ questions?: QuizQuestion[]; error?: string }>(
        '/api/ai/quiz',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topicTitle: topic.title,
            topicDescription: topic.description,
            academicLevel: ACADEMIC_LEVEL_LABELS[profile.academicLevel],
            branch: profile.branch || 'CSE',
            experienceLevel: profile.experienceLevel,
            careerPath: CAREER_PATHS[profile.selectedPathId].title,
          }),
        },
        10000
      );
      if (!res.ok || !Array.isArray(res.data?.questions)) {
        throw new Error(res.errorMessage || 'Unable to generate AI quiz.');
      }
      setActiveQuestions(res.data.questions);
      setQuizSource('gemini');
      setQuizOpen(true);
    } catch (err) {
      setQuizError(
        `${
          err instanceof Error ? err.message : 'AI quiz unavailable right now.'
        } Loaded the curated practice quiz instead.`
      );
      setActiveQuestions(topic.quiz);
      setQuizSource('curated');
      setQuizOpen(true);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSubmitQuiz = () => {
    if (!currentTopic) return;
    if (activeQuestions.some((q) => typeof answers[q.id] !== 'number')) {
      setValidationMsg('Please choose an answer for every question before submitting.');
      return;
    }
    setValidationMsg('');
    let correctCount = 0;
    for (const q of activeQuestions) {
      if (answers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    }
    const percentage = Math.round((correctCount / activeQuestions.length) * 100);
    const result: QuizResult = {
      id: `quiz-${Date.now()}`,
      topicId: currentTopic.id,
      topicTitle: currentTopic.title,
      score: correctCount,
      totalQuestions: activeQuestions.length,
      percentage,
      completedAtISO: new Date().toISOString(),
      source: quizSource,
    };
    setQuizSubmitted(true);
    onSaveQuizResult(currentTopic.id, result);
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E1B4B]">Learn & Practice</h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {CAREER_PATHS[profile.selectedPathId].title} · Adapted for{' '}
            {ACADEMIC_LEVEL_LABELS[profile.academicLevel]}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-full bg-[#F1F5FF] border border-[#E0E7FF]">
          {(
            [
              { id: 'all', label: 'All Topics' },
              { id: 'active', label: 'In Queue' },
              { id: 'completed', label: 'Completed' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                filterMode === tab.id
                  ? 'bg-white text-[#312E81] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E1B4B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredTopics.length === 0 ? (
        <div className="rounded-3xl border border-[#E0E7FF] bg-white p-8 text-center space-y-3">
          <p className="text-base font-bold text-[#1E1B4B]">
            No topics match the "{filterMode}" filter yet
          </p>
          <p className="text-sm text-[#64748B]">
            Switch back to All Topics or visit My Roadmap to explore your upcoming modules.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#4F46E5] text-white"
            >
              Show All Topics
            </button>
            <button
              type="button"
              onClick={onNavigateToRoadmap}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#4338CA]"
            >
              Open My Roadmap
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Topic Selector List */}
          <aside
            aria-label="Lesson list"
            className="lg:col-span-4 space-y-2.5"
          >
            {filteredTopics.map(({ stageTitle, topic }) => {
              const active = currentTopic?.id === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => handleSelect(topic.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    active
                      ? 'bg-[#EEF2FF] border-[#4F46E5] shadow-xs'
                      : 'bg-white border-[#E0E7FF] hover:border-[#A5B4FC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B] mb-1">
                    <span className="truncate">{stageTitle}</span>
                    <span className="tabular-nums shrink-0">{topic.estimatedMinutes}m</span>
                  </div>
                  <div className="font-bold text-sm text-[#1E1B4B] leading-snug">
                    {topic.title}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-[#4338CA]">
                    {topic.status === 'completed'
                      ? '✓ Completed'
                      : topic.status === 'quiz_due'
                      ? 'Quiz due'
                      : topic.status === 'in_progress'
                      ? 'In progress'
                      : topic.status === 'ready'
                      ? 'Ready to study'
                      : 'Preview available'}
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Active Lesson Workspace */}
          {currentTopic && (
            <section className="careeros-surface lg:col-span-8 rounded-3xl border border-[#E0E7FF] bg-white p-6 sm:p-7 space-y-6 shadow-[0_8px_24px_-18px_rgba(67,56,202,0.16)]">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4F46E5] font-semibold">
                  <span>{currentEntry?.stageTitle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {currentTopic.estimatedMinutes} min estimated
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#1E1B4B]">
                  {currentTopic.title}
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {currentTopic.lessonSummary}
                </p>
              </div>

              {/* Key Takeaways */}
              <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-2">
                <h3 className="text-xs font-bold text-[#312E81]">Key Takeaways</h3>
                <ul className="space-y-1.5 text-sm text-[#334155] list-disc pl-5">
                  {currentTopic.keyTakeaways.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>

              {/* Subtopics Checklist */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#1E1B4B]">Study Checklist</h3>
                <div className="space-y-2">
                  {currentTopic.subtopics.map((sub) => (
                    <label
                      key={sub.id}
                      className="flex items-center gap-3 p-3 rounded-xl border border-[#EEF2FF] bg-[#FAFBFF] cursor-pointer hover:border-[#C7D2FE]"
                    >
                      <input
                        type="checkbox"
                        checked={sub.completed}
                        onChange={() => onToggleSubtopic(currentTopic.id, sub.id)}
                        className="h-4 w-4 accent-[#4F46E5] rounded"
                      />
                      <span
                        className={`text-sm ${
                          sub.completed ? 'line-through text-[#64748B]' : 'text-[#1E1B4B]'
                        }`}
                      >
                        {sub.title}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Hands-on / Thinking Activity + Reflection */}
              <div className="p-5 rounded-2xl bg-[#F5F3FF]/70 border border-[#E0E7FF] space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#312E81]">
                  <BookOpen className="w-4 h-4 text-[#4F46E5]" />
                  Practice Activity
                </div>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {currentTopic.practiceTask}
                </p>
                <div>
                  <label
                    htmlFor="topic-reflection"
                    className="block text-xs font-semibold text-[#4338CA] mb-1.5"
                  >
                    Optional short reflection (what clicked for you?)
                  </label>
                  <textarea
                    id="topic-reflection"
                    rows={2}
                    value={reflectionDraft || reflections[currentTopic.id] || ''}
                    onChange={(e) => setReflectionDraft(e.target.value)}
                    placeholder="Write 1–2 sentences summarizing your takeaway or solution sketch..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onCompleteActivity(
                        currentTopic.id,
                        (reflectionDraft || reflections[currentTopic.id] || '').trim()
                      );
                      setActivitySavedMsg(
                        'Study activity saved and progress updated for today.'
                      );
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:from-[#4338CA] hover:to-[#6D28D9]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {currentTopic.status === 'completed'
                      ? 'Update Reflection'
                      : 'Complete Learning Activity'}
                  </button>

                  {activitySavedMsg && (
                    <span className="text-xs font-medium text-[#065F46]">{activitySavedMsg}</span>
                  )}
                </div>
              </div>

              {/* External Resources (Honestly Labeled) */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-[#1E1B4B]">
                  Suggested External Resources
                </h3>
                <p className="text-xs text-[#64748B]">
                  Third-party links open outside CareerOS; availability depends on the external site.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentTopic.externalResources.map((res) => (
                    <a
                      key={res.label}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3.5 rounded-2xl border border-[#E0E7FF] bg-[#FAFBFF] hover:bg-[#EEF2FF] transition-colors flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#1E1B4B]">{res.label}</div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">{res.provider}</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Topic Quiz Section */}
              <div className="pt-4 border-t border-[#EEF2FF] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#1E1B4B] flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-[#4F46E5]" />
                      Topic Check-In Quiz
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      {topicQuizHistory.length > 0
                        ? `Best recent score: ${Math.max(
                            ...topicQuizHistory.map((q) => q.percentage)
                          )}% (${topicQuizHistory.length} attempt${
                            topicQuizHistory.length > 1 ? 's' : ''
                          })`
                        : 'Short single-choice check based directly on this topic.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenCuratedQuiz(currentTopic)}
                      className="px-4 py-2 rounded-full text-xs font-semibold text-[#4338CA] bg-[#EEF2FF] hover:bg-[#E0E7FF]"
                    >
                      Take Curated Quiz
                    </button>
                    {geminiConfigured && (
                      <button
                        type="button"
                        disabled={quizLoading}
                        onClick={() => handleGenerateAiQuiz(currentTopic)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60"
                      >
                        {quizLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        Generate Fresh AI Quiz
                      </button>
                    )}
                  </div>
                </div>

                {quizError && (
                  <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
                    {quizError}
                  </div>
                )}

                {quizOpen && activeQuestions.length > 0 && (
                  <div className="p-5 rounded-2xl bg-[#F8FAFF] border border-[#C7D2FE] space-y-5">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#4338CA]">
                      <span>
                        {quizSource === 'gemini'
                          ? 'Generated with Gemini · Verified Format'
                          : 'Curated Practice Quiz'}
                      </span>
                      <span className="tabular-nums">{activeQuestions.length} questions</span>
                    </div>

                    {activeQuestions.map((q, qIdx) => {
                      const chosen = answers[q.id];
                      return (
                        <fieldset key={q.id} className="space-y-2">
                          <legend className="text-sm font-semibold text-[#1E1B4B]">
                            {qIdx + 1}. {q.question}
                          </legend>
                          <div className="space-y-1.5">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = chosen === optIdx;
                              const isCorrect = optIdx === q.correctIndex;
                              let borderCls = 'border-[#E2E8F0] bg-white text-[#334155]';
                              if (quizSubmitted) {
                                if (isCorrect) {
                                  borderCls = 'border-[#10B981] bg-[#ECFDF5] text-[#065F46] font-semibold';
                                } else if (isSelected) {
                                  borderCls = 'border-[#EF4444] bg-[#FEF2F2] text-[#991B1B]';
                                }
                              } else if (isSelected) {
                                borderCls = 'border-[#4F46E5] bg-[#EEF2FF] text-[#1E1B4B] font-medium';
                              }

                              return (
                                <label
                                  key={opt}
                                  className={`flex items-center gap-3 p-3 rounded-xl border text-sm cursor-pointer transition-colors ${borderCls}`}
                                >
                                  <input
                                    type="radio"
                                    name={q.id}
                                    disabled={quizSubmitted}
                                    checked={isSelected}
                                    onChange={() => {
                                      setValidationMsg('');
                                      setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                                    }}
                                    className="accent-[#4F46E5]"
                                  />
                                  <span>{opt}</span>
                                </label>
                              );
                            })}
                          </div>
                          {quizSubmitted && (
                            <p className="text-xs text-[#475569] bg-white/80 p-2.5 rounded-xl border border-[#E0E7FF]">
                              <strong className="text-[#312E81]">Explanation: </strong>
                              {q.explanation}
                            </p>
                          )}
                        </fieldset>
                      );
                    })}

                    {validationMsg && (
                      <p role="alert" className="text-xs font-semibold text-[#B91C1C]">
                        {validationMsg}
                      </p>
                    )}

                    {!quizSubmitted ? (
                      <button
                        type="button"
                        onClick={handleSubmitQuiz}
                        className="px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA]"
                      >
                        Submit Quiz
                      </button>
                    ) : (
                      <div className="p-4 rounded-2xl bg-white border border-[#A7F3D0] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <Award className="w-5 h-5 text-[#059669]" />
                          <span className="text-sm font-bold text-[#1E1B4B] tabular-nums">
                            Score:{' '}
                            {
                              activeQuestions.filter((q) => answers[q.id] === q.correctIndex)
                                .length
                            }{' '}
                            / {activeQuestions.length} (
                            {Math.round(
                              (activeQuestions.filter((q) => answers[q.id] === q.correctIndex)
                                .length /
                                activeQuestions.length) *
                                100
                            )}
                            %)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenCuratedQuiz(currentTopic)}
                          className="text-xs font-semibold text-[#4F46E5] hover:underline"
                        >
                          Retake Quiz
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
