import React, { useEffect, useMemo, useState } from 'react';
import { Compass, X } from 'lucide-react';
import {
  ACADEMIC_LEVEL_LABELS,
  CAREER_PATHS,
  computeDiscoveryRecommendations,
  DISCOVERY_QUESTIONS,
} from '../data/careerContent';
import type { AcademicLevel, BTechBranch, CareerPathId, DiscoveryAnswers } from '../types';

interface DiscoveryModalProps {
  isOpen: boolean;
  level: AcademicLevel;
  branch: BTechBranch | '';
  interests: string[];
  currentPathId: CareerPathId;
  initialAnswers: DiscoveryAnswers;
  onClose: () => void;
  onApplyPath: (pathId: CareerPathId, answers: DiscoveryAnswers) => void;
}

export const DiscoveryModal: React.FC<DiscoveryModalProps> = ({
  isOpen,
  level,
  branch,
  interests,
  currentPathId,
  initialAnswers,
  onClose,
  onApplyPath,
}) => {
  const [answers, setAnswers] = useState<DiscoveryAnswers>(initialAnswers);
  const [chosenPath, setChosenPath] = useState<CareerPathId>(currentPathId);

  useEffect(() => {
    if (isOpen) {
      setAnswers(initialAnswers);
      setChosenPath(currentPathId);
    }
  }, [isOpen, currentPathId, initialAnswers]);

  const isMpc = level === '12th_mpc';
  const recommendations = useMemo(
    () => computeDiscoveryRecommendations(level, branch, interests, answers),
    [level, branch, interests, answers]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B4B]/30 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="discovery-modal-title"
    >
      <div className="bg-white rounded-3xl border border-[#E0E7FF] shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 id="discovery-modal-title" className="text-lg font-bold text-[#1E1B4B]">
                Career Path Discovery Guide
              </h2>
              <p className="text-xs text-[#64748B]">
                Educational guidance tailored for {ACADEMIC_LEVEL_LABELS[level]}
                {branch ? ` · ${branch}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close career discovery dialog"
            className="p-2 rounded-full text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E1B4B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {DISCOVERY_QUESTIONS.map((q) => (
            <div key={q.id} className="space-y-2">
              <p className="text-sm font-semibold text-[#1E1B4B]">
                {(isMpc && q.mpcQuestion) || q.question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.value }))}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${
                        selected
                          ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#1E1B4B] font-semibold'
                          : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#A5B4FC]'
                      }`}
                    >
                      {(isMpc && opt.mpcLabel) || opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-3">
          <p className="text-xs font-semibold text-[#4338CA]">
            Recommended paths (compare & choose, or cancel to keep your current roadmap):
          </p>
          <div className="space-y-2">
            {recommendations.map((rec, idx) => {
              const meta = CAREER_PATHS[rec.pathId];
              const selected = chosenPath === rec.pathId;
              return (
                <button
                  key={rec.pathId}
                  type="button"
                  onClick={() => setChosenPath(rec.pathId)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                    selected
                      ? 'bg-white border-[#4F46E5] ring-2 ring-[#C7D2FE]'
                      : 'bg-white/80 border-[#E2E8F0] hover:border-[#A5B4FC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#1E1B4B]">
                      {idx === 0 ? '★ Top Match: ' : ''}
                      {meta.title}
                    </span>
                    <span className="text-xs text-[#4F46E5] font-medium">
                      {meta.weeklyHoursHint}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] mt-1">{rec.reasons.join(' · ')}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#EEF2FF]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-sm font-medium text-[#475569] hover:bg-[#F1F5F9]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onApplyPath(chosenPath, answers)}
            className="px-5 py-2 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:from-[#4338CA] hover:to-[#6D28D9]"
          >
            Use {CAREER_PATHS[chosenPath].shortTitle} Roadmap
          </button>
        </div>
      </div>
    </div>
  );
};
