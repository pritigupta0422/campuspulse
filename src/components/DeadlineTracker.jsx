import React from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import EmptyState from './EmptyState';

const URGENCY_BADGE = {
  Critical: 'bg-rose-500/20 text-rose-300 border-rose-500/35',
  High: 'bg-amber-500/20 text-amber-300 border-amber-500/35',
  Medium: 'bg-purple-500/20 text-blue-300 border-purple-500/35',
};

export default function DeadlineTracker({ deadlines }) {
  return (
    <div className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-rose-400" />
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-white">
            Deadline Tracker
          </h3>
        </div>
        <Link
          to="/deadlines"
          className="text-xs text-violet-300 hover:text-violet-200"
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
              className="rounded-[12px] bg-white/[0.03] border border-white/[0.06] p-2.5"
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
              <p className="text-xs font-semibold text-white leading-snug">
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
