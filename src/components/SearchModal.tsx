import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Briefcase, Calendar, Compass, Search, X } from 'lucide-react';
import {
  CAREER_PATHS,
  getSelectableCareerPathsForBranch,
  SAMPLE_OPPORTUNITIES,
} from '../data/careerContent';
import { CAREER_EXPLORER_PROFILES } from '../data/careerExplorerData';
import type { AppState, NavPage } from '../types';
import { isOpportunityExpired } from '../utils/storage';

interface SearchModalProps {
  isOpen: boolean;
  state: AppState;
  onClose: () => void;
  onSelectResult: (page: NavPage, itemId?: string) => void;
}

interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  kind:
    | 'Study Plan Task'
    | 'Career Explorer'
    | 'Lesson / Topic'
    | 'Opportunity (Demo)'
    | 'Career Path';
  page: NavPage;
  itemId?: string;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  state,
  onClose,
  onSelectResult,
}) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen]);

  const results = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    const hits: SearchHit[] = [];

    for (const task of state.dailyTasks) {
      if (
        !q ||
        task.title.toLowerCase().includes(q) ||
        task.topic.toLowerCase().includes(q) ||
        task.goalLabel.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `task-${task.id}`,
          title: task.title,
          subtitle: `${task.scheduledDateISO} · ${task.estimatedMinutes} min · ${task.goalLabel}`,
          kind: 'Study Plan Task',
          page: 'planner',
        });
      }
    }

    for (const role of CAREER_EXPLORER_PROFILES) {
      if (
        !q ||
        role.title.toLowerCase().includes(q) ||
        role.everydayDescription.toLowerCase().includes(q) ||
        role.foundationSkills.join(' ').toLowerCase().includes(q) ||
        role.specializedSkills.join(' ').toLowerCase().includes(q)
      ) {
        hits.push({
          id: `explorer-${role.id}`,
          title: role.title,
          subtitle: `${role.categoryLabel} · Foundations & Salary Guide`,
          kind: 'Career Explorer',
          page: 'explorer',
        });
      }
    }

    for (const stage of state.stages) {
      for (const topic of stage.topics) {
        if (
          !q ||
          topic.title.toLowerCase().includes(q) ||
          topic.description.toLowerCase().includes(q) ||
          stage.title.toLowerCase().includes(q)
        ) {
          hits.push({
            id: `topic-${topic.id}`,
            title: topic.title,
            subtitle: `${stage.title} · ${topic.estimatedMinutes} min`,
            kind: 'Lesson / Topic',
            page: 'learn',
            itemId: topic.id,
          });
        }
      }
    }

    for (const opp of SAMPLE_OPPORTUNITIES) {
      if (isOpportunityExpired(opp.deadlineISO)) continue;
      const hay = `${opp.title} ${opp.organization} ${opp.skills.join(' ')} ${opp.category}`.toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          id: `opp-${opp.id}`,
          title: opp.title,
          subtitle: `${opp.organization} · Deadline ${opp.deadlineISO} (${opp.deadlineTimezone})`,
          kind: 'Opportunity (Demo)',
          page: 'opportunities',
          itemId: opp.id,
        });
      }
    }

    getSelectableCareerPathsForBranch(
      state.profile.academicLevel,
      state.profile.branch
    ).forEach((pid) => {
      const path = CAREER_PATHS[pid];
      if (
        !q ||
        path.title.toLowerCase().includes(q) ||
        path.tagline.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `path-${pid}`,
          title: path.title,
          subtitle: path.tagline,
          kind: 'Career Path',
          page: 'roadmap',
        });
      }
    });

    return hits.slice(0, 14);
  }, [query, state.dailyTasks, state.stages, state.profile.academicLevel, state.profile.branch]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      const hit = results[activeIdx];
      onSelectResult(hit.page, hit.itemId);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#1E1B4B]/30 backdrop-blur-xs pt-16 sm:pt-24 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search skills, study tasks, careers, and opportunities"
      onKeyDown={handleKeyDown}
    >
      <div className="bg-white rounded-3xl border border-[#E0E7FF] shadow-2xl max-w-xl w-full overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#EEF2FF]">
          <Search className="w-5 h-5 text-[#4F46E5] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="Search C, Java, Git, Study Plan tasks, CSE careers, or opportunities..."
            aria-label="Search CareerOS"
            className="flex-1 text-sm text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-full text-[#64748B] hover:bg-[#F1F5F9]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="p-6 text-center space-y-1.5">
              <p className="text-sm font-semibold text-[#1E1B4B]">No matching items found</p>
              <p className="text-xs text-[#64748B]">
                Try searching for "C", "Java", "Git", "Frontend", "Aptitude", or "Hackathon".
              </p>
            </div>
          ) : (
            results.map((hit, idx) => {
              const Icon =
                hit.kind === 'Study Plan Task'
                  ? Calendar
                  : hit.kind === 'Lesson / Topic'
                  ? BookOpen
                  : hit.kind === 'Opportunity (Demo)'
                  ? Briefcase
                  : Compass;
              return (
                <button
                  key={hit.id}
                  type="button"
                  onClick={() => {
                    onSelectResult(hit.page, hit.itemId);
                    onClose();
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl flex items-start gap-3 transition-colors ${
                    idx === activeIdx ? 'bg-[#EEF2FF]' : 'hover:bg-[#F8FAFF]'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-white border border-[#E0E7FF] text-[#4F46E5] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#1E1B4B] truncate">
                        {hit.title}
                      </span>
                      <span className="text-[11px] font-medium text-[#4F46E5] shrink-0">
                        {hit.kind}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] truncate">{hit.subtitle}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#F8FAFF] border-t border-[#EEF2FF] text-[11px] text-[#64748B] flex items-center justify-between">
          <span>Use ↑ ↓ to navigate · Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
};
