import React from 'react';
import { Award, Calendar, CheckCircle2, Clock, Sparkles, TrendingUp } from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS, ACHIEVEMENTS, CAREER_PATHS } from '../data/careerContent';
import type { AppState, NavPage } from '../types';
import { computeDerivedStats } from '../utils/storage';

interface TrackProgressViewProps {
  state: AppState;
  onNavigate: (page: NavPage, topicId?: string) => void;
}

export const TrackProgressView: React.FC<TrackProgressViewProps> = ({ state, onNavigate }) => {
  const stats = computeDerivedStats(state);
  const { profile, stages, quizResults, activityDates, earnedAchievementIds } = state;
  const isMpc = profile.academicLevel === '12th_mpc';

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-2 shadow-[0_8px_24px_-18px_rgba(67,56,202,0.16)]">
        <div className="text-xs font-semibold text-[#4F46E5]">
          {ACADEMIC_LEVEL_LABELS[profile.academicLevel]} · {CAREER_PATHS[profile.selectedPathId].title}
        </div>
        <h1 className="text-2xl font-bold text-[#1E1B4B]">Track Progress</h1>
        <p className="text-sm text-[#475569]">
          Every percentage, streak, quiz score, and achievement below reflects your actual saved activity—nothing is simulated.
        </p>
      </section>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-5 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
            <TrendingUp className="w-4 h-4" />
            Overall Completion
          </div>
          <div className="text-2xl font-bold text-[#1E1B4B] tabular-nums">
            {stats.progressPercent}%
          </div>
          <p className="text-xs text-[#64748B] tabular-nums">
            {stats.completedTopics} of {stats.totalTopics} topics completed
          </p>
        </div>

        <div className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-5 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
            <Calendar className="w-4 h-4" />
            {isMpc ? 'Weekly Study Rhythm' : 'Active Learning Streak'}
          </div>
          <div className="text-2xl font-bold text-[#1E1B4B] tabular-nums">
            {stats.streakValue}
          </div>
          <p className="text-xs text-[#64748B]">
            {stats.streakUnitLabel} · {stats.streakDetailText}
          </p>
        </div>

        <div className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-5 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
            <Clock className="w-4 h-4" />
            Study Time Logged
          </div>
          <div className="text-2xl font-bold text-[#1E1B4B] tabular-nums">
            {stats.totalMinutesCompleted} min
          </div>
          <p className="text-xs text-[#64748B] tabular-nums">
            Across {activityDates.length} calendar {activityDates.length === 1 ? 'day' : 'days'}
          </p>
        </div>

        <div className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-5 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5]">
            <Award className="w-4 h-4" />
            Quiz Performance
          </div>
          <div className="text-2xl font-bold text-[#1E1B4B] tabular-nums">
            {stats.averageQuizPercent !== null ? `${stats.averageQuizPercent}%` : '—'}
          </div>
          <p className="text-xs text-[#64748B] tabular-nums">
            {stats.totalQuizzesTaken === 0
              ? 'No quizzes taken yet'
              : `Average across ${stats.totalQuizzesTaken} quiz${
                  stats.totalQuizzesTaken > 1 ? 'zes' : ''
                }`}
          </p>
        </div>
      </div>

      {/* Charts: Stage Completion + Quiz Score History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          aria-labelledby="stage-chart-heading"
          className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4"
        >
          <h2 id="stage-chart-heading" className="text-base font-bold text-[#1E1B4B]">
            Stage-by-Stage Completion
          </h2>
          <div className="space-y-4">
            {stages.map((stage) => {
              const total = stage.topics.length;
              const done = stage.topics.filter((t) => t.status === 'completed').length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              return (
                <div key={stage.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-semibold text-[#1E1B4B]">{stage.title}</span>
                    <span className="font-mono text-[#4F46E5] tabular-nums">
                      {done}/{total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-[#EEF2FF] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6] transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="quiz-chart-heading"
          className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="quiz-chart-heading" className="text-base font-bold text-[#1E1B4B]">
              Quiz Score History
            </h2>
            {quizResults.length > 0 && (
              <span className="text-xs text-[#64748B] tabular-nums">
                Latest {Math.min(quizResults.length, 6)} attempts
              </span>
            )}
          </div>

          {quizResults.length === 0 ? (
            <div className="p-5 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-2.5">
              <p className="text-sm font-semibold text-[#1E1B4B]">No quizzes submitted yet</p>
              <p className="text-xs text-[#475569]">
                Open any topic in Learn and complete its short quiz to record your first score here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#4F46E5] text-white"
              >
                Go to Learn & Quizzes
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {quizResults.slice(0, 6).map((qr) => (
                <div key={qr.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#1E1B4B] truncate">
                      {qr.topicTitle}
                    </span>
                    <span className="font-mono text-[#4338CA] tabular-nums shrink-0">
                      {qr.score}/{qr.totalQuestions} ({qr.percentage}%) ·{' '}
                      {new Date(qr.completedAtISO).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#EEF2FF] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#6366F1]"
                      style={{ width: `${qr.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Achievements Grid */}
      <section
        aria-labelledby="ach-grid-heading"
        className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 id="ach-grid-heading" className="text-base font-bold text-[#1E1B4B]">
              Achievements
            </h2>
            <p className="text-xs text-[#64748B]">
              Unlocked strictly from completed activities, quizzes, and planning steps.
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-[#4F46E5] tabular-nums">
            {earnedAchievementIds.length} / {ACHIEVEMENTS.length} unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = earnedAchievementIds.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-2xl border transition-colors ${
                  unlocked
                    ? 'bg-[#F5F7FF] border-[#818CF8]'
                    : 'bg-[#FAFBFF] border-[#E2E8F0] opacity-80'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-semibold text-[#4F46E5]">
                    {ach.badgeLabel}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      unlocked ? 'text-[#065F46]' : 'text-[#64748B]'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Earned
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Locked
                      </>
                    )}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#1E1B4B]">{ach.title}</h3>
                <p className="text-xs text-[#475569] mt-1">
                  {unlocked ? ach.description : `How to earn: ${ach.criteriaText}`}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Calendar Dates */}
      <section className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-3">
        <h2 className="text-base font-bold text-[#1E1B4B]">Active Study Dates</h2>
        {activityDates.length === 0 ? (
          <p className="text-sm text-[#64748B]">
            No study dates logged yet. Complete a learning activity or quiz to record today’s date.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {activityDates.map((d) => (
              <span
                key={d}
                className="px-3 py-1 rounded-full text-xs font-mono bg-[#EEF2FF] text-[#312E81] border border-[#C7D2FE] tabular-nums"
              >
                {d}
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
