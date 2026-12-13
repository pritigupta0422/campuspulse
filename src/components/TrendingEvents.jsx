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
    <section className="rounded-[18px] bg-[#15161C]/80 border border-[var(--border-subtle)] p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-violet-500/15 border border-violet-400/25 flex items-center justify-center text-violet-300">
            <Flame className="w-4 h-4" />
          </span>
          <div>
            <h2 className="font-display text-sm sm:text-base font-semibold text-white">
              Trending on Campus
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Most popular events this week
            </p>
          </div>
        </div>

        <Link
          to="/explore"
          className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-violet-200"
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
