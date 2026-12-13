import React, { useState } from 'react';
import { Megaphone, Clock } from 'lucide-react';
import { useCampus } from '../context/useCampus';

const PRIORITY_STYLES = {
  High: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Low: 'bg-purple-500/15 text-blue-300 border-purple-500/30',
};

const URGENCY_BADGE = {
  Critical: 'bg-rose-500/20 text-rose-300 border-rose-500/35',
  High: 'bg-amber-500/20 text-amber-300 border-amber-500/35',
  Medium: 'bg-purple-500/20 text-blue-300 border-purple-500/35',
};

export default function Notices({ focusDeadlines = false }) {
  const { notices, deadlines } = useCampus();
  const [priorityFilter, setPriorityFilter] = useState('All');

  const filteredNotices = notices.filter(
    (n) => priorityFilter === 'All' || n.priority === priorityFilter
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
          {focusDeadlines ? 'Deadlines & Academic Notices' : 'Campus Notice Board'}
        </h1>
        <p className="text-xs text-[#92929D] mt-0.5">
          Official announcements, exam schedules, and upcoming submission deadlines
        </p>
      </div>

      {/* Deadlines Section */}
      <section className="rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-rose-400" />
          <h2 className="font-display text-sm sm:text-base font-semibold text-white">
            Upcoming Deadlines
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {deadlines.map((dl) => (
            <div
              key={dl.id}
              className="rounded-[14px] bg-white/[0.03] border border-white/[0.07] p-3.5 flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[var(--text-secondary)]">{dl.type}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${
                    URGENCY_BADGE[dl.urgency] || URGENCY_BADGE.Medium
                  }`}
                >
                  {dl.urgency}
                </span>
              </div>
              <div>
                <p className="text-[13px] font-semibold text-white leading-snug">
                  {dl.title}
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  {dl.courseOrOrg}
                </p>
              </div>
              <p className="text-xs font-medium text-violet-300 pt-1 border-t border-white/[0.06]">
                {dl.dueDate} · {dl.timeLeft}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Notices Section */}
      <section className="rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-purple-400" />
            <h2 className="font-display text-sm sm:text-base font-semibold text-white">
              Official Announcements
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {['All', 'High', 'Medium', 'Low'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  priorityFilter === p
                    ? 'bg-violet-500 text-white'
                    : 'bg-white/[0.05] text-[#92929D] hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredNotices.map((notice) => (
            <div
              key={notice.id}
              className="rounded-[16px] bg-white/[0.025] border border-white/[0.07] p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${
                    PRIORITY_STYLES[notice.priority] || PRIORITY_STYLES.Low
                  }`}
                >
                  {notice.priority} Priority
                </span>
                <span className="text-xs text-[var(--text-secondary)]">
                  {notice.department}
                </span>
                <span className="text-xs text-white/30">·</span>
                <span className="text-xs text-[var(--text-secondary)]">
                  {notice.publishedDate}
                </span>
              </div>

              <h3 className="font-display text-sm font-semibold text-white">
                {notice.title}
              </h3>
              <p className="text-xs text-[#B5B5C3] mt-1.5 leading-relaxed">
                {notice.fullText}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
