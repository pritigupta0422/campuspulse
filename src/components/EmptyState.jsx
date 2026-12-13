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
    <div className="rounded-[16px] bg-[var(--bg-elevated)] border border-dashed border-[var(--border-subtle)] p-6 sm:p-8 text-center flex flex-col items-center justify-center gap-2.5">
      {Icon && (
        <span className="w-10 h-10 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)]">
          <Icon className="w-5 h-5" />
        </span>
      )}
      <p className="font-display text-sm font-semibold text-[var(--text-primary)]">{title}</p>
      {description && (
        <p className="text-xs text-[var(--text-secondary)] max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-xs font-semibold text-[var(--text-on-accent)] transition-colors active:scale-95"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-xs font-semibold text-[var(--text-on-accent)] transition-colors cursor-pointer active:scale-95"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
