import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useCampus } from '../context/useCampus';
import { CATEGORIES } from '../data/events';

export default function Profile() {
  const { profile, updateProfile, events } = useCampus();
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
        <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
          Student Profile & Settings
        </h1>
        <p className="text-xs text-[#92929D] mt-0.5">
          Personalize your campus discovery feed and alert preferences
        </p>
      </div>

      {/* Header Card */}
      <div className="rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={form.avatar}
            alt={form.name}
            className="w-16 h-16 rounded-full object-cover border-2 border-violet-400/50"
          />
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              {form.name}
            </h2>
            <p className="text-xs text-[#92929D]">
              {form.department} · {form.year}
            </p>
            <p className="text-xs text-violet-300 mt-0.5">
              ID: {form.studentId}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-center px-4 py-2 rounded-[14px] bg-white/[0.03] border border-white/[0.06]">
            <p className="font-display text-lg font-bold text-white">
              {registeredCount}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Registered</p>
          </div>
          <div className="text-center px-4 py-2 rounded-[14px] bg-white/[0.03] border border-white/[0.06]">
            <p className="font-display text-lg font-bold text-white">
              {savedCount}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Saved</p>
          </div>
        </div>
      </div>

      {/* Preferences Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-medium text-[#92929D]">Full Name</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-[12px] bg-[#08090D] border border-white/[0.08] text-xs sm:text-sm text-white focus:outline-none focus:border-violet-400/60"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[#92929D]">University Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-[12px] bg-[#08090D] border border-white/[0.08] text-xs sm:text-sm text-white focus:outline-none focus:border-violet-400/60"
            />
          </label>
        </div>

        <div>
          <span className="text-xs font-medium text-[#92929D] block mb-2">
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
                      ? 'bg-violet-500/25 border-violet-400/50 text-violet-200'
                      : 'bg-white/[0.03] border-white/[0.08] text-[#92929D] hover:text-white'
                  }`}
                >
                  {c.title}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-white/[0.07]">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-xs sm:text-sm text-white">
              Email digest for new campus events
            </span>
            <input
              type="checkbox"
              checked={form.emailNotifications}
              onChange={(e) =>
                setForm({ ...form, emailNotifications: e.target.checked })
              }
              className="w-4 h-4 accent-violet-500"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-xs sm:text-sm text-white">
              Urgent deadline reminders (24h before closing)
            </span>
            <input
              type="checkbox"
              checked={form.pushDeadlines}
              onChange={(e) =>
                setForm({ ...form, pushDeadlines: e.target.checked })
              }
              className="w-4 h-4 accent-violet-500"
            />
          </label>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 text-xs sm:text-sm font-semibold text-white shadow-[0_6px_20px_rgba(139,92,246,0.3)] cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save Preferences</span>
        </button>
      </form>
    </div>
  );
}
