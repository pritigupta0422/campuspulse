import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Bookmark,
  CheckCircle2,
  Clock,
  Mail,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useCampus } from '../context/useCampus';
import EventCard from '../components/EventCard';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, toggleRegister, toggleSave } = useCampus();
  const [aiSummary, setAiSummary] = useState(null);
  const [sumLoading, setSumLoading] = useState(false);
  const [sumError, setSumError] = useState(null);

  const event = events.find((e) => e.id === id);

  const handleSummarize = async () => {
    if (!event || sumLoading) return;
    setSumError(null);
    setSumLoading(true);
    try {
      const res = await fetch(`/api/ai/events/${event.id}/summary`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to summarize event');
      setAiSummary(data);
    } catch (err) {
      setSumError(err.message);
    } finally {
      setSumLoading(false);
    }
  };

  if (!event) {
    return (
      <div className="rounded-[20px] bg-[#15161C] border border-white/[0.08] p-10 text-center">
        <p className="text-base font-semibold text-white">Event not found</p>
        <Link
          to="/explore"
          className="inline-flex items-center mt-4 px-4 py-2 rounded-full bg-emerald-500 text-xs font-semibold text-white"
        >
          Back to Explore
        </Link>
      </div>
    );
  }

  const seatsLeft = Math.max(0, (event.totalSeats || 300) - event.registrations);
  const fillPct = Math.min(
    100,
    Math.round((event.registrations / (event.totalSeats || 300)) * 100)
  );

  const related = events
    .filter((e) => e.id !== event.id && e.category === event.category)
    .concat(events.filter((e) => e.id !== event.id && e.category !== event.category))
    .slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#92929D] hover:text-white self-start cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      {/* Hero Cover Card */}
      <div className="rounded-[20px] bg-[#15161C] border border-white/[0.08] overflow-hidden">
        <div className="relative h-[240px] sm:h-[320px] w-full">
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#15161C] via-[#15161C]/40 to-transparent" />
          <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/40 backdrop-blur-md text-xs font-semibold text-emerald-200">
            {event.category}
          </span>
        </div>

        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Details */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {event.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2">
              {event.tags?.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-[11px] text-[#C8C8D4]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <p className="text-sm text-[#B8B8C6] leading-relaxed">
              {event.description}
            </p>

            {/* Organizer Info */}
            <div className="rounded-[14px] bg-white/[0.03] border border-white/[0.07] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#92929D]">
                  Organized By
                </p>
                <p className="text-sm font-semibold text-white mt-0.5">
                  {event.organizer}
                </p>
              </div>
              <a
                href={`mailto:${event.organizerEmail}`}
                className="inline-flex items-center gap-1.5 text-xs text-emerald-300 hover:text-emerald-200"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{event.organizerEmail}</span>
              </a>
            </div>

            {/* 4. AI Event Summarizer */}
            <div className="rounded-[16px] bg-[#0E0F14] border border-emerald-500/25 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <h2 className="font-display text-sm font-semibold text-white">
                    AI Event Summary
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleSummarize}
                  disabled={sumLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-[11px] font-semibold text-emerald-200 cursor-pointer disabled:opacity-50"
                >
                  {sumLoading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>{aiSummary ? 'Refresh Summary' : 'Summarize with Gemini'}</span>
                </button>
              </div>

              {sumError && <p className="text-xs text-rose-300">{sumError}</p>}

              {aiSummary ? (
                <div className="space-y-2.5 text-xs">
                  <p className="text-[#D0D0DC] leading-relaxed">{aiSummary.summary}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <div>
                      <p className="text-[#92929D] font-medium">Highlights</p>
                      <ul className="list-disc list-inside text-white mt-1 space-y-0.5">
                        {aiSummary.highlights?.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[#92929D] font-medium">Before Attending</p>
                      <ul className="list-disc list-inside text-white mt-1 space-y-0.5">
                        {aiSummary.beforeAttending?.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <p className="text-[11px] text-emerald-300 pt-1">
                    Eligibility: {aiSummary.eligibility}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#92929D]">
                  Click "Summarize with Gemini" for verified highlights, eligibility, and pre-event checklist.
                </p>
              )}
            </div>
          </div>

          {/* Right Registration Card */}
          <div className="lg:col-span-4 rounded-[16px] bg-[#0E0F14] border border-white/[0.08] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#92929D]">Date & Time</p>
                  <p className="font-semibold text-white">
                    {event.date} · {event.time}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#92929D]">Venue</p>
                  <p className="font-semibold text-white">{event.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#92929D]">Registration Deadline</p>
                  <p className="font-semibold text-white">
                    {event.registrationDeadline}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-white/[0.07]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[#92929D]">
                    <Users className="w-3.5 h-3.5" />
                    Capacity
                  </span>
                  <span className="font-semibold text-white">
                    {seatsLeft} seats left
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => toggleRegister(event.id)}
                className={`w-full py-2.5 rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  event.registered
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-[0_6px_24px_rgba(23,208,89,0.3)]'
                }`}
              >
                {event.registered ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Registered · Cancel Spot</span>
                  </>
                ) : (
                  <span>Register Now</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleSave(event.id)}
                className={`w-full py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 border transition-colors cursor-pointer ${
                  event.saved
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                    : 'bg-white/[0.04] border-white/[0.1] text-white hover:bg-white/[0.08]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${event.saved ? 'fill-current' : ''}`} />
                <span>{event.saved ? 'Saved to Bookmarks' : 'Save Event'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Events */}
      <section>
        <h2 className="font-display text-base font-semibold text-white mb-3.5">
          Related Events
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {related.map((ev) => (
            <EventCard
              key={ev.id}
              event={ev}
              onSave={toggleSave}
              onRegister={toggleRegister}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
