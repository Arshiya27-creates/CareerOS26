import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  HelpCircle,
  Loader2,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS, CAREER_PATHS } from '../data/careerContent';
import type { AppState, DailyStudyTask, QuizQuestion, QuizResult } from '../types';
import { safeFetchJson } from '../utils/safeFetch';
import { getQuizQuestionsForTask } from '../utils/studyPlanner';

interface TaskQuizModalProps {
  task: DailyStudyTask | null;
  state: AppState;
  geminiConfigured: boolean;
  onClose: () => void;
  onTaskQuizPassed: (
    taskId: string,
    result: QuizResult,
    actualMinutes: number
  ) => void;
  onTaskQuizFailed: (taskId: string, result: QuizResult) => void;
}

export const TaskQuizModal: React.FC<TaskQuizModalProps> = ({
  task,
  state,
  geminiConfigured,
  onClose,
  onTaskQuizPassed,
  onTaskQuizFailed,
}) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [source, setSource] = useState<'curated' | 'gemini'>('curated');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [validationMsg, setValidationMsg] = useState('');
  const [actualMinutes, setActualMinutes] = useState<number>(30);

  useEffect(() => {
    if (task) {
      setQuestions(getQuizQuestionsForTask(task));
      setSource('curated');
      setAnswers({});
      setSubmitted(false);
      setValidationMsg('');
      setAiError('');
      setActualMinutes(task.estimatedMinutes);
    }
  }, [task]);

  if (!task) return null;

  const passThreshold = task.quizPassThreshold || 60;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const percentage =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const passed = submitted && percentage >= passThreshold;

  const handleGenerateFreshQuiz = async () => {
    setLoadingAi(true);
    setAiError('');
    setSubmitted(false);
    setAnswers({});
    setValidationMsg('');

    try {
      const res = await safeFetchJson<{ questions?: QuizQuestion[]; error?: string }>(
        '/api/ai/quiz',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topicTitle: task.title,
            topicDescription: `${task.topic} — ${task.learningOutcome}`,
            academicLevel: ACADEMIC_LEVEL_LABELS[state.profile.academicLevel],
            branch: state.profile.branch || 'CSE',
            experienceLevel: state.profile.experienceLevel,
            careerPath: CAREER_PATHS[state.profile.selectedPathId]?.title || 'CSE Foundations',
            questionCount: 4,
          }),
        },
        10000
      );
      if (!res.ok || !Array.isArray(res.data?.questions)) {
        throw new Error(res.errorMessage || 'Unable to generate AI quiz right now.');
      }
      setQuestions(res.data.questions);
      setSource('gemini');
    } catch (err) {
      setAiError(
        `${
          err instanceof Error ? err.message : 'AI quiz unavailable.'
        } Using curated topic check questions instead.`
      );
      setQuestions(getQuizQuestionsForTask(task));
      setSource('curated');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (questions.some((q) => typeof answers[q.id] !== 'number')) {
      setValidationMsg('Please answer all questions before submitting to complete this task.');
      return;
    }
    setValidationMsg('');
    setSubmitted(true);

    const isPass = percentage >= passThreshold;
    const result: QuizResult = {
      id: `task-quiz-${Date.now()}`,
      topicId: task.id,
      topicTitle: task.title,
      score: correctCount,
      totalQuestions: questions.length,
      percentage,
      passed: isPass,
      completedAtISO: new Date().toISOString(),
      source,
    };

    if (isPass) {
      onTaskQuizPassed(task.id, result, actualMinutes);
    } else {
      onTaskQuizFailed(task.id, result);
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
    setValidationMsg('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B4B]/35 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-quiz-title"
    >
      <div className="bg-white rounded-[28px] border border-[#E0E7FF] shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#F6F5FF] to-[#EEF2FF] border-b border-[#E0E7FF] flex items-start justify-between gap-3 shrink-0">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5B4DF0]">
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>
                Topic Check-In Quiz · Pass threshold: {passThreshold}% ·{' '}
                {source === 'gemini' ? 'Gemini Generated' : 'Curated Check'}
              </span>
            </div>
            <h2 id="task-quiz-title" className="text-lg font-bold text-[#1E1B4B] leading-snug">
              {task.title}
            </h2>
            <p className="text-xs text-[#64748B]">
              Tasks require passing this quick {questions.length}-question topic check before marking completed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz modal"
            className="p-2 rounded-full text-[#64748B] hover:bg-white transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF]">
            <div className="flex items-center gap-2.5 text-xs">
              <label htmlFor="actual-mins-input" className="font-semibold text-[#312E81]">
                Actual study minutes spent:
              </label>
              <input
                id="actual-mins-input"
                type="number"
                min={5}
                max={240}
                value={actualMinutes}
                disabled={passed}
                onChange={(e) => setActualMinutes(Math.max(5, Number(e.target.value) || 5))}
                className="w-20 px-2.5 py-1 rounded-xl border border-[#C7D2FE] bg-white text-xs font-mono text-[#1E1B4B] tabular-nums"
              />
            </div>

            {geminiConfigured && !submitted && (
              <button
                type="button"
                disabled={loadingAi}
                onClick={handleGenerateFreshQuiz}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#4338CA] hover:bg-[#E0E7FF] disabled:opacity-50"
              >
                {loadingAi ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                Fresh AI Questions
              </button>
            )}
          </div>

          {aiError && (
            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
              {aiError}
            </div>
          )}

          {questions.map((q, qIdx) => {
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
                    let cls = 'border-[#E2E8F0] bg-white text-[#334155] hover:border-[#A5B4FC]';
                    if (submitted) {
                      if (isCorrect) {
                        cls = 'border-[#10B981] bg-[#ECFDF5] text-[#065F46] font-semibold';
                      } else if (isSelected) {
                        cls = 'border-[#EF4444] bg-[#FEF2F2] text-[#991B1B]';
                      }
                    } else if (isSelected) {
                      cls = 'border-[#5B4DF0] bg-[#EEF2FF] text-[#1E1B4B] font-medium';
                    }

                    return (
                      <label
                        key={`${q.id}-${optIdx}`}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition-colors ${cls}`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          disabled={submitted}
                          checked={isSelected}
                          onChange={() => {
                            setValidationMsg('');
                            setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                          }}
                          className="mt-0.5 accent-[#5B4DF0]"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="text-xs text-[#475569] bg-[#F8FAFF] border border-[#E0E7FF] p-2.5 rounded-xl">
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

          {submitted && (
            <div
              className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                passed
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                  : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {passed ? (
                  <Award className="w-5 h-5 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <div className="text-sm font-bold tabular-nums">
                    Score: {correctCount}/{questions.length} ({percentage}%) —{' '}
                    {passed ? 'Passed & Task Completed!' : `Needs ${passThreshold}% to complete`}
                  </div>
                  <p className="text-xs">
                    {passed
                      ? 'Great recall! This task is now marked completed toward your daily qualifying streak.'
                      : 'Review the explanations above and retry whenever you are ready—missed attempts never punish your streak.'}
                  </p>
                </div>
              </div>

              {!passed && (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white border border-[#F59E0B] text-[#92400E] hover:bg-[#FEF3C7]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retry Quiz
                </button>
              )}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-[#EEF2FF] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-semibold text-[#475569] bg-[#F8FAFF] border border-[#E2E8F0] hover:bg-[#EEF2FF]"
            >
              {passed ? 'Done' : 'Close'}
            </button>
            {!submitted && (
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#5B4DF0] to-[#7C6AF6] hover:from-[#4F46E5] hover:to-[#6C5DF6] shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                Submit Quiz & Verify Completion
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
