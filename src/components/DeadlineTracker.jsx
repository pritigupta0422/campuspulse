import React from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import EmptyState from './EmptyState';

const URGENCY_BADGE = {
  Critical: 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]',
  High: 'bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]',
  Medium: 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
};

export default function DeadlineTracker({ deadlines }) {
  return (
    <div className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[var(--status-danger-text)]" />
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            Deadline Tracker
          </h3>
        </div>
        <Link
          to="/deadlines"
          className="text-xs font-medium text-[var(--accent-text)] hover:underline"
        >
          See all
        </Link>
      </div>

      {deadlines.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No upcoming deadlines"
          description="You're all caught up on registration deadlines."
        />
      ) : (
        <div className="space-y-2.5">
          {deadlines.slice(0, 3).map((dl) => (
            <div
              key={dl.id}
              className="rounded-[12px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-2.5"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-medium text-[var(--text-secondary)] truncate">
                  {dl.dueDate} · {dl.timeLeft}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold border shrink-0 ${
                    URGENCY_BADGE[dl.urgency] || URGENCY_BADGE.Medium
                  }`}
                >
                  {dl.urgency}
                </span>
              </div>
              <p className="text-xs font-semibold text-[var(--text-primary)] leading-snug">
                {dl.title}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">{dl.courseOrOrg}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
