import React, { useMemo, useState } from 'react';
import { Search, X, Sparkles, Loader2 } from 'lucide-react';
import { useCampus } from '../context/useCampus';
import { CATEGORIES } from '../data/events';
import EventCard from '../components/EventCard';

export default function ExploreEvents({ savedOnly = false }) {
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

  const handleAiDiscover = async (e) => {
    e.preventDefault();
    const q = aiQuery.trim();
    if (!q || aiLoading) return;
    setAiError(null);
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/discover', {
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
      return events.filter((e) => idSet.has(e.id));
    }
    const q = searchQuery.trim().toLowerCase();
    return events.filter((e) => {
      if (savedOnly && !e.saved) return false;
      const catOk = selectedCategory === 'All' || e.category === selectedCategory;
      const qOk =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.organizer.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [events, savedOnly, selectedCategory, searchQuery, aiResult]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
            {savedOnly ? 'Saved Events' : 'Explore Campus Events'}
          </h1>
          <p className="text-xs text-[#92929D] mt-0.5">
            {savedOnly
              ? 'Events you bookmarked to attend or review later'
              : 'Discover hackathons, workshops, fests, and varsity tournaments'}
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#92929D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by name, club, or venue..."
            className="w-full pl-10 pr-9 py-2.5 rounded-full bg-[#15161C] border border-white/[0.08] text-xs sm:text-[13px] text-white placeholder-[#92929D] focus:outline-none focus:border-emerald-400/60"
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
      {!savedOnly && (
        <div className="rounded-[18px] bg-[#15161C] border border-emerald-500/20 p-4 flex flex-col gap-2.5">
          <form onSubmit={handleAiDiscover} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Sparkles className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder='AI Discovery: e.g. "Find technical events this month" or "workshops for first-year students"'
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#08090D] border border-white/[0.08] text-xs text-white placeholder-[#92929D] focus:outline-none focus:border-emerald-400/60"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={aiLoading || !aiQuery.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#17D059] to-teal-500 text-[#08090D] font-bold text-xs disabled:opacity-50 cursor-pointer"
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
            <p className="text-xs text-emerald-200">
              <span className="font-semibold">Gemini Match:</span> {aiResult.explanation}
            </p>
          )}
        </div>
      )}

      {/* Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {['All', ...CATEGORIES.map((c) => c.id)].map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-[0_0_16px_rgba(23,208,89,0.3)]'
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
            Try clearing your search or switching category filters.
          </p>
        </div>
      )}
    </div>
  );
}
