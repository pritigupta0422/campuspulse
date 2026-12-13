import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useCampus } from '../context/useCampus';
import { CATEGORIES } from '../data/events';

export default function Profile() {
  const { profile, updateProfile, visibleEvents: events } = useCampus();
  const [form, setForm] = useState(profile);

  const registeredCount = events.filter((e) => e.registered).length;
  const savedCount = events.filter((e) => e.saved).length;

  const toggleInterest = (cat) => {
    setForm((prev) => {
      const exists = prev.interests.includes(cat);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((c) => c !== cat)
          : [...prev.interests, cat],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile(form);
  };

  return (
    <div className="max-w-3xl flex flex-col gap-6">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
          Student Profile & Settings
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Personalize your campus discovery feed and alert preferences
        </p>
      </div>

      {/* Header Card */}
      <div className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={form.avatar}
            alt={form.name}
            className="w-16 h-16 rounded-full object-cover border-2 border-[var(--accent-primary)]"
          />
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {form.name}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {form.department} · {form.year}
            </p>
            <p className="text-xs text-[var(--text-primary)] mt-0.5">
              ID: {form.studentId}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-center px-4 py-2 rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <p className="font-display text-lg font-bold text-[var(--text-primary)]">
              {registeredCount}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Registered</p>
          </div>
          <div className="text-center px-4 py-2 rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <p className="font-display text-lg font-bold text-[var(--text-primary)]">
              {savedCount}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Saved</p>
          </div>
        </div>
      </div>

      {/* Preferences Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Full Name</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[var(--text-secondary)]">University Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </label>
        </div>

        <div>
          <span className="text-xs font-medium text-[var(--text-secondary)] block mb-2">
            Campus Interests
          </span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const active = form.interests.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleInterest(c.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
                  }`}
                >
                  {c.title}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-xs sm:text-sm text-[var(--text-primary)]">
              Email digest for new campus events
            </span>
            <input
              type="checkbox"
              checked={form.emailNotifications}
              onChange={(e) =>
                setForm({ ...form, emailNotifications: e.target.checked })
              }
              className="w-4 h-4 accent-[var(--accent-primary)]"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-xs sm:text-sm text-[var(--text-primary)]">
              Urgent deadline reminders (24h before closing)
            </span>
            <input
              type="checkbox"
              checked={form.pushDeadlines}
              onChange={(e) =>
                setForm({ ...form, pushDeadlines: e.target.checked })
              }
              className="w-4 h-4 accent-[var(--accent-primary)]"
            />
          </label>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-xs sm:text-sm font-semibold text-[var(--text-on-accent)] shadow-[var(--shadow-glow)] cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save Preferences</span>
        </button>
      </form>
    </div>
  );
}
