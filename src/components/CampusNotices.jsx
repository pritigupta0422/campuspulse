import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, ChevronRight } from 'lucide-react';
import { ListCardSkeleton } from './Skeletons';
import EmptyState from './EmptyState';

const PRIORITY_STYLES = {
  High: 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]',
  Medium: 'bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]',
  Low: 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
};

export default function CampusNotices({ notices, isLoading = false }) {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <section className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-4 sm:p-5 flex flex-col">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-[var(--accent-primary)]" />
          <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
            Campus Notice Board
          </h2>
        </div>
        <Link
          to="/notices"
          className="text-xs font-medium text-[var(--accent-text)] hover:underline"
        >
          All notices
        </Link>
      </div>

      {isLoading ? (
        <ListCardSkeleton rows={3} />
      ) : notices.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No campus notices yet"
          description="Official circulars and announcements from KIIT departments will appear here."
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {notices.slice(0, 4).map((notice) => {
            const isOpen = expandedId === notice.id;
            return (
              <div
                key={notice.id}
                className="rounded-[14px] bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] p-3.5 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${
                          PRIORITY_STYLES[notice.priority] || PRIORITY_STYLES.Low
                        }`}
                      >
                        {notice.priority}
                      </span>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {notice.department}
                      </span>
                      <span className="text-xs text-[var(--text-secondary)]">·</span>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {notice.publishedDate}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                      {notice.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                      {isOpen ? notice.fullText : notice.summary}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : notice.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline mt-2 cursor-pointer"
                >
                  <span>{isOpen ? 'Show less' : 'Read More'}</span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${
                      isOpen ? 'rotate-90' : ''
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
