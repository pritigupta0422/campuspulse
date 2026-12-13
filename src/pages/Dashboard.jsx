import React, { useMemo, useState } from 'react';
import { apiUrl } from '../utils/api';
import { Link } from 'react-router-dom';
import { Search, X, CalendarDays, Sparkles, Loader2 } from 'lucide-react';
import { useCampus } from '../context/useCampus';
import HeroBanner from '../components/HeroBanner';
import CategoryCards from '../components/CategoryCards';
import TrendingEvents from '../components/TrendingEvents';
import EventCard from '../components/EventCard';
import CampusNotices from '../components/CampusNotices';
import CampusTimeline from '../components/CampusTimeline';
import RightSidebar from '../components/RightSidebar';
import { HeroSkeleton, EventCardSkeleton } from '../components/Skeletons';
import EmptyState from '../components/EmptyState';

export default function Dashboard() {
  const {
    visibleEvents: events,
    notices,
    deadlines,
    timeline,
    notifications,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    toggleRegister,
    toggleSave,
    markNotificationRead,
    markAllNotificationsRead,
    runSmartReminders,
    geminiConfigured,
    isBootstrapping,
  } = useCampus();

  const [recs, setRecs] = useState([]);
  const [recsLoading, setRecsLoading] = useState(false);
  const [recsError, setRecsError] = useState(null);

  const loadRecommendations = async () => {
    setRecsError(null);
    setRecsLoading(true);
    try {
      const res = await fetch(apiUrl('/api/ai/recommendations'));
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load recommendations');
      setRecs(data.recommendations || []);
    } catch (err) {
      setRecsError(err.message);
    } finally {
      setRecsLoading(false);
    }
  };

  const featuredEvent = useMemo(
    () => events.find((e) => e.featured) || events[0],
    [events]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((e) => {
      const catOk = selectedCategory === 'All' || e.category === selectedCategory;
      const qOk =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.organizer.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [events, selectedCategory, searchQuery]);

  const trendingList = useMemo(() => {
    const t = filteredEvents.filter((e) => e.trending);
    return t.length > 0 ? t : filteredEvents;
  }, [filteredEvents]);

  const nextRegisteredOrUpcoming = useMemo(() => {
    return events.find((e) => e.registered) || events[0];
  }, [events]);

  return (
    <div className="flex flex-col gap-5">
      {/* Top Bar: Search & Quick Status */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
            KIIT Campus Discovery
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Your personalized KIIT University feed of events, deadlines, and notices
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events, clubs, venues..."
            className="w-full pl-10 pr-9 py-2.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs sm:text-[13px] text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--accent-text)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Center + Right Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Center Main Column */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-5 min-w-0">
          {isBootstrapping ? (
            <HeroSkeleton />
          ) : (
            <HeroBanner event={featuredEvent} onRegister={toggleRegister} />
          )}

          <CategoryCards
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          <TrendingEvents
            events={trendingList}
            onSave={toggleSave}
            onRegister={toggleRegister}
            isLoading={isBootstrapping}
          />

          {/* AI Personalized Recommendations */}
          <section className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--text-primary)]" />
                <div>
                  <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                    AI Recommendations For You
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Tailored to your KIIT department, year, interests, and saved events
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={loadRecommendations}
                disabled={recsLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--bg-elevated)] border border-[var(--border-hover)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer disabled:opacity-50"
              >
                {recsLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{recs.length > 0 ? 'Refresh Picks' : 'Get Gemini Picks'}</span>
              </button>
            </div>

            {recsError && <p className="text-xs text-[var(--status-danger-text)] mb-2">{recsError}</p>}

            {recs.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recs.map((rec) => {
                  const ev = events.find((e) => e.id === rec.eventId);
                  if (!ev) return null;
                  return (
                    <Link
                      key={rec.eventId}
                      to={`/events/${ev.id}`}
                      className="rounded-[14px] bg-[var(--bg-elevated)] hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                          {ev.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-primary)] text-xs font-bold">
                          {rec.matchScore}% Match
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{ev.title}</p>
                      <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                        {rec.reason}
                      </p>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                {geminiConfigured
                  ? 'Click "Get Gemini Picks" to generate personalized event recommendations with explanations.'
                  : 'Connect GEMINI_API_KEY on the backend to unlock live Gemini recommendations.'}
              </p>
            )}
          </section>

          {/* Upcoming Events Horizontal Collection */}
          <section className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[var(--text-primary)]" />
                <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                  Upcoming Events
                </h2>
              </div>
              <Link
                to="/calendar"
                className="text-xs font-medium text-[var(--text-primary)] hover:text-[var(--text-primary)]"
              >
                Open Calendar
              </Link>
            </div>

            {isBootstrapping ? (
              <div className="flex items-stretch gap-3.5 overflow-x-auto no-scrollbar pb-1">
                <EventCardSkeleton compact />
                <EventCardSkeleton compact />
                <EventCardSkeleton compact />
              </div>
            ) : filteredEvents.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No upcoming events match your filter"
                description="Reset your search or category selection to view all scheduled KIIT events."
                actionLabel="Reset Filters"
                onAction={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
              />
            ) : (
              <div
                className="flex items-stretch gap-3.5 overflow-x-auto no-scrollbar pb-1"
              >
                {filteredEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onSave={toggleSave}
                    onRegister={toggleRegister}
                    compact
                  />
                ))}
              </div>
            )}
          </section>

          {/* Notice Board & Campus Timeline */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-6">
              <CampusNotices notices={notices} isLoading={isBootstrapping} />
            </div>
            <div className="xl:col-span-6">
              <CampusTimeline items={timeline} isLoading={isBootstrapping} />
            </div>
          </div>
        </div>

        {/* Right Activity Sidebar */}
        <div className="lg:col-span-4 xl:col-span-3">
          <RightSidebar
            nextEvent={nextRegisteredOrUpcoming}
            events={events}
            deadlines={deadlines}
            notifications={notifications}
            onMarkRead={markNotificationRead}
            onMarkAllRead={markAllNotificationsRead}
            onRunReminders={runSmartReminders}
          />
        </div>
      </div>
    </div>
  );
}
