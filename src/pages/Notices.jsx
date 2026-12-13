import React, { useState } from 'react';
import { Megaphone, Clock } from 'lucide-react';
import { useCampus } from '../context/useCampus';

const PRIORITY_STYLES = {
  High: 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]',
  Medium: 'bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]',
  Low: 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]',
};

const URGENCY_BADGE = {
  Critical: 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]',
  High: 'bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]',
  Medium: 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]',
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
        <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
          {focusDeadlines ? 'Deadlines & Academic Notices' : 'Campus Notice Board'}
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Official announcements, exam schedules, and upcoming submission deadlines
        </p>
      </div>

      {/* Deadlines Section */}
      <section className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-[var(--status-danger-text)]" />
          <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
            Upcoming Deadlines
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {deadlines.map((dl) => (
            <div
              key={dl.id}
              className="rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 flex flex-col justify-between gap-2"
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
                <p className="text-[13px] font-semibold text-[var(--text-primary)] leading-snug">
                  {dl.title}
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  {dl.courseOrOrg}
                </p>
              </div>
              <p className="text-xs font-medium text-[var(--text-primary)] pt-1 border-t border-[var(--border-subtle)]">
                {dl.dueDate} · {dl.timeLeft}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Notices Section */}
      <section className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[var(--text-primary)]" />
            <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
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
                    ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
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
              className="rounded-[16px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4"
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
                <span className="text-xs text-[var(--text-secondary)]">·</span>
                <span className="text-xs text-[var(--text-secondary)]">
                  {notice.publishedDate}
                </span>
              </div>

              <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                {notice.title}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                {notice.fullText}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
