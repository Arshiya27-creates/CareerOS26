import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Info,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { ACADEMIC_LEVEL_LABELS, SAMPLE_OPPORTUNITIES } from '../data/careerContent';
import type { AppState, OpportunityCategory, OpportunityItem } from '../types';
import { daysUntilDeadline, isOpportunityExpired } from '../utils/storage';

interface OpportunitiesViewProps {
  state: AppState;
  initialSelectedId?: string | null;
  onToggleSave: (id: string) => void;
  onToggleApplied: (id: string) => void;
}

const CATEGORIES: { id: 'all' | OpportunityCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'internship', label: 'Internships' },
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'scholarship', label: 'Scholarships' },
  { id: 'workshop', label: 'Workshops' },
  { id: 'competition', label: 'Competitions' },
  { id: 'program', label: 'Programs' },
];

export const OpportunitiesView: React.FC<OpportunitiesViewProps> = ({
  state,
  initialSelectedId,
  onToggleSave,
  onToggleApplied,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'all' | OpportunityCategory>('all');
  const [matchLevelOnly, setMatchLevelOnly] = useState(true);
  const [savedOnly, setSavedOnly] = useState(false);
  const [showExpired, setShowExpired] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState<OpportunityItem | null>(() =>
    initialSelectedId
      ? SAMPLE_OPPORTUNITIES.find((o) => o.id === initialSelectedId) || null
      : null
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SAMPLE_OPPORTUNITIES.filter((opp) => {
      if (!showExpired && isOpportunityExpired(opp.deadlineISO)) return false;
      if (category !== 'all' && opp.category !== category) return false;
      if (matchLevelOnly && !opp.eligibilityLevels.includes(state.profile.academicLevel)) {
        return false;
      }
      if (savedOnly && !state.savedOpportunityIds.includes(opp.id)) return false;
      if (q) {
        const hay = `${opp.title} ${opp.organization} ${opp.skills.join(' ')} ${opp.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [searchQuery, category, matchLevelOnly, savedOnly, showExpired, state.profile.academicLevel, state.savedOpportunityIds]);

  return (
    <div className="space-y-6">
      {/* Header + Honest Demo Label */}
      <section className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4 shadow-[0_8px_24px_-18px_rgba(67,56,202,0.16)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1E1B4B]">Opportunities</h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Explore sample internships, hackathons, scholarships, and student workshops tailored by eligibility.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#EEF2FF] border border-[#C7D2FE] text-xs font-medium text-[#3730A3]">
            <Info className="w-4 h-4 shrink-0" />
            <span>Seeded Demo Sample Data · Not a live external feed</span>
          </div>
        </div>

        {/* Search & Toggle Controls */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by title, organization, or skill (e.g., Python, React, IoT)..."
              aria-label="Filter opportunities"
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#CBD5E1] bg-[#F8FAFF] text-sm text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMatchLevelOnly((v) => !v)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                matchLevelOnly
                  ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                  : 'bg-white text-[#475569] border-[#CBD5E1]'
              }`}
            >
              {ACADEMIC_LEVEL_LABELS[state.profile.academicLevel]} Eligible
            </button>
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors tabular-nums ${
                savedOnly
                  ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                  : 'bg-white text-[#475569] border-[#CBD5E1]'
              }`}
            >
              Saved ({state.savedOpportunityIds.length})
            </button>
            <button
              type="button"
              onClick={() => setShowExpired((v) => !v)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                showExpired
                  ? 'bg-[#EEF2FF] text-[#312E81] border-[#6366F1]'
                  : 'bg-white text-[#64748B] border-[#E2E8F0]'
              }`}
            >
              {showExpired ? 'Showing Expired Examples' : 'Active Dates Only'}
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                category === cat.id
                  ? 'bg-[#EEF2FF] text-[#312E81] border border-[#6366F1]'
                  : 'bg-[#F8FAFF] text-[#475569] border border-transparent hover:border-[#C7D2FE]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Opportunity Grid / Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E0E7FF] bg-white p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-[#1E1B4B]">
            No matching sample opportunities found
          </h2>
          <p className="text-sm text-[#64748B] max-w-md mx-auto">
            Try clearing your search, turning off "Saved Only", or expanding eligibility beyond{' '}
            {ACADEMIC_LEVEL_LABELS[state.profile.academicLevel]}.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategory('all');
              setMatchLevelOnly(false);
              setSavedOnly(false);
            }}
            className="px-5 py-2 rounded-full text-xs font-semibold bg-[#4F46E5] text-white"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((opp) => {
            const saved = state.savedOpportunityIds.includes(opp.id);
            const applied = state.appliedOpportunityIds.includes(opp.id);
            const expired = isOpportunityExpired(opp.deadlineISO);
            const daysLeft = daysUntilDeadline(opp.deadlineISO);

            return (
              <article
                key={opp.id}
                className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-5 flex flex-col justify-between gap-4 shadow-[0_8px_24px_-18px_rgba(67,56,202,0.14)]"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#4F46E5] capitalize">
                      {opp.category} · Demo Sample
                    </span>
                    <span
                      className={`font-medium tabular-nums ${
                        expired
                          ? 'text-[#B91C1C]'
                          : daysLeft <= 14
                          ? 'text-[#B45309]'
                          : 'text-[#64748B]'
                      }`}
                    >
                      {expired
                        ? `Closed (${opp.deadlineISO})`
                        : daysLeft === 0
                        ? 'Closes today'
                        : `${daysLeft} days left`}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-[#1E1B4B] leading-snug">
                    {opp.title}
                  </h2>
                  <p className="text-xs font-medium text-[#475569]">
                    {opp.organization} · {opp.eligibilityLabel}
                  </p>
                  <p className="text-sm text-[#475569] leading-relaxed line-clamp-2">
                    {opp.summary}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] pt-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {opp.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {opp.dateRangeLabel}
                    </span>
                  </div>

                  <div className="text-xs text-[#4338CA]">
                    Skills: {opp.skills.join(' · ')}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EEF2FF] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleSave(opp.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        saved
                          ? 'bg-[#EEF2FF] text-[#312E81] border-[#6366F1]'
                          : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#818CF8]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {saved ? 'Saved' : 'Save'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleApplied(opp.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        applied
                          ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                          : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#818CF8]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {applied ? 'Marked Applied' : 'Track Applied'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedOpp(opp)}
                    className="px-4 py-1.5 rounded-full text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA]"
                  >
                    View Details
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {selectedOpp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B4B]/30 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="opp-detail-title"
        >
          <div className="bg-white rounded-3xl border border-[#E0E7FF] shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#4F46E5] capitalize">
                  {selectedOpp.category} · Demo Sample Opportunity
                </p>
                <h2 id="opp-detail-title" className="text-xl font-bold text-[#1E1B4B] mt-1">
                  {selectedOpp.title}
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">{selectedOpp.organization}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOpp(null)}
                aria-label="Close opportunity details"
                className="p-2 rounded-full text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF] space-y-2 text-xs text-[#334155]">
              <div>
                <strong>Eligibility:</strong> {selectedOpp.eligibilityLabel}
              </div>
              <div>
                <strong>Location:</strong> {selectedOpp.location} (
                {selectedOpp.isRemote ? 'Remote friendly' : 'On-site / Hybrid'})
              </div>
              <div>
                <strong>Schedule:</strong> {selectedOpp.dateRangeLabel} (Deadline:{' '}
                {selectedOpp.deadlineISO})
              </div>
              <div>
                <strong>Relevant Skills:</strong> {selectedOpp.skills.join(', ')}
              </div>
            </div>

            <p className="text-sm text-[#334155] leading-relaxed">{selectedOpp.summary}</p>

            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex items-start gap-2">
              <ExternalLink className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                This is a seeded demo listing to help you practice planning and deadline tracking. Always check official university or organizer portals before applying.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onToggleSave(selectedOpp.id)}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#312E81]"
              >
                {state.savedOpportunityIds.includes(selectedOpp.id)
                  ? 'Remove Bookmark'
                  : 'Bookmark Deadline'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedOpp(null)}
                className="px-5 py-2 rounded-full text-xs font-semibold bg-[#4F46E5] text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
