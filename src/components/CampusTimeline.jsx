import React from 'react';
import { CalendarClock } from 'lucide-react';

const TYPE_STYLES = {
  deadline: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  event: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  assignment: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  exam: 'bg-teal-500/15 text-blue-300 border-teal-500/30',
};

export default function CampusTimeline({ items }) {
  return (
    <section className="rounded-[18px] bg-[#15161C] border border-white/[0.08] p-4 sm:p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-emerald-400" />
          <h2 className="font-display text-sm sm:text-base font-semibold text-white">
            My Campus Timeline
          </h2>
        </div>
        <span className="text-[11px] text-[#92929D]">Chronological</span>
      </div>

      <div className="relative pl-4 space-y-3.5 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-gradient-to-b before:from-emerald-500/60 before:via-teal-500/40 before:to-transparent">
        {items.map((item) => (
          <div
            key={item.id}
            className="relative rounded-[14px] bg-white/[0.025] hover:bg-white/[0.05] border border-white/[0.07] p-3 transition-colors"
          >
            {/* Timeline dot */}
            <span className="absolute -left-[15px] top-4 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-4 ring-[#15161C]" />

            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] font-medium text-emerald-300">
                {item.time}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  TYPE_STYLES[item.type] || TYPE_STYLES.event
                }`}
              >
                {item.badge}
              </span>
            </div>

            <p className="text-[13px] font-semibold text-white leading-snug">
              {item.title}
            </p>
            <p className="text-[11px] text-[#92929D] mt-0.5">{item.subtitle}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
