import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, ChevronRight } from 'lucide-react';
import { ListCardSkeleton } from './Skeletons';
import EmptyState from './EmptyState';

const PRIORITY_STYLES = {
  High: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Low: 'bg-purple-500/15 text-blue-300 border-purple-500/30',
};

export default function CampusNotices({ notices, isLoading = false }) {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <section className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-col">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-purple-400" />
          <h2 className="font-display text-sm sm:text-base font-semibold text-white">
            Campus Notice Board
          </h2>
        </div>
        <Link
          to="/notices"
          className="text-xs font-medium text-violet-300 hover:text-violet-200"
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
                className="rounded-[14px] bg-white/[0.025] hover:bg-white/[0.045] border border-white/[0.07] p-3.5 transition-colors"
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
                      <span className="text-xs text-white/30">·</span>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {notice.publishedDate}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-white leading-snug">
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
                  className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-violet-200 mt-2 cursor-pointer"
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
