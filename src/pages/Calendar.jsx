import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Clock, CheckCircle2, Bookmark } from 'lucide-react';
import { useCampus } from '../context/useCampus';

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DEC_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

function getEventDayNumber(ev) {
  const isoMatch = (ev.startDate || '').match(/2026-12-(\d+)/);
  if (isoMatch) return Number(isoMatch[1]);
  const textMatch = (ev.date || '').match(/Dec\s+(\d+)/);
  return textMatch ? Number(textMatch[1]) : null;
}

export default function Calendar() {
  const { events, deadlines, categories } = useCampus();
  const [selectedDay, setSelectedDay] = useState(18);
  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week' | 'day'
  const [scopeFilter, setScopeFilter] = useState('all'); // 'all' | 'registered' | 'saved' | 'upcoming'
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [nowTs] = useState(() => Date.now());

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (ev.eventStatus === 'UNPUBLISHED' || ev.eventStatus === 'ARCHIVED') return false;
      if (scopeFilter === 'registered' && !ev.registered) return false;
      if (scopeFilter === 'saved' && !ev.saved) return false;
      if (scopeFilter === 'upcoming' && new Date(ev.isoDate).getTime() < nowTs - 86400000) {
        return false;
      }
      if (categoryFilter !== 'All' && ev.category !== categoryFilter) return false;
      return true;
    });
  }, [events, scopeFilter, categoryFilter, nowTs]);

  const itemsByDay = useMemo(() => {
    const map = {};
    filteredEvents.forEach((ev) => {
      const d = getEventDayNumber(ev);
      if (d) {
        if (!map[d]) map[d] = { events: [], deadlines: [] };
        map[d].events.push(ev);
      }
    });
    deadlines.forEach((dl) => {
      const match = dl.dueDate.match(/Dec\s+(\d+)/);
      if (match) {
        const d = Number(match[1]);
        if (!map[d]) map[d] = { events: [], deadlines: [] };
        map[d].deadlines.push(dl);
      }
    });
    return map;
  }, [filteredEvents, deadlines]);

  // Compute current 7-day window around selectedDay for Weekly view
  const weekDays = useMemo(() => {
    const start = Math.max(1, Math.min(25, selectedDay - 3));
    return Array.from({ length: 7 }, (_, i) => start + i);
  }, [selectedDay]);

  const selectedData = itemsByDay[selectedDay] || { events: [], deadlines: [] };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
            Personal Campus Calendar · Dec 2026
          </h1>
          <p className="text-xs text-[#92929D] mt-0.5">
            Switch between Monthly, Weekly, and Daily views or filter by Registered, Saved, and Category
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="inline-flex p-1 rounded-full bg-[#15161C] border border-white/[0.08] self-start">
          {[
            { id: 'month', label: 'Monthly' },
            { id: 'week', label: 'Weekly' },
            { id: 'day', label: 'Daily' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewMode(m.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === m.id
                  ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white'
                  : 'text-[#92929D] hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-[#15161C]/80 border border-white/[0.08] p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'All Events' },
            { id: 'registered', label: 'Registered' },
            { id: 'saved', label: 'Saved' },
            { id: 'upcoming', label: 'Upcoming' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScopeFilter(s.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                scopeFilter === s.id
                  ? 'bg-violet-500/25 border border-violet-400/50 text-violet-200'
                  : 'bg-white/[0.04] border border-white/[0.06] text-[#92929D] hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-1.5 rounded-full bg-[#08090D] border border-white/[0.1] text-xs text-white"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left/Main Calendar View */}
        {viewMode === 'month' && (
          <div className="lg:col-span-7 rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3.5 sm:p-5">
            <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-3">
              {DAYS_OF_WEEK.map((d) => (
                <div
                  key={d}
                  className="text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                >
                  <span className="sm:hidden">{d.slice(0, 1)}</span>
                  <span className="hidden sm:inline">{d}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              <div />
              {DEC_DAYS.map((day) => {
                const info = itemsByDay[day];
                const hasEvents = info?.events?.length > 0;
                const hasDeadlines = info?.deadlines?.length > 0;
                const isSelected = selectedDay === day;

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`relative h-12 sm:h-14 rounded-[12px] border flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-br from-violet-500/30 to-purple-500/25 border-violet-400 text-white shadow-[0_0_16px_rgba(139,92,246,0.25)]'
                        : 'bg-white/[0.02] border-white/[0.06] text-white/85 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-semibold tabular-nums">
                      {day}
                    </span>
                    <div className="flex items-center gap-1 mt-1">
                      {hasEvents && <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />}
                      {hasDeadlines && <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {viewMode === 'week' && (
          <div className="lg:col-span-7 rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5 space-y-3">
            <h2 className="font-display text-sm font-semibold text-white">
              Week of Dec {weekDays[0]} – Dec {weekDays[6]}, 2026
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {weekDays.map((day) => {
                const info = itemsByDay[day] || { events: [], deadlines: [] };
                const isSelected = selectedDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`text-left rounded-[14px] p-3.5 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-violet-500/15 border-violet-400/60'
                        : 'bg-white/[0.02] border-white/[0.07] hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-white">Dec {day}</span>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {info.events.length} events · {info.deadlines.length} deadlines
                      </span>
                    </div>
                    {info.events.slice(0, 2).map((ev) => (
                      <p key={ev.id} className="text-xs text-violet-200 truncate">
                        • {ev.title}
                      </p>
                    ))}
                    {info.deadlines.slice(0, 1).map((dl) => (
                      <p key={dl.id} className="text-xs text-rose-300 truncate">
                        • {dl.title}
                      </p>
                    ))}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Selected Day Agenda (or full width in Daily view) */}
        <div
          className={`${
            viewMode === 'day' ? 'lg:col-span-12' : 'lg:col-span-5'
          } rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5 flex flex-col gap-4`}
        >
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-violet-400" />
              <h2 className="font-display text-sm sm:text-base font-semibold text-white">
                December {selectedDay}, 2026
              </h2>
            </div>

            {viewMode === 'day' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDay((d) => Math.max(1, d - 1))}
                  className="px-2.5 py-1 rounded-full bg-white/[0.06] text-xs text-white cursor-pointer"
                >
                  Prev Day
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDay((d) => Math.min(31, d + 1))}
                  className="px-2.5 py-1 rounded-full bg-white/[0.06] text-xs text-white cursor-pointer"
                >
                  Next Day
                </button>
              </div>
            )}

            <span className="text-xs text-[var(--text-secondary)]">
              {selectedData.events.length + selectedData.deadlines.length} items
            </span>
          </div>

          {selectedData.events.length === 0 && selectedData.deadlines.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-white">Clear schedule</p>
              <p className="text-xs text-[#92929D] mt-1">
                No matching events or deadlines recorded for Dec {selectedDay}.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedData.events.map((ev) => (
                <Link
                  key={ev.id}
                  to={`/events/${ev.id}`}
                  className="block rounded-[14px] bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] p-3.5 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                      {ev.category}
                    </span>
                    <div className="flex items-center gap-2">
                      {ev.registered && (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
                          <CheckCircle2 className="w-3 h-3" />
                          Registered
                        </span>
                      )}
                      {ev.saved && (
                        <Bookmark className="w-3 h-3 text-violet-300 fill-current" />
                      )}
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-white mt-0.5">{ev.title}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-violet-400" />
                      {ev.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-purple-400" />
                      {ev.location}
                    </span>
                  </div>
                </Link>
              ))}

              {selectedData.deadlines.map((dl) => (
                <div
                  key={dl.id}
                  className="rounded-[14px] bg-rose-500/10 border border-rose-500/25 p-3.5"
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                    Deadline · {dl.urgency}
                  </span>
                  <p className="text-sm font-semibold text-white mt-0.5">{dl.title}</p>
                  <p className="text-xs text-[#B8B8C6] mt-1">
                    {dl.courseOrOrg} · {dl.timeLeft}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
