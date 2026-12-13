import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';

export default function HeroBanner({ event, onRegister }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isTouchDevice =
    typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  const enableParallax = !isTouchDevice && !prefersReducedMotion;

  const imgX = useMotionValue(0);
  const imgY = useMotionValue(0);
  const textX = useMotionValue(0);
  const textY = useMotionValue(0);

  const smoothImgX = useSpring(imgX, { stiffness: 160, damping: 24 });
  const smoothImgY = useSpring(imgY, { stiffness: 160, damping: 24 });
  const smoothTextX = useSpring(textX, { stiffness: 180, damping: 26 });
  const smoothTextY = useSpring(textY, { stiffness: 180, damping: 26 });

  const handleMouseMove = (e) => {
    if (!enableParallax) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    imgX.set(nx * -12);
    imgY.set(ny * -8);
    textX.set(nx * 6);
    textY.set(ny * 4);
  };

  const handleMouseLeave = () => {
    imgX.set(0);
    imgY.set(0);
    textX.set(0);
    textY.set(0);
  };

  if (!event) {
    return (
      <section className="relative w-full rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-hidden min-h-[240px] sm:min-h-[260px] flex flex-col justify-end p-5 sm:p-7">
        <div className="hidden md:block absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-violet-600/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/20 border border-violet-400/35 text-xs font-semibold text-violet-200 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            CampusPulse · KIIT University
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
            No Featured Events Right Now
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2 max-w-xl leading-relaxed">
            Check back soon or sync official KIIT University events from the Admin dashboard to populate your discovery feed.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-5">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-purple-500 text-[#08090D] font-bold text-xs sm:text-sm shadow-[var(--shadow-glow)] hover:opacity-95 active:scale-95 transition-transform"
            >
              <span>Browse All Events</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.1] text-xs sm:text-sm font-medium text-white transition-colors active:scale-95"
            >
              <span>Sync KIIT Events</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-hidden min-h-[260px] sm:min-h-[290px] flex flex-col justify-end p-5 sm:p-7"
    >
      {/* Background Event Photograph with subtle parallax */}
      <motion.div
        style={enableParallax ? { x: smoothImgX, y: smoothImgY, scale: 1.04 } : undefined}
        className="absolute inset-0 pointer-events-none"
      >
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090D] via-[#08090D]/80 to-[#08090D]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/40" />
        <div className="hidden md:block absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-violet-600/20 blur-3xl" />
      </motion.div>

      {/* Content */}
      <motion.div
        style={enableParallax ? { x: smoothTextX, y: smoothTextY } : undefined}
        className="relative z-10 max-w-2xl"
      >
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/20 border border-violet-400/35 text-xs font-semibold text-violet-200 md:backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5" />
            {event.category}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/[0.1] text-xs font-medium text-white/90 md:backdrop-blur-md">
            Featured Campus Event
          </span>
        </div>

        <Link to={`/events/${event.id}`} className="group block">
          <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-white leading-tight group-hover:text-violet-200 transition-colors">
            {event.title}
          </h1>
        </Link>

        <p className="text-xs sm:text-sm text-[#C8C8D4] mt-2 line-clamp-2 max-w-xl leading-relaxed">
          {event.shortDesc}
        </p>

        {/* Date & Location */}
        <div className="flex flex-wrap items-center gap-4 mt-3.5 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5 text-white/90">
            <Calendar className="w-3.5 h-3.5 text-violet-400" />
            {event.date} · {event.time}
          </span>
          <span className="inline-flex items-center gap-1.5 text-white/90">
            <MapPin className="w-3.5 h-3.5 text-purple-400" />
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
                ? 'bg-white/[0.1] text-violet-300 border border-violet-400/45 hover:bg-white/[0.15]'
                : 'bg-gradient-to-r from-[#8B5CF6] to-purple-500 text-[#08090D] font-bold shadow-[var(--shadow-glow)] hover:opacity-95'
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.1] text-xs sm:text-sm font-medium text-white md:backdrop-blur-md transition-colors active:scale-95"
          >
            <span>Explore Events</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
