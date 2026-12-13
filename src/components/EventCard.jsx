import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Bookmark, Users, CheckCircle2 } from 'lucide-react';

export default function EventCard({
  event,
  onSave,
  onRegister,
  compact = false,
}) {
  return (
    <div
      className={`group rounded-[18px] bg-[#15161C] border border-white/[0.08] hover:border-white/[0.18] overflow-hidden flex flex-col transition-all duration-300 ${
        compact ? 'w-[250px] sm:w-[270px] shrink-0' : 'w-full'
      }`}
    >
      {/* Image */}
      <div className="relative h-[140px] w-full overflow-hidden bg-[#1D1E26]">
        <Link to={`/events/${event.id}`} className="block w-full h-full">
          <img
            src={event.image}
            alt={event.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#15161C] via-transparent to-black/30" />
        </Link>

        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#08090D]/75 backdrop-blur-md border border-white/[0.1] text-[10px] font-medium text-emerald-200">
          {event.category}
        </span>

        <button
          type="button"
          onClick={() => onSave(event.id)}
          aria-label={event.saved ? 'Unsave event' : 'Save event'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors cursor-pointer ${
            event.saved
              ? 'bg-emerald-500/30 border-emerald-400/50 text-emerald-200'
              : 'bg-[#08090D]/70 border-white/[0.1] text-[#92929D] hover:text-white'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${event.saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <Link to={`/events/${event.id}`}>
            <h3 className="font-display text-sm font-semibold text-white group-hover:text-emerald-200 transition-colors line-clamp-1">
              {event.title}
            </h3>
          </Link>
          <p className="text-[11px] text-[#92929D] mt-0.5 truncate">
            {event.organizer}
          </p>

          <div className="flex flex-col gap-1 mt-2.5 text-[11px] text-[#B0B0BD]">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              {event.date}
            </span>
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              {event.location}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.06]">
          <span className="inline-flex items-center gap-1 text-[11px] text-[#92929D]">
            <Users className="w-3.5 h-3.5" />
            {event.registrations} going
          </span>

          {onRegister && (
            <button
              type="button"
              onClick={() => onRegister(event.id)}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                event.registered
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-white/[0.08] hover:bg-emerald-500/25 text-white border border-white/[0.08]'
              }`}
            >
              {event.registered ? (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Registered</span>
                </>
              ) : (
                <span>Register</span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
