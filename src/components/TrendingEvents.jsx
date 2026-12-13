import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flame, ArrowUpRight, CalendarX2 } from 'lucide-react';
import EventCard from './EventCard';
import { EventCardSkeleton } from './Skeletons';
import EmptyState from './EmptyState';

export default function TrendingEvents({ events, onSave, onRegister, isLoading = false }) {
  const [staggerDone, setStaggerDone] = useState(false);

  useEffect(() => {
    if (!isLoading && events.length > 0 && !staggerDone) {
      const id = setTimeout(() => setStaggerDone(true), 400);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [isLoading, events.length, staggerDone]);

  return (
    <section className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-primary)]">
            <Flame className="w-4 h-4" />
          </span>
          <div>
            <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
              Trending on Campus
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Most popular events this week
            </p>
          </div>
        </div>

        <Link
          to="/explore"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline"
        >
          <span>View all</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <EventCardSkeleton />
          <EventCardSkeleton />
          <EventCardSkeleton />
          <EventCardSkeleton />
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No matching events found"
          description="Try clearing your search or category filter to see more KIIT campus events."
          actionLabel="Explore All Events"
          actionTo="/explore"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {events.slice(0, 4).map((event, idx) => (
            <EventCard
              key={event.id}
              event={event}
              onSave={onSave}
              onRegister={onRegister}
              staggerIndex={!staggerDone ? idx : null}
            />
          ))}
        </div>
      )}
    </section>
  );
}
