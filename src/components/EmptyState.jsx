import React from 'react';
import { Link } from 'react-router-dom';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="rounded-[16px] bg-white/[0.025] border border-dashed border-white/[0.12] p-6 sm:p-8 text-center flex flex-col items-center justify-center gap-2.5">
      {Icon && (
        <span className="w-10 h-10 rounded-full bg-violet-500/15 border border-violet-400/25 flex items-center justify-center text-violet-300">
          <Icon className="w-5 h-5" />
        </span>
      )}
      <p className="font-display text-sm font-semibold text-white">{title}</p>
      {description && (
        <p className="text-xs text-[var(--text-secondary)] max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/35 text-xs font-semibold text-violet-200 transition-colors active:scale-95"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/35 text-xs font-semibold text-violet-200 transition-colors cursor-pointer active:scale-95"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
