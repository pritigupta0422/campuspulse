import React, { useState } from 'react';
import { Bell, CheckCheck, Sparkles, Loader2 } from 'lucide-react';

export default function NotificationPanel({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onRunReminders,
}) {
  const [remLoading, setRemLoading] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleReminders = async () => {
    if (!onRunReminders || remLoading) return;
    setRemLoading(true);
    try {
      await onRunReminders();
    } catch {
      // handled via toast/state
    } finally {
      setRemLoading(false);
    }
  };

  return (
    <div className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[var(--accent-primary)]" />
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            Notifications
          </h3>
          {unreadCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[var(--accent-primary)] text-[var(--text-on-accent)] text-xs font-semibold">
              {unreadCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onRunReminders && (
            <button
              type="button"
              onClick={handleReminders}
              disabled={remLoading}
              title="Generate Smart AI Reminders"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer disabled:opacity-50"
            >
              {remLoading ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Sparkles className="w-3 h-3" />
              )}
              <span>AI Remind</span>
            </button>
          )}
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <CheckCheck className="w-3 h-3" />
              <span>Mark read</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {notifications.slice(0, 4).map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => onMarkRead(n.id)}
            className={`w-full text-left rounded-[12px] p-2.5 border transition-colors cursor-pointer ${
              n.unread
                ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)]/40'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:bg-[var(--bg-card-hover)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {n.title}
              </p>
              {n.unread && (
                <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] shrink-0" />
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-2">
              {n.message}
            </p>
            <span className="text-xs text-[var(--text-secondary)]/80 mt-1 block">
              {n.time}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
