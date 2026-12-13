import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Clock } from 'lucide-react';
import { useCampus } from '../context/useCampus';

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// Dec 2026 starts on Tuesday (offset 1 from Monday)
const DEC_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export default function Calendar() {
  const { events, deadlines } = useCampus();
  const [selectedDay, setSelectedDay] = useState(18);

  const itemsByDay = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      const match = ev.date.match(/Dec\s+(\d+)/);
      if (match) {
        const d = Number(match[1]);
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
  }, [events, deadlines]);

  const selectedData = itemsByDay[selectedDay] || { events: [], deadlines: [] };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
          Campus Calendar · December 2026
        </h1>
        <p className="text-xs text-[#92929D] mt-0.5">
          Select any highlighted date to inspect scheduled events and academic deadlines
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Calendar Grid */}
        <div className="lg:col-span-7 rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5">
          <div className="grid grid-cols-7 gap-2 mb-3">
            {DAYS_OF_WEEK.map((d) => (
              <div
                key={d}
                className="text-center text-[11px] font-semibold uppercase tracking-wider text-[#92929D]"
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {/* Dec 1, 2026 is Tuesday -> 1 leading spacer */}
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
                      ? 'bg-gradient-to-br from-emerald-500/30 to-teal-500/25 border-emerald-400 text-white shadow-[0_0_16px_rgba(23,208,89,0.25)]'
                      : 'bg-white/[0.02] border-white/[0.06] text-white/85 hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-semibold tabular-nums">
                    {day}
                  </span>
                  <div className="flex items-center gap-1 mt-1">
                    {hasEvents && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    )}
                    {hasDeadlines && (
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Agenda */}
        <div className="lg:col-span-5 rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-emerald-400" />
              <h2 className="font-display text-sm sm:text-base font-semibold text-white">
                December {selectedDay}, 2026
              </h2>
            </div>
            <span className="text-[11px] text-[#92929D]">
              {selectedData.events.length + selectedData.deadlines.length} items
            </span>
          </div>

          {selectedData.events.length === 0 &&
          selectedData.deadlines.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-white">Clear schedule</p>
              <p className="text-xs text-[#92929D] mt-1">
                No campus events or deadlines recorded for Dec {selectedDay}.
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
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                    {ev.category}
                  </span>
                  <p className="text-sm font-semibold text-white mt-0.5">
                    {ev.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-[#92929D]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-emerald-400" />
                      {ev.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-teal-400" />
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
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-300">
                    Deadline · {dl.urgency}
                  </span>
                  <p className="text-sm font-semibold text-white mt-0.5">
                    {dl.title}
                  </p>
                  <p className="text-[11px] text-[#B8B8C6] mt-1">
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
