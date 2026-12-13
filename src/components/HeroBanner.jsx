import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';

export default function HeroBanner({ event, onRegister }) {
  if (!event) return null;

  return (
    <section className="relative w-full rounded-[20px] bg-[#15161C] border border-white/[0.08] overflow-hidden min-h-[260px] sm:min-h-[290px] flex flex-col justify-end p-5 sm:p-7">
      {/* Background Event Photograph */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090D] via-[#08090D]/80 to-[#08090D]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/40" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-emerald-600/20 blur-3xl" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-2xl">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-[11px] font-semibold text-emerald-200 backdrop-blur-md">
            <Sparkles className="w-3 h-3" />
            {event.category}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/[0.1] text-[11px] font-medium text-white/85 backdrop-blur-md">
            Featured Campus Event
          </span>
        </div>

        <Link to={`/events/${event.id}`} className="group block">
          <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-white leading-tight group-hover:text-emerald-200 transition-colors">
            {event.title}
          </h1>
        </Link>

        <p className="text-xs sm:text-sm text-[#C4C4CF] mt-2 line-clamp-2 max-w-xl leading-relaxed">
          {event.shortDesc}
        </p>

        {/* Date & Location */}
        <div className="flex flex-wrap items-center gap-4 mt-3.5 text-xs text-[#92929D]">
          <span className="inline-flex items-center gap-1.5 text-white/85">
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
            {event.date} · {event.time}
          </span>
          <span className="inline-flex items-center gap-1.5 text-white/85">
            <MapPin className="w-3.5 h-3.5 text-teal-400" />
            {event.location}
          </span>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 mt-5">
          <button
            type="button"
            onClick={() => onRegister(event.id)}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer active:scale-95 ${
              event.registered
                ? 'bg-white/[0.1] text-emerald-300 border border-emerald-400/45 hover:bg-white/[0.15]'
                : 'bg-gradient-to-r from-[#17D059] to-teal-500 text-[#08090D] font-bold shadow-[0_6px_24px_rgba(23,208,89,0.35)] hover:opacity-95'
            }`}
          >
            {event.registered ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Registered</span>
              </>
            ) : (
              <span>Register Now</span>
            )}
          </button>

          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.1] text-xs sm:text-sm font-medium text-white backdrop-blur-md transition-colors"
          >
            <span>Explore Events</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
