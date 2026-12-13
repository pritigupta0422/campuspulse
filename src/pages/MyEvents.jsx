import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Bookmark, History, Sparkles, CalendarDays } from 'lucide-react';
import { useCampus } from '../context/useCampus';
import EventCard from '../components/EventCard';
import CampusTimeline from '../components/CampusTimeline';
import DeadlineTracker from '../components/DeadlineTracker';
import NotificationPanel from '../components/NotificationPanel';

export default function MyEvents() {
  const {
    visibleEvents: events,
    profile,
    recentlyViewedIds,
    timeline,
    deadlines,
    notifications,
    toggleRegister,
    toggleSave,
    markNotificationRead,
    markAllNotificationsRead,
    runSmartReminders,
  } = useCampus();
  const [tab, setTab] = useState('registered');
  const [nowTs] = useState(() => Date.now());

  const registeredEvents = events.filter((e) => e.registered);
  const savedEvents = events.filter((e) => e.saved);
  const upcomingEvents = events.filter(
    (e) =>
      e.eventStatus !== 'UNPUBLISHED' &&
      e.eventStatus !== 'CANCELLED' &&
      new Date(e.isoDate).getTime() >= nowTs - 86400000
  );
  const recommendedEvents = events.filter(
    (e) =>
      e.eventStatus !== 'UNPUBLISHED' &&
      (profile.interests || []).includes(e.category)
  );
  const recentlyViewed = (recentlyViewedIds || [])
    .map((id) => events.find((e) => e.id === id))
    .filter(Boolean);

  const displayed =
    tab === 'registered'
      ? registeredEvents
      : tab === 'saved'
      ? savedEvents
      : tab === 'upcoming'
      ? upcomingEvents
      : tab === 'recommended'
      ? recommendedEvents
      : recentlyViewed;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            My Campus
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Track your registered events, saved bookmarks, recently viewed, deadlines, and timeline
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] self-start">
          <button
            type="button"
            onClick={() => setTab('registered')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'registered'
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Registered ({registeredEvents.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'saved'
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved ({savedEvents.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('recent')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'recent'
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Recently Viewed ({recentlyViewed.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('upcoming')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'upcoming'
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Upcoming ({upcomingEvents.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('recommended')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'recommended'
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Recommended ({recommendedEvents.length})</span>
          </button>
        </div>
      </div>

      {displayed.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayed.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onSave={toggleSave}
              onRegister={toggleRegister}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-10 text-center">
          <p className="text-sm font-semibold text-[var(--text-primary)]">No events in this list yet</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1 mb-4">
            Browse upcoming KIIT events to register or bookmark them.
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center px-4 py-2 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-xs font-bold text-[var(--text-on-accent)]"
          >
            Explore Events
          </Link>
        </div>
      )}

      {/* Timeline, Deadlines & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6">
          <CampusTimeline items={timeline} />
        </div>
        <div className="lg:col-span-6 flex flex-col gap-4">
          <DeadlineTracker deadlines={deadlines} />
          <NotificationPanel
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
