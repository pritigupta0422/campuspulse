import React from 'react';

export function HeroSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="w-full rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] min-h-[260px] sm:min-h-[290px] p-5 sm:p-7 flex flex-col justify-end gap-3"
    >
      <div className="flex items-center gap-2">
        <div className="h-6 w-24 rounded-full cp-skeleton" />
        <div className="h-6 w-36 rounded-full cp-skeleton" />
      </div>
      <div className="h-8 w-3/4 max-w-md rounded-lg cp-skeleton" />
      <div className="h-4 w-full max-w-lg rounded-md cp-skeleton" />
      <div className="flex items-center gap-4 mt-1">
        <div className="h-4 w-32 rounded-md cp-skeleton" />
        <div className="h-4 w-28 rounded-md cp-skeleton" />
      </div>
      <div className="flex items-center gap-3 mt-2">
        <div className="h-10 w-32 rounded-full cp-skeleton" />
        <div className="h-10 w-36 rounded-full cp-skeleton" />
      </div>
    </div>
  );
}

export function EventCardSkeleton({ compact = false }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-hidden flex flex-col ${
        compact ? 'w-[255px] sm:w-[275px] shrink-0' : 'w-full'
      }`}
    >
      <div className="h-[140px] w-full cp-skeleton" />
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="h-5 w-16 rounded-full cp-skeleton" />
          <div className="h-4 w-24 rounded-md cp-skeleton" />
        </div>
        <div className="h-5 w-4/5 rounded-md cp-skeleton" />
        <div className="h-4 w-1/2 rounded-md cp-skeleton" />
        <div className="space-y-1.5 mt-1">
          <div className="h-4 w-2/3 rounded-md cp-skeleton" />
          <div className="h-4 w-3/4 rounded-md cp-skeleton" />
        </div>
        <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.06]">
          <div className="h-4 w-20 rounded-md cp-skeleton" />
          <div className="h-7 w-24 rounded-full cp-skeleton" />
        </div>
      </div>
    </div>
  );
}

export function ListCardSkeleton({ rows = 3 }) {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2.5">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 space-y-2"
        >
          <div className="flex items-center gap-2">
            <div className="h-5 w-16 rounded-full cp-skeleton" />
            <div className="h-4 w-28 rounded-md cp-skeleton" />
          </div>
          <div className="h-4 w-3/4 rounded-md cp-skeleton" />
          <div className="h-4 w-full rounded-md cp-skeleton" />
        </div>
      ))}
    </div>
  );
}
