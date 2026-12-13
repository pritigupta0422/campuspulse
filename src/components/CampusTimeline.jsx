import React from 'react';
import { CalendarClock } from 'lucide-react';
import { ListCardSkeleton } from './Skeletons';
import EmptyState from './EmptyState';

const TYPE_STYLES = {
  deadline: 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]',
  event: 'bg-[var(--status-success-bg)] text-[var(--status-success-text)] border-[var(--status-success-border)]',
  assignment: 'bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]',
  exam: 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
};

export default function CampusTimeline({ items, isLoading = false }) {
  return (
    <section className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-4 sm:p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-[var(--accent-primary)]" />
          <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
            My Campus Timeline
          </h2>
        </div>
        <span className="text-xs text-[var(--text-secondary)]">Chronological</span>
      </div>

      {isLoading ? (
        <ListCardSkeleton rows={3} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="Your timeline is clear"
          description="Register for upcoming events to see your personalized campus schedule here."
          actionLabel="Explore Events"
          actionTo="/explore"
        />
      ) : (
        <div className="relative pl-4 space-y-3.5 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-gradient-to-b before:from-[var(--accent-primary)]/70 before:via-[var(--timeline-line-mid)] before:to-transparent">
          {items.map((item) => (
            <div
              key={item.id}
              className="relative rounded-[14px] bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] p-3 transition-colors"
            >
              {/* Timeline dot */}
              <span className="absolute -left-[15px] top-4 w-2.5 h-2.5 rounded-full bg-[var(--accent-primary)] ring-4 ring-[var(--bg-card)]" />

              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-medium text-[var(--accent-text)]">
                  {item.time}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${
                    TYPE_STYLES[item.type] || TYPE_STYLES.event
                  }`}
                >
                  {item.badge}
                </span>
              </div>

              <p className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                {item.title}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">{item.subtitle}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
