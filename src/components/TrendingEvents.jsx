import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, ArrowUpRight } from 'lucide-react';
import EventCard from './EventCard';

export default function TrendingEvents({ events, onSave, onRegister }) {
  return (
    <section className="rounded-[18px] bg-[#15161C]/70 border border-white/[0.08] p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-300">
            <Flame className="w-4 h-4" />
          </span>
          <div>
            <h2 className="font-display text-sm sm:text-base font-semibold text-white">
              Trending on Campus
            </h2>
            <p className="text-[11px] text-[#92929D]">
              Most popular events this week
            </p>
          </div>
        </div>

        <Link
          to="/explore"
          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 hover:text-emerald-200"
        >
          <span>View all</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {events.slice(0, 4).map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onSave={onSave}
            onRegister={onRegister}
          />
        ))}
      </div>
    </section>
  );
}
