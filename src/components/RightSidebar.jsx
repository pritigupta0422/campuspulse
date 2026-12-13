import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, CheckCircle2, Ticket, Bookmark, Clock, Bell } from 'lucide-react';
import DeadlineTracker from './DeadlineTracker';
import NotificationPanel from './NotificationPanel';

function useCountdown(targetIso) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, mins, secs });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return timeLeft;
}

export default function RightSidebar({
  nextEvent,
  events,
  deadlines,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onRunReminders,
}) {
  const countdown = useCountdown(nextEvent?.isoDate || '2026-12-18T09:00:00+05:30');

  const registeredCount = events.filter((e) => e.registered).length;
  const savedCount = events.filter((e) => e.saved).length;
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <aside className="flex flex-col gap-4">
      {/* A. NEXT EVENT */}
      {nextEvent && (
        <div className="relative rounded-[20px] bg-[#15161C] border border-white/[0.08] p-4 overflow-hidden">
          <div className="hidden md:block absolute -top-16 -right-16 w-40 h-40 rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />

          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Next Event
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                nextEvent.registered
                  ? 'bg-violet-500/15 text-violet-300 border border-violet-500/30'
                  : 'bg-violet-500/15 text-violet-300 border border-violet-500/30'
              }`}
            >
              {nextEvent.registered ? (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  Registered
                </>
              ) : (
                'Upcoming'
              )}
            </span>
          </div>

          <Link to={`/events/${nextEvent.id}`} className="block group">
            <div className="aspect-[16/10] w-full rounded-[14px] overflow-hidden border border-white/[0.08] bg-[#1D1E26]">
              <img
                src={nextEvent.image}
                alt={nextEvent.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            <h3 className="font-display text-sm font-bold text-white mt-3 group-hover:text-violet-200 transition-colors line-clamp-1">
              {nextEvent.title}
            </h3>
          </Link>

          <div className="flex flex-col gap-1 mt-1.5 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Calendar className="w-3.5 h-3.5 text-violet-400 shrink-0" />
              {nextEvent.date}
            </span>
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              {nextEvent.location}
            </span>
          </div>

          {/* Live Countdown Timer */}
          <div className="grid grid-cols-4 gap-1.5 mt-3.5">
            {[
              { label: 'Days', val: countdown.days },
              { label: 'Hrs', val: countdown.hours },
              { label: 'Min', val: countdown.mins },
              { label: 'Sec', val: countdown.secs },
            ].map((unit) => (
              <div
                key={unit.label}
                className="rounded-[10px] bg-[#08090D]/70 border border-white/[0.07] py-1.5 text-center"
              >
                <p className="font-display text-sm font-bold text-white tabular-nums">
                  {String(unit.val).padStart(2, '0')}
                </p>
                <p className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  {unit.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* B. MY ACTIVITY */}
      <div className="rounded-[18px] bg-[#15161C] border border-white/[0.08] p-4">
        <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-white mb-3">
          My Activity
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            to="/my-events"
            className="rounded-[12px] bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] p-2.5 transition-colors"
          >
            <Ticket className="w-4 h-4 text-violet-400 mb-1" />
            <p className="font-display text-lg font-bold text-white tabular-nums">
              {registeredCount}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Registered</p>
          </Link>

          <Link
            to="/saved"
            className="rounded-[12px] bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] p-2.5 transition-colors"
          >
            <Bookmark className="w-4 h-4 text-purple-400 mb-1" />
            <p className="font-display text-lg font-bold text-white tabular-nums">
              {savedCount}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Saved Events</p>
          </Link>

          <Link
            to="/deadlines"
            className="rounded-[12px] bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] p-2.5 transition-colors"
          >
            <Clock className="w-4 h-4 text-rose-400 mb-1" />
            <p className="font-display text-lg font-bold text-white tabular-nums">
              {deadlines.length}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Deadlines</p>
          </Link>

          <div className="rounded-[12px] bg-white/[0.03] border border-white/[0.06] p-2.5">
            <Bell className="w-4 h-4 text-amber-400 mb-1" />
            <p className="font-display text-lg font-bold text-white tabular-nums">
              {unreadCount}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Unread Alerts</p>
          </div>
        </div>
      </div>

      {/* C. DEADLINE TRACKER */}
      <DeadlineTracker deadlines={deadlines} />

      {/* D. NOTIFICATIONS */}
      <NotificationPanel
        notifications={notifications}
        onMarkRead={onMarkRead}
        onMarkAllRead={onMarkAllRead}
        onRunReminders={onRunReminders}
      />
    </aside>
  );
}
