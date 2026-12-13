import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Bookmark } from 'lucide-react';
import { useCampus } from '../context/useCampus';
import EventCard from '../components/EventCard';

export default function MyEvents() {
  const { events, toggleRegister, toggleSave } = useCampus();
  const [tab, setTab] = useState('registered');

  const registeredEvents = events.filter((e) => e.registered);
  const savedEvents = events.filter((e) => e.saved);
  const displayed = tab === 'registered' ? registeredEvents : savedEvents;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
            My Events
          </h1>
          <p className="text-xs text-[#92929D] mt-0.5">
            Manage your confirmed event passes and bookmarked sessions
          </p>
        </div>

        <div className="inline-flex p-1 rounded-full bg-[#15161C] border border-white/[0.08] self-start">
          <button
            type="button"
            onClick={() => setTab('registered')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'registered'
                ? 'bg-emerald-500 text-white'
                : 'text-[#92929D] hover:text-white'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Registered ({registeredEvents.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'saved'
                ? 'bg-emerald-500 text-white'
                : 'text-[#92929D] hover:text-white'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved ({savedEvents.length})</span>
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
        <div className="rounded-[18px] bg-[#15161C] border border-white/[0.08] p-10 text-center">
          <p className="text-sm font-semibold text-white">
            {tab === 'registered'
              ? 'No registered events yet'
              : 'No saved events yet'}
          </p>
          <p className="text-xs text-[#92929D] mt-1 mb-4">
            Browse upcoming campus events and reserve your spot in one click.
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-xs font-semibold text-white"
          >
            Explore Events
          </Link>
        </div>
      )}
    </div>
  );
}
