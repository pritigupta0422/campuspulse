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
  const { visibleEvents: events, deadlines, categories } = useCampus();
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
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            Personal Campus Calendar · Dec 2026
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Switch between Monthly, Weekly, and Daily views or filter by Registered, Saved, and Category
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="inline-flex p-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] self-start">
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
                  ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3.5">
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
                  ? 'bg-[var(--bg-elevated)] border border-[var(--accent-primary)] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-1.5 rounded-full bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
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
                        ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] border-[var(--accent-primary)] shadow-[var(--shadow-glow)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-semibold tabular-nums">
                      {day}
                    </span>
                    <div className="flex items-center gap-1 mt-1">
                      {hasEvents && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-[var(--text-on-accent)]' : 'bg-[var(--accent-primary)]'
                          }`}
                        />
                      )}
                      {hasDeadlines && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-[var(--text-on-accent)] opacity-75' : 'bg-rose-500'
                          }`}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {viewMode === 'week' && (
          <div className="lg:col-span-7 rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-3">
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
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
                        ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:bg-[var(--bg-card-hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-[var(--text-primary)]">Dec {day}</span>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {info.events.length} events · {info.deadlines.length} deadlines
                      </span>
                    </div>
                    {info.events.slice(0, 2).map((ev) => (
                      <p key={ev.id} className="text-xs text-[var(--text-primary)] truncate">
                        • {ev.title}
                      </p>
                    ))}
                    {info.deadlines.slice(0, 1).map((dl) => (
                      <p key={dl.id} className="text-xs text-[var(--status-danger-text)] truncate">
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
          } rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 flex flex-col gap-4`}
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[var(--text-primary)]" />
              <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                December {selectedDay}, 2026
              </h2>
            </div>

            {viewMode === 'day' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDay((d) => Math.max(1, d - 1))}
                  className="px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)] cursor-pointer"
                >
                  Prev Day
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDay((d) => Math.min(31, d + 1))}
                  className="px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)] cursor-pointer"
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
              <p className="text-sm font-medium text-[var(--text-primary)]">Clear schedule</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                No matching events or deadlines recorded for Dec {selectedDay}.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedData.events.map((ev) => (
                <Link
                  key={ev.id}
                  to={`/events/${ev.id}`}
                  className="block rounded-[14px] bg-[var(--bg-elevated)] hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                      {ev.category}
                    </span>
                    <div className="flex items-center gap-2">
                      {ev.registered && (
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--status-success-text)]">
                          <CheckCircle2 className="w-3 h-3" />
                          Registered
                        </span>
                      )}
                      {ev.saved && (
                        <Bookmark className="w-3 h-3 text-[var(--text-primary)] fill-current" />
                      )}
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">{ev.title}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[var(--text-primary)]" />
                      {ev.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[var(--text-primary)]" />
                      {ev.location}
                    </span>
                  </div>
                </Link>
              ))}

              {selectedData.deadlines.map((dl) => (
                <div
                  key={dl.id}
                  className="rounded-[14px] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] p-3.5"
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--status-danger-text)]">
                    Deadline · {dl.urgency}
                  </span>
                  <p className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">{dl.title}</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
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
