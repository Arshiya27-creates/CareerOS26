import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  Compass,
  FolderGit2,
  Globe,
  Info,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import { BTECH_BRANCHES } from '../data/careerContent';
import {
  CAREER_EXPLORER_PROFILES,
  SALARY_GEOGRAPHIES,
} from '../data/careerExplorerData';
import type {
  AppState,
  BTechBranch,
  CareerExplorerProfile,
  CareerPathId,
  SalaryGeography,
} from '../types';

interface CareerExplorerViewProps {
  state: AppState;
  onSelectLongTermGoal: (
    pathId: CareerPathId,
    goalTitle: string,
    isUndecided: boolean
  ) => void;
  onChangeSalaryGeography: (geo: SalaryGeography) => void;
  onOpenStudyPlan: () => void;
}

export const CareerExplorerView: React.FC<CareerExplorerViewProps> = ({
  state,
  onSelectLongTermGoal,
  onChangeSalaryGeography,
  onOpenStudyPlan,
}) => {
  const { profile } = state;
  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState<'all' | BTechBranch>(
    profile.branch || 'all'
  );
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [compareIds, setCompareIds] = useState<CareerPathId[]>([]);
  const [expandedId, setExpandedId] = useState<CareerPathId | null>(
    !profile.longTermGoalUndecided && profile.selectedPathId !== 'undecided'
      ? profile.selectedPathId
      : CAREER_EXPLORER_PROFILES[0].id
  );
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setBranchFilter(profile.branch || 'all');
    setCategoryFilter('all');
  }, [profile.branch]);

  const branchScopedProfiles = useMemo(() => {
    if (branchFilter === 'all') return CAREER_EXPLORER_PROFILES;
    return CAREER_EXPLORER_PROFILES.filter((p) => p.relevantBranches.includes(branchFilter));
  }, [branchFilter]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(branchScopedProfiles.map((p) => p.categoryLabel)));
    return ['all', ...unique];
  }, [branchScopedProfiles]);

  const filteredPaths = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return branchScopedProfiles.filter((p) => {
      if (categoryFilter !== 'all' && p.categoryLabel !== categoryFilter) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.everydayDescription} ${p.relevantBranches.join(' ')} ${p.foundationSkills.join(' ')} ${p.specializedSkills.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [branchScopedProfiles, searchQuery, categoryFilter]);

  const compareProfiles = useMemo(
    () => CAREER_EXPLORER_PROFILES.filter((p) => compareIds.includes(p.id)),
    [compareIds]
  );

  const selectedGoalProfile = CAREER_EXPLORER_PROFILES.find(
    (p) => p.id === profile.selectedPathId && !profile.longTermGoalUndecided
  );

  const toggleCompare = (id: CareerPathId) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleChooseGoal = (path: CareerExplorerProfile) => {
    onSelectLongTermGoal(path.id, `Grow toward ${path.shortTitle}`, false);
    setSavedNotice(
      `Saved "${path.shortTitle}" as your long-term career goal and added beginner milestones to your Study Plan.`
    );
    window.setTimeout(() => setSavedNotice(''), 5000);
  };

  const handleMarkUndecided = () => {
    onSelectLongTermGoal(
      'undecided',
      `Exploring ${profile.branch || 'engineering'} career options calmly`,
      true
    );
    setSavedNotice(
      'Marked long-term goal as Undecided / Still Exploring. Your Study Plan focuses on your branch core 1st-year foundations plus cross-path exploration.'
    );
    window.setTimeout(() => setSavedNotice(''), 5000);
  };

  const geo = profile.salaryGeography || 'India';

  return (
    <div className="space-y-6">
      {/* Header & Current Long-Term Goal Status */}
      <section className="careeros-surface careeros-glass rounded-[28px] p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5B4DF0]">
              <Compass className="w-4 h-4" />
              <span>All-Branch Engineering Career Explorer</span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#1E1B4B]">
              Explore Engineering & Tech Career Paths
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              Click any department—CSE, CSM, ECE, EEE, Mechanical, Civil, AI & Data Science, or IT—to understand everyday roles, required foundations, beginner projects, and approximate entry-level pay ranges.
            </p>
          </div>

          <div className="rounded-2xl bg-white/85 border border-[#E0E7FF] p-4 min-w-[240px] max-w-sm space-y-2">
            <div className="text-[11px] font-semibold text-[#5B4DF0]">
              Current Long-Term Career Goal
            </div>
            <div className="text-sm font-bold text-[#1E1B4B]">
              {selectedGoalProfile
                ? selectedGoalProfile.title
                : 'Undecided / Still Exploring'}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {!profile.longTermGoalUndecided && (
                <button
                  type="button"
                  onClick={handleMarkUndecided}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-[#F8FAFF] border border-[#CBD5E1] text-[#475569] hover:bg-[#EEF2FF]"
                >
                  Mark Undecided
                </button>
              )}
              <button
                type="button"
                onClick={onOpenStudyPlan}
                className="px-3.5 py-1 rounded-full text-xs font-semibold bg-[#5B4DF0] text-white hover:bg-[#4F46E5]"
              >
                See Milestones in Study Plan
              </button>
            </div>
          </div>
        </div>

        {savedNotice && (
          <div
            role="status"
            className="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs sm:text-sm font-medium text-[#065F46] flex items-center gap-2"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Controls: Search, Category, Geography for Salary */}
        <div className="flex flex-col lg:flex-row gap-3 pt-2 border-t border-[#E6E8FA]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search roles, tools, or skills (e.g., CAD, AutoCAD, Circuits, Java, Data)..."
              aria-label="Search engineering career paths"
              className="w-full pl-10 pr-4 py-2 rounded-full border border-[#CBD5E1] bg-white/90 text-sm text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#5B4DF0]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="explorer-salary-geo"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#312E81]"
            >
              <Globe className="w-4 h-4 text-[#5B4DF0]" />
              Salary Geography:
            </label>
            <select
              id="explorer-salary-geo"
              value={geo}
              onChange={(e) => onChangeSalaryGeography(e.target.value as SalaryGeography)}
              className="px-3.5 py-2 rounded-full border border-[#C7D2FE] bg-white text-xs font-semibold text-[#1E1B4B]"
            >
              {SALARY_GEOGRAPHIES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Department / Branch filter pills */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setBranchFilter('all');
                setCategoryFilter('all');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                branchFilter === 'all'
                  ? 'bg-[#1E1B4B] text-white'
                  : 'bg-white/85 text-[#475569] border border-[#E0E7FF] hover:border-[#818CF8]'
              }`}
            >
              All Branches
            </button>
            {BTECH_BRANCHES.map((branch) => (
              <button
                key={branch}
                type="button"
                onClick={() => {
                  setBranchFilter(branch);
                  setCategoryFilter('all');
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                  branchFilter === branch
                    ? 'bg-[#5B4DF0] text-white shadow-xs'
                    : 'bg-white/85 text-[#475569] border border-[#E0E7FF] hover:border-[#818CF8]'
                }`}
              >
                {branch}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    categoryFilter === cat
                      ? 'bg-[#EEF2FF] text-[#312E81] border border-[#6366F1]'
                      : 'bg-white/70 text-[#475569] border border-transparent hover:border-[#C7D2FE]'
                  }`}
                >
                  {cat === 'all' ? 'All Categories' : cat}
                </button>
              ))}
            </div>

            <span className="text-xs text-[#64748B]">
              Select up to 3 cards to compare ({compareIds.length}/3)
            </span>
          </div>
        </div>
      </section>

      {/* Side-by-side comparison tray */}
      {compareProfiles.length > 0 && (
        <section
          aria-label="Compare selected career paths"
          className="careeros-surface careeros-glass rounded-[28px] p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#1E1B4B] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#5B4DF0]" />
              Side-by-Side Comparison ({compareProfiles.length})
            </h2>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs font-semibold text-[#5B4DF0] hover:underline"
            >
              Clear comparison
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {compareProfiles.map((cp) => {
              const sal = cp.salaries[geo];
              const isSelected = !profile.longTermGoalUndecided && profile.selectedPathId === cp.id;
              return (
                <div
                  key={cp.id}
                  className="rounded-2xl bg-white/90 border border-[#D8D3FE] p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-[#5B4DF0]">
                      {cp.categoryLabel}
                    </div>
                    <h3 className="text-sm font-bold text-[#1E1B4B]">{cp.shortTitle}</h3>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {cp.everydayDescription}
                    </p>
                    <div className="text-xs">
                      <strong className="text-[#1E1B4B]">Best for:</strong>{' '}
                      <span className="text-[#475569]">{cp.whoMightEnjoyIt}</span>
                    </div>
                    <div className="text-xs">
                      <strong className="text-[#1E1B4B]">Foundations:</strong>{' '}
                      <span className="text-[#475569]">{cp.foundationSkills.join(', ')}</span>
                    </div>
                    <div className="text-xs">
                      <strong className="text-[#1E1B4B]">Later Tools:</strong>{' '}
                      <span className="text-[#475569]">{cp.specializedSkills.join(', ')}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F8FAFF] border border-[#E0E7FF] text-xs space-y-0.5">
                      <div className="font-semibold text-[#312E81]">
                        {sal.geography} Entry-Level ({sal.currency})
                      </div>
                      <div className="font-bold text-[#1E1B4B] tabular-nums">{sal.rangeText}</div>
                      <div className="text-[10px] text-[#64748B]">
                        Checked {sal.lastCheckedISO} · Approximate guide
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleChooseGoal(cp)}
                    className={`w-full py-2 rounded-full text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                        : 'bg-[#5B4DF0] text-white hover:bg-[#4F46E5]'
                    }`}
                  >
                    {isSelected ? '✓ Active Long-Term Goal' : `Select ${cp.shortTitle}`}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Scannable Career Cards Grid */}
      {filteredPaths.length === 0 ? (
        <div className="careeros-surface rounded-[28px] p-8 text-center space-y-3">
          <p className="text-base font-bold text-[#1E1B4B]">No career paths match your filter</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setBranchFilter('all');
              setCategoryFilter('all');
            }}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-[#5B4DF0] text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPaths.map((path) => {
            const isSelected =
              !profile.longTermGoalUndecided && profile.selectedPathId === path.id;
            const isComparing = compareIds.includes(path.id);
            const isExpanded = expandedId === path.id;
            const sal = path.salaries[geo];

            return (
              <article
                key={path.id}
                className={`careeros-surface careeros-glass rounded-[26px] p-5 sm:p-6 transition-all ${
                  isSelected ? 'ring-2 ring-[#6C5DF6]' : ''
                }`}
              >
                {/* Summary Row */}
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-[#5B4DF0]">
                        {path.categoryLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#4338CA] font-medium">
                        {path.relevantBranches.join(', ')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#64748B]">{path.workStyleSummary}</span>
                      {isSelected && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-[#065F46]">
                            ✓ Your Selected Long-Term Goal
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold text-[#1E1B4B]">
                      {path.title}
                    </h2>
                    <p className="text-sm text-[#334155] leading-relaxed">
                      {path.everydayDescription}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569] pt-1">
                      <span>
                        <strong className="text-[#1E1B4B]">Foundations:</strong>{' '}
                        {path.foundationSkills.join(' · ')}
                      </span>
                      <span className="font-semibold text-[#312E81] tabular-nums">
                        Fresher ({geo}): {sal.rangeText}
                      </span>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleCompare(path.id)}
                      className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                        isComparing
                          ? 'bg-[#EEF2FF] text-[#312E81] border-[#6C5DF6]'
                          : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#818CF8]'
                      }`}
                    >
                      {isComparing ? '✓ In Compare' : 'Compare'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : path.id)}
                      className="px-3.5 py-2 rounded-full text-xs font-semibold bg-white text-[#312E81] border border-[#CBD5E1] hover:bg-[#F8FAFF]"
                    >
                      {isExpanded ? 'Hide Details' : 'Roadmap & Salary'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleChooseGoal(path)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'bg-[#059669] text-white'
                          : 'bg-gradient-to-r from-[#5B4DF0] to-[#7C6AF6] text-white hover:from-[#4F46E5] hover:to-[#6C5DF6]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Selected Goal
                        </>
                      ) : (
                        <>
                          <Briefcase className="w-3.5 h-3.5" />
                          Choose Goal
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Detailed Guidance */}
                {isExpanded && (
                  <div className="mt-5 pt-5 border-t border-[#E6E8FA] grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 space-y-4">
                      <div>
                        <h3 className="text-xs font-bold text-[#312E81] mb-1.5">
                          Example Everyday Work & Projects
                        </h3>
                        <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#334155]">
                          {path.exampleWork.map((w) => (
                            <li key={w}>{w}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-xs font-bold text-[#312E81] mb-1.5">
                          Who Might Enjoy This Path
                        </h3>
                        <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                          {path.whoMightEnjoyIt}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-2xl bg-white/80 border border-[#E0E7FF] space-y-1">
                          <div className="text-xs font-bold text-[#1E1B4B]">
                            1st-Year Foundations
                          </div>
                          <ul className="text-xs text-[#475569] space-y-1 list-disc pl-4">
                            {path.foundationSkills.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-white/80 border border-[#E0E7FF] space-y-1">
                          <div className="text-xs font-bold text-[#1E1B4B]">
                            Later / Specialized Skills
                          </div>
                          <ul className="text-xs text-[#475569] space-y-1 list-disc pl-4">
                            {path.specializedSkills.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-5 space-y-4">
                      <div className="p-4 rounded-2xl bg-white/85 border border-[#E0E7FF] space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#312E81]">
                          <Sparkles className="w-3.5 h-3.5 text-[#5B4DF0]" />
                          Practical Learning Roadmap
                        </div>
                        <ol className="list-decimal pl-4 space-y-1 text-xs text-[#334155]">
                          {path.learningRoadmapSteps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="p-4 rounded-2xl bg-white/85 border border-[#E0E7FF] space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#312E81]">
                          <FolderGit2 className="w-3.5 h-3.5 text-[#5B4DF0]" />
                          Beginner Project Ideas
                        </div>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-[#334155]">
                          {path.beginnerProjects.map((proj) => (
                            <li key={proj}>{proj}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#C7D2FE] space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2 font-bold text-[#1E1B4B]">
                          <span>Entry-Level / Fresher Estimate ({sal.geography})</span>
                          <span className="text-[11px] font-medium text-[#5B4DF0]">
                            {sal.needsVerification ? 'Needs Verification' : 'Approximate'}
                          </span>
                        </div>
                        <div className="text-sm font-extrabold text-[#1E1B4B] tabular-nums">
                          {sal.rangeText}
                        </div>
                        <div className="text-[11px] text-[#475569]">
                          {sal.currency} · {sal.payPeriod}
                        </div>
                        <div className="text-[11px] text-[#64748B] flex items-start gap-1.5 pt-1">
                          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#5B4DF0]" />
                          <span>
                            {sal.disclaimer} Source: {sal.sourceLabel} (Last checked: {sal.lastCheckedISO}).
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
