import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  Bookmark,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Info,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ACADEMIC_LEVEL_LABELS,
  BTECH_BRANCHES,
  SAMPLE_OPPORTUNITIES,
} from '../data/careerContent';
import type {
  AppState,
  BTechBranch,
  OpportunityCategory,
  OpportunityItem,
  ReminderFrequency,
  StudentProfile,
} from '../types';
import { daysUntilDeadline, isOpportunityExpired } from '../utils/storage';

interface OpportunitiesViewProps {
  state: AppState;
  initialSelectedId?: string | null;
  onToggleSave: (id: string) => void;
  onToggleReminder: (id: string) => void;
  onToggleApplied: (id: string) => void;
  onUpdateReminderSettings: (patch: Partial<StudentProfile>) => void;
}

const CATEGORIES: { id: 'all' | OpportunityCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'workshop', label: 'Workshops' },
  { id: 'competition', label: 'Codeathons & Contests' },
  { id: 'internship', label: 'Internships' },
  { id: 'scholarship', label: 'Scholarships' },
  { id: 'program', label: 'Programs' },
];

export const OpportunitiesView: React.FC<OpportunitiesViewProps> = ({
  state,
  initialSelectedId,
  onToggleSave,
  onToggleReminder,
  onToggleApplied,
  onUpdateReminderSettings,
}) => {
  const { profile } = state;
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'all' | OpportunityCategory>('all');
  const [matchLevelOnly, setMatchLevelOnly] = useState(true);
  const [selectedBranch, setSelectedBranch] = useState<'all' | BTechBranch>(
    profile.branch || 'all'
  );
  const [savedOnly, setSavedOnly] = useState(false);
  const [showExpired, setShowExpired] = useState(false);
  const [browserPermStatus, setBrowserPermStatus] = useState('');
  const [selectedOpp, setSelectedOpp] = useState<OpportunityItem | null>(() =>
    initialSelectedId
      ? SAMPLE_OPPORTUNITIES.find((o) => o.id === initialSelectedId) || null
      : null
  );

  useEffect(() => {
    setSelectedBranch(profile.branch || 'all');
  }, [profile.branch]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SAMPLE_OPPORTUNITIES.filter((opp) => {
      if (!showExpired && isOpportunityExpired(opp.deadlineISO)) return false;
      if (category !== 'all' && opp.category !== category) return false;
      if (matchLevelOnly && !opp.eligibilityLevels.includes(profile.academicLevel)) {
        return false;
      }
      if (
        selectedBranch !== 'all' &&
        opp.relevantBranches &&
        !opp.relevantBranches.includes(selectedBranch)
      ) {
        return false;
      }
      if (savedOnly && !state.savedOpportunityIds.includes(opp.id)) return false;
      if (q) {
        const hay = `${opp.title} ${opp.organization} ${opp.skills.join(' ')} ${opp.summary} ${opp.sourceLabel} ${(opp.relevantBranches || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    searchQuery,
    category,
    matchLevelOnly,
    selectedBranch,
    savedOnly,
    showExpired,
    profile.academicLevel,
    state.savedOpportunityIds,
  ]);

  const handleRequestBrowserPermission = async () => {
    setBrowserPermStatus('');
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserPermStatus(
        'Browser Notification API is unavailable here. In-app bell reminders remain active.'
      );
      return;
    }
    if (Notification.permission === 'granted') {
      onUpdateReminderSettings({ browserNotificationsEnabled: true });
      setBrowserPermStatus(
        'Browser alerts enabled while CareerOS is open in your browser.'
      );
      return;
    }
    if (Notification.permission === 'denied') {
      onUpdateReminderSettings({ browserNotificationsEnabled: false });
      setBrowserPermStatus(
        'Browser permission is blocked in browser settings. In-app reminders still work.'
      );
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      onUpdateReminderSettings({ browserNotificationsEnabled: true });
      setBrowserPermStatus('Browser alert permission granted.');
    } else {
      onUpdateReminderSettings({ browserNotificationsEnabled: false });
      setBrowserPermStatus('Permission declined. CareerOS will only show in-app bell alerts.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Honest Demo Sample Catalog Notice */}
      <section className="careeros-surface rounded-3xl border border-[#E0E7FF] bg-white p-6 space-y-4 shadow-[0_8px_24px_-18px_rgba(67,56,202,0.16)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1E1B4B]">Opportunities & Tech Events</h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Discover hackathons, codeathons, workshops, scholarships, and internships with deadline tracking.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs font-medium text-[#92400E]">
            <Info className="w-4 h-4 shrink-0" />
            <span>Curated Demo Sample Catalog · Not a live external aggregator</span>
          </div>
        </div>

        {/* Live feed transparency & Reminder Controls Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-4 rounded-2xl bg-[#F8FAFF] border border-[#E0E7FF]">
          <div className="lg:col-span-6 space-y-1">
            <p className="text-xs font-bold text-[#1E1B4B] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#5B4DF0]" />
              How live external feeds connect
            </p>
            <p className="text-xs text-[#475569] leading-relaxed">
              No external opportunity portal API is configured in this environment, so dates and links below are sample placeholders marked with source and verification dates. To enable live updates later, connect an official college RSS/JSON feed or partner API via a server route (<code className="font-mono text-[11px]">/api/opportunities</code>).
            </p>
          </div>

          <div className="lg:col-span-6 flex flex-wrap items-center justify-start lg:justify-end gap-2.5">
            <div>
              <label htmlFor="opp-reminder-freq" className="block text-[11px] font-semibold text-[#312E81] mb-1">
                Reminder Frequency
              </label>
              <select
                id="opp-reminder-freq"
                value={profile.reminderFrequency}
                onChange={(e) =>
                  onUpdateReminderSettings({
                    reminderFrequency: e.target.value as ReminderFrequency,
                    remindersEnabled: e.target.value !== 'off',
                  })
                }
                className="px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-medium text-[#1E1B4B]"
              >
                <option value="daily">Daily Study + Deadlines</option>
                <option value="deadline_only">Deadline Alerts Only</option>
                <option value="weekly">Weekly Summary</option>
                <option value="off">Paused</option>
              </select>
            </div>

            <div>
              <span className="block text-[11px] font-semibold text-[#312E81] mb-1">
                Opt-in Browser Alerts
              </span>
              {profile.browserNotificationsEnabled ? (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateReminderSettings({ browserNotificationsEnabled: false });
                    setBrowserPermStatus('Browser push notifications paused.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] whitespace-nowrap"
                >
                  <Bell className="w-3.5 h-3.5" />
                  Enabled (Click to Pause)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRequestBrowserPermission}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-[#312E81] border border-[#C7D2FE] hover:bg-[#EEF2FF] whitespace-nowrap"
                >
                  <Bell className="w-3.5 h-3.5 text-[#5B4DF0]" />
                  Enable Browser Alerts
                </button>
              )}
            </div>
          </div>

          {browserPermStatus && (
            <p className="lg:col-span-12 text-xs font-medium text-[#4338CA]">
              {browserPermStatus}
            </p>
          )}
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by title, organizer, source, or skill (e.g., C, Java, Git, Hackathon)..."
              aria-label="Filter opportunities"
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#CBD5E1] bg-[#F8FAFF] text-sm text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMatchLevelOnly((v) => !v)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap ${
                matchLevelOnly
                  ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                  : 'bg-white text-[#475569] border-[#CBD5E1]'
              }`}
            >
              {matchLevelOnly
                ? `${ACADEMIC_LEVEL_LABELS[profile.academicLevel]} Only`
                : 'All Academic Years'}
            </button>
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors tabular-nums whitespace-nowrap ${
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
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap ${
                showExpired
                  ? 'bg-[#EEF2FF] text-[#312E81] border-[#6366F1]'
                  : 'bg-white text-[#64748B] border-[#E2E8F0]'
              }`}
            >
              {showExpired ? 'Showing Closed Samples' : 'Active Dates Only'}
            </button>
          </div>
        </div>

        {/* Clickable Department / Branch Filter Pills */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-[#312E81]">
            Filter by Department / Branch
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedBranch('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedBranch === 'all'
                  ? 'bg-[#1E1B4B] text-white'
                  : 'bg-[#F8FAFF] text-[#475569] border border-[#E0E7FF] hover:border-[#818CF8]'
              }`}
            >
              All Branches
            </button>
            {BTECH_BRANCHES.map((branch) => (
              <button
                key={branch}
                type="button"
                onClick={() => setSelectedBranch(branch)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedBranch === branch
                    ? 'bg-[#5B4DF0] text-white shadow-xs'
                    : 'bg-[#F8FAFF] text-[#475569] border border-[#E0E7FF] hover:border-[#818CF8]'
                }`}
              >
                {branch}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#EEF2FF]">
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
            Try clearing your search, switching to "All Academic Years", or choosing another department filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategory('all');
              setMatchLevelOnly(false);
              setSelectedBranch('all');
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
            const reminderOn = (state.opportunityReminderIds || []).includes(opp.id);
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
                      {opp.category} · {opp.sourceLabel}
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
                        ? `Closed (${opp.deadlineISO} ${opp.deadlineTimezone})`
                        : daysLeft === 0
                        ? `Closes today (${opp.deadlineTimezone})`
                        : `${daysLeft}d left · ${opp.deadlineISO} (${opp.deadlineTimezone})`}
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
                      {opp.location} ({opp.isRemote ? 'Remote' : 'In-person / Hybrid'})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {opp.dateRangeLabel}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                    <span className="text-[#4338CA] font-medium">
                      Skills: {opp.skills.join(' · ')}
                    </span>
                    <span className="tabular-nums">Verified: {opp.lastVerifiedISO}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EEF2FF] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleSave(opp.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap ${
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
                      onClick={() => onToggleReminder(opp.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap ${
                        reminderOn
                          ? 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]'
                          : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#818CF8]'
                      }`}
                    >
                      {reminderOn ? (
                        <>
                          <Bell className="w-3.5 h-3.5" />
                          Reminder On
                        </>
                      ) : (
                        <>
                          <BellOff className="w-3.5 h-3.5" />
                          Remind Me
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleApplied(opp.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap ${
                        applied
                          ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                          : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#818CF8]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {applied ? 'Applied' : 'Track'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedOpp(opp)}
                    className="px-4 py-1.5 rounded-full text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] whitespace-nowrap"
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
                  {selectedOpp.category} · {selectedOpp.sourceLabel}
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
                {selectedOpp.relevantBranches ? ` · Branches: ${selectedOpp.relevantBranches.join(', ')}` : ''}
              </div>
              <div>
                <strong>Location:</strong> {selectedOpp.location} (
                {selectedOpp.isRemote ? 'Remote friendly' : 'On-site / Hybrid'})
              </div>
              <div>
                <strong>Deadline:</strong> {selectedOpp.deadlineISO} ({selectedOpp.deadlineTimezone}) ·{' '}
                {selectedOpp.dateRangeLabel}
              </div>
              <div>
                <strong>Source & Verification:</strong> {selectedOpp.sourceLabel} · Last checked {selectedOpp.lastVerifiedISO}
              </div>
              <div>
                <strong>Portal URL (Demo Sample):</strong>{' '}
                <a
                  href={selectedOpp.officialLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#4F46E5] underline inline-flex items-center gap-1"
                >
                  <span>{selectedOpp.officialLinkUrl}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div>
                <strong>Relevant Skills:</strong> {selectedOpp.skills.join(', ')}
              </div>
            </div>

            <p className="text-sm text-[#334155] leading-relaxed">{selectedOpp.summary}</p>

            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                This is a seeded demo listing for planning practice. Always verify exact dates and eligibility on the organizer’s official website before applying.
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => onToggleReminder(selectedOpp.id)}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#92400E]"
              >
                {(state.opportunityReminderIds || []).includes(selectedOpp.id)
                  ? 'Disable Deadline Alert'
                  : 'Set Deadline Alert'}
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(selectedOpp.id)}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#312E81]"
              >
                {state.savedOpportunityIds.includes(selectedOpp.id)
                  ? 'Remove Bookmark'
                  : 'Bookmark'}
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
