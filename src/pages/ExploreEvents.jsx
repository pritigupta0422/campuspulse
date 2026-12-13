import React, { useMemo, useState } from 'react';
import { apiUrl } from '../utils/api';
import { Search, X, Sparkles, Loader2, Filter } from 'lucide-react';
import { useCampus } from '../context/useCampus';
import { CATEGORIES, FEE_STATUS } from '../data/events';
import EventCard from '../components/EventCard';

export default function ExploreEvents({ savedOnly = false, freeOnly = false }) {
  const {
    events,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    toggleRegister,
    toggleSave,
  } = useCampus();

  const [aiQuery, setAiQuery] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);

  const [feeFilter, setFeeFilter] = useState(freeOnly ? 'FREE' : 'ALL');
  const [venueFilter, setVenueFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [regStatusFilter, setRegStatusFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [nowTs] = useState(() => Date.now());

  const publishedEvents = useMemo(
    () =>
      events.filter(
        (e) =>
          e.eventStatus !== 'UNPUBLISHED' &&
          e.eventStatus !== 'ARCHIVED' &&
          e.eventStatus !== 'CANCELLED'
      ),
    [events]
  );

  const venues = useMemo(
    () => Array.from(new Set(publishedEvents.map((e) => e.location).filter(Boolean))),
    [publishedEvents]
  );

  const departments = useMemo(
    () => Array.from(new Set(publishedEvents.map((e) => e.department).filter(Boolean))),
    [publishedEvents]
  );

  const handleAiDiscover = async (e) => {
    e.preventDefault();
    const q = aiQuery.trim();
    if (!q || aiLoading) return;
    setAiError(null);
    setAiLoading(true);
    try {
      const res = await fetch(apiUrl('/api/ai/discover'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI discovery failed');
      setAiResult(data);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const filtered = useMemo(() => {
    if (aiResult && Array.isArray(aiResult.matchingEventIds)) {
      const idSet = new Set(aiResult.matchingEventIds);
      return publishedEvents.filter((e) => idSet.has(e.id));
    }
    const q = searchQuery.trim().toLowerCase();
    return publishedEvents.filter((e) => {
      if (savedOnly && !e.saved) return false;
      if (freeOnly || feeFilter === 'FREE') {
        if (e.feeStatus !== FEE_STATUS.FREE_CONFIRMED) return false;
      } else if (feeFilter === 'PAID') {
        if (e.feeStatus !== FEE_STATUS.PAID_CONFIRMED) return false;
      }
      if (selectedCategory !== 'All' && e.category !== selectedCategory) return false;
      if (venueFilter !== 'ALL' && e.location !== venueFilter) return false;
      if (deptFilter !== 'ALL' && e.department !== deptFilter) return false;
      if (regStatusFilter === 'OPEN' && e.registrationOpen === false) return false;
      if (regStatusFilter === 'REGISTERED' && !e.registered) return false;
      if (upcomingOnly && new Date(e.isoDate).getTime() < nowTs - 86400000) {
        return false;
      }
      if (dateFrom && (e.startDate || '') < dateFrom) return false;
      if (dateTo && (e.startDate || '') > dateTo) return false;
      const qOk =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.organizer.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q);
      return qOk;
    });
  }, [
    publishedEvents,
    savedOnly,
    freeOnly,
    feeFilter,
    selectedCategory,
    venueFilter,
    deptFilter,
    regStatusFilter,
    dateFrom,
    dateTo,
    upcomingOnly,
    nowTs,
    searchQuery,
    aiResult,
  ]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
            {freeOnly
              ? 'Free KIIT Events (Verified)'
              : savedOnly
              ? 'Saved Events'
              : 'Explore KIIT Campus Events'}
          </h1>
          <p className="text-xs text-[#92929D] mt-0.5">
            {freeOnly
              ? 'Only events with verified free entry from official KIIT sources'
              : savedOnly
              ? 'Events you bookmarked to attend or review later'
              : 'Discover technical, cultural, sports, seminars, competitions, and workshops'}
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#92929D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by name, club, or venue..."
            className="w-full pl-10 pr-9 py-2.5 rounded-full bg-[#15161C] border border-white/[0.08] text-xs sm:text-[13px] text-white placeholder-[#92929D] focus:outline-none focus:border-violet-400/60"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#92929D] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* AI Natural Language Event Discovery */}
      {!savedOnly && !freeOnly && (
        <div className="rounded-[18px] bg-[#15161C] border border-violet-500/20 p-4 flex flex-col gap-2.5">
          <form onSubmit={handleAiDiscover} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Sparkles className="w-4 h-4 text-violet-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder='AI Discovery: e.g. "Show free coding events this month" or "events with registration open"'
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#08090D] border border-white/[0.08] text-xs text-white placeholder-[#92929D] focus:outline-none focus:border-violet-400/60"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={aiLoading || !aiQuery.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-purple-500 text-[#08090D] font-bold text-xs disabled:opacity-50 cursor-pointer"
              >
                {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>AI Search</span>
              </button>
              {aiResult && (
                <button
                  type="button"
                  onClick={() => {
                    setAiResult(null);
                    setAiQuery('');
                  }}
                  className="px-3 py-2.5 rounded-full bg-white/[0.06] text-xs text-white cursor-pointer"
                >
                  Clear AI
                </button>
              )}
            </div>
          </form>

          {aiError && <p className="text-xs text-rose-300">{aiError}</p>}
          {aiResult && (
            <p className="text-xs text-violet-200">
              <span className="font-semibold">Gemini Match:</span> {aiResult.explanation}
            </p>
          )}
        </div>
      )}

      {/* Multi-Filter Bar (Category, Fee, Venue, Department, Reg Status, Date) */}
      {!savedOnly && (
        <div className="rounded-[16px] bg-[#15161C]/70 border border-white/[0.08] p-3.5 flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1 text-[#92929D] font-medium mr-1">
            <Filter className="w-3.5 h-3.5 text-violet-400" />
            Filters:
          </span>

          {!freeOnly && (
            <select
              value={feeFilter}
              onChange={(e) => setFeeFilter(e.target.value)}
              className="px-3 py-1.5 rounded-full bg-[#08090D] border border-white/[0.08] text-white"
            >
              <option value="ALL">All Fees</option>
              <option value="FREE">Free Only (Verified)</option>
              <option value="PAID">Paid Only</option>
            </select>
          )}

          <select
            value={venueFilter}
            onChange={(e) => setVenueFilter(e.target.value)}
            className="px-3 py-1.5 rounded-full bg-[#08090D] border border-white/[0.08] text-white max-w-[180px]"
          >
            <option value="ALL">All Venues</option>
            {venues.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-1.5 rounded-full bg-[#08090D] border border-white/[0.08] text-white max-w-[180px]"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={regStatusFilter}
            onChange={(e) => setRegStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-full bg-[#08090D] border border-white/[0.08] text-white"
          >
            <option value="ALL">All Registration</option>
            <option value="OPEN">Registration Open</option>
            <option value="REGISTERED">My Registered</option>
          </select>

          <label className="inline-flex items-center gap-1.5 text-[#92929D]">
            <span>From</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-2.5 py-1.5 rounded-full bg-[#08090D] border border-white/[0.08] text-white"
            />
          </label>

          <label className="inline-flex items-center gap-1.5 text-[#92929D]">
            <span>To</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-2.5 py-1.5 rounded-full bg-[#08090D] border border-white/[0.08] text-white"
            />
          </label>

          <button
            type="button"
            onClick={() => setUpcomingOnly((u) => !u)}
            className={`px-3 py-1.5 rounded-full border cursor-pointer ${
              upcomingOnly
                ? 'bg-violet-500/25 border-violet-400/50 text-violet-200'
                : 'bg-[#08090D] border-white/[0.08] text-[#92929D]'
            }`}
          >
            Upcoming Only
          </button>

          {(feeFilter !== 'ALL' ||
            venueFilter !== 'ALL' ||
            deptFilter !== 'ALL' ||
            regStatusFilter !== 'ALL' ||
            upcomingOnly ||
            dateFrom ||
            dateTo) && (
            <button
              type="button"
              onClick={() => {
                if (!freeOnly) setFeeFilter('ALL');
                setVenueFilter('ALL');
                setDeptFilter('ALL');
                setRegStatusFilter('ALL');
                setUpcomingOnly(false);
                setDateFrom('');
                setDateTo('');
              }}
              className="px-3 py-1.5 rounded-full text-violet-300 hover:text-violet-200 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      )}

      {/* Category Pills */}
      <div
        data-lenis-prevent
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {['All', ...CATEGORIES.map((c) => c.id)].map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#8B5CF6] to-purple-500 text-[#08090D] font-bold shadow-[0_0_16px_rgba(139,92,246,0.3)]'
                  : 'bg-[#15161C] border border-white/[0.08] text-[#92929D] hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Event Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onSave={toggleSave}
              onRegister={toggleRegister}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[18px] bg-[#15161C] border border-white/[0.08] p-10 text-center">
          <p className="text-sm font-medium text-white">No events found</p>
          <p className="text-xs text-[#92929D] mt-1">
            Try clearing your search or switching filters.
          </p>
        </div>
      )}
    </div>
  );
}
