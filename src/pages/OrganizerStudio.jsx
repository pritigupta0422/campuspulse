import React, { useState } from 'react';
import { apiUrl } from '../utils/api';
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Edit3,
  Loader2,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { useCampus } from '../context/useCampus';
import { CATEGORIES } from '../data/events';

export default function OrganizerStudio() {
  const {
    isAdmin,
    adminToken,
    loginAdmin,
    events,
    publishOrganizerEvent,
    updateOrganizerEvent,
  } = useCampus();

  const isOrganizer = isAdmin;
  const [passcode, setPasscode] = useState('');

  // Generator state
  const [form, setForm] = useState({
    title: '',
    category: 'Technology',
    date: 'Dec 29, 2026',
    time: '04:00 PM – 07:00 PM',
    location: 'Campus 15 Seminar Hall, KIIT',
    audience: 'B.Tech 1st–3rd Year Students',
    organizer: 'Konnexions KIIT',
    totalSeats: 200,
  });
  const [draft, setDraft] = useState(null);
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState(null);
  const [publishing, setPublishing] = useState(false);

  // Change detection state
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || '');
  const selectedEvent = events.find((e) => e.id === selectedEventId) || events[0];
  const [editDate, setEditDate] = useState(selectedEvent?.date || '');
  const [editTime, setEditTime] = useState(selectedEvent?.time || '');
  const [editLocation, setEditLocation] = useState(selectedEvent?.location || '');
  const [updating, setUpdating] = useState(false);

  const handleSelectEvent = (id) => {
    setSelectedEventId(id);
    const ev = events.find((e) => e.id === id);
    if (ev) {
      setEditDate(ev.date);
      setEditTime(ev.time);
      setEditLocation(ev.location);
    }
  };

  const handleGenerateDraft = async (e) => {
    e.preventDefault();
    setGenError(null);
    setGenLoading(true);
    try {
      const res = await fetch(apiUrl('/api/ai/organizer/generate'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setDraft(data.draft);
    } catch (err) {
      setGenError(err.message);
    } finally {
      setGenLoading(false);
    }
  };

  const handleApprovePublish = async () => {
    if (!draft) return;
    setPublishing(true);
    try {
      await publishOrganizerEvent({
        ...form,
        shortDesc: draft.shortDesc,
        description: draft.description,
      });
      setDraft(null);
      setForm((prev) => ({ ...prev, title: '' }));
    } catch (err) {
      setGenError(err.message);
    } finally {
      setPublishing(false);
    }
  };

  const handleUpdateEvent = async (e) => {
    e.preventDefault();
    if (!selectedEvent) return;
    setUpdating(true);
    try {
      await updateOrganizerEvent(selectedEvent.id, {
        date: editDate,
        time: editTime,
        location: editLocation,
      });
    } catch (err) {
      setGenError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="max-w-5xl flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            Organizer AI Studio
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Draft event copy with Gemini (approval required) and push schedule change alerts
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border ${
            isOrganizer
              ? 'bg-[var(--bg-elevated)] border-[var(--border-hover)] text-[var(--text-primary)]'
              : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{isOrganizer ? 'Organizer Authenticated' : 'Sign In Required'}</span>
        </span>
      </div>

      {!isOrganizer && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setGenError(null);
            try {
              await loginAdmin(passcode);
              setPasscode('');
            } catch (err) {
              setGenError(err.message);
            }
          }}
          className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-hover)] p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <span className="inline-flex items-center gap-2 text-[var(--text-primary)]">
            <Lock className="w-4 h-4 text-[var(--text-primary)]" />
            Organizer authentication is required to generate drafts or modify official campus events.
          </span>
          <div className="flex items-center gap-2">
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Admin / Organizer passcode"
              className="px-3.5 py-1.5 rounded-full bg-[var(--bg-input)] border border-white/[0.12] text-[var(--text-primary)]"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-full bg-[var(--accent-primary)] text-[var(--text-on-accent)] font-semibold shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </form>
      )}

      {genError && (
        <div className="rounded-[16px] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] p-3.5 flex items-start gap-2.5 text-xs text-[var(--status-danger-text)]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--status-danger-text)]" />
          <span>{genError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 7. AI Event Description Generator */}
        <section className="lg:col-span-7 rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--text-primary)]" />
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              AI Event Description Generator
            </h2>
          </div>

          <form onSubmit={handleGenerateDraft} className="space-y-3 text-xs">
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Event Title (e.g., Cloud Native KIIT Workshop)"
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={form.organizer}
                onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                placeholder="Organizer / Society"
                className="px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                placeholder="Date (e.g., Dec 29, 2026)"
                className="px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <input
                type="text"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                placeholder="Time"
                className="px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Venue"
                className="px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
                placeholder="Target Audience"
                className="px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
            </div>

            <button
              type="submit"
              disabled={!isOrganizer || genLoading || !form.title.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold disabled:opacity-45 cursor-pointer"
            >
              {genLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>Generate Draft with Gemini</span>
            </button>
          </form>

          {/* Draft Review & Organizer Approval */}
          {draft && (
            <div className="rounded-[16px] bg-[var(--bg-input)] border border-[var(--border-hover)] p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--text-primary)]">
                  AI Draft Ready — Review & Approve
                </span>
                <button
                  type="button"
                  onClick={handleApprovePublish}
                  disabled={publishing}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{publishing ? 'Publishing...' : 'Approve & Publish'}</span>
                </button>
              </div>

              <div>
                <p className="text-[var(--text-secondary)] font-medium">Description</p>
                <p className="text-[var(--text-primary)] mt-0.5 leading-relaxed">{draft.description}</p>
              </div>
              <div>
                <p className="text-[var(--text-secondary)] font-medium">Campus Announcement</p>
                <p className="text-[var(--text-primary)] mt-0.5">{draft.announcement}</p>
              </div>
              <div>
                <p className="text-[var(--text-secondary)] font-medium">Highlights</p>
                <ul className="list-disc list-inside text-[var(--text-primary)] mt-0.5 space-y-0.5">
                  {draft.highlights?.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[var(--text-secondary)] font-medium">Social Media Caption</p>
                <p className="text-[var(--text-primary)] mt-0.5">{draft.socialCaption}</p>
              </div>
            </div>
          )}
        </section>

        {/* 6. Event Change Detection */}
        <section className="lg:col-span-5 rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-[var(--text-primary)]" />
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Event Change Detection
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Updating date, time, or venue automatically detects changes and notifies registered students via Gemini.
          </p>

          <form onSubmit={handleUpdateEvent} className="space-y-3 text-xs">
            <select
              value={selectedEventId}
              onChange={(e) => handleSelectEvent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.registered ? 'Registered' : `${ev.registrations} going`})
                </option>
              ))}
            </select>

            <input
              type="text"
              value={editDate}
              onChange={(e) => setEditDate(e.target.value)}
              placeholder="Date"
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
            <input
              type="text"
              value={editTime}
              onChange={(e) => setEditTime(e.target.value)}
              placeholder="Time"
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
            <input
              type="text"
              value={editLocation}
              onChange={(e) => setEditLocation(e.target.value)}
              placeholder="Venue"
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />

            <button
              type="submit"
              disabled={!isOrganizer || updating}
              className="w-full py-2.5 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-semibold disabled:opacity-45 cursor-pointer"
            >
              {updating ? 'Detecting Changes & Notifying...' : 'Save & Notify Registered Students'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
