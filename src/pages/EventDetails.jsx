import React, { useState, useEffect } from 'react';
import { apiUrl } from '../utils/api';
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
  ExternalLink,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useCampus } from '../context/useCampus';
import { FEE_STATUS } from '../data/events';
import EventCard from '../components/EventCard';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { visibleEvents: events, toggleRegister, toggleSave, recordEventView } = useCampus();
  const [aiSummary, setAiSummary] = useState(null);
  const [sumLoading, setSumLoading] = useState(false);
  const [sumError, setSumError] = useState(null);

  const event = events.find((e) => e.id === id);

  useEffect(() => {
    if (event?.id) {
      recordEventView(event.id);
    }
  }, [event?.id, recordEventView]);

  const handleSummarize = async () => {
    if (!event || sumLoading) return;
    setSumError(null);
    setSumLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/ai/events/${event.id}/summary`));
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
      <div className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-10 text-center">
        <p className="text-base font-semibold text-[var(--text-primary)]">Event not found</p>
        <Link
          to="/explore"
          className="inline-flex items-center mt-4 px-4 py-2 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-xs font-semibold text-[var(--text-on-accent)]"
        >
          Back to Explore
        </Link>
      </div>
    );
  }

  const hasExternalReg = Boolean(
    event.registrationUrl && event.registrationUrl.startsWith('http')
  );
  const seatsLeft = event.totalSeats
    ? Math.max(0, event.totalSeats - event.registrations)
    : null;
  const fillPct = event.totalSeats
    ? Math.min(100, Math.round((event.registrations / event.totalSeats) * 100))
    : 0;

  const related = events
    .filter((e) => e.id !== event.id && e.eventStatus !== 'UNPUBLISHED' && e.category === event.category)
    .concat(
      events.filter(
        (e) => e.id !== event.id && e.eventStatus !== 'UNPUBLISHED' && e.category !== event.category
      )
    )
    .slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] self-start cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      {/* Hero Cover Card */}
      <div className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-hidden">
        <div className="relative h-[240px] sm:h-[320px] w-full">
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, var(--overlay-scrim-mid), transparent, var(--overlay-scrim-soft))',
            }}
          />
          <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[var(--overlay-pill-bg)] border border-[var(--overlay-pill-border)] backdrop-blur-md text-xs font-semibold text-[var(--overlay-text)]">
              {event.category}
            </span>
            {event.feeStatus === FEE_STATUS.FREE_CONFIRMED && (
              <span className="px-3 py-1 rounded-full bg-[var(--accent-primary)] text-[var(--text-on-accent)] text-xs font-bold">
                FREE (Verified)
              </span>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Details */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] leading-tight">
              {event.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2">
              {event.tags?.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {event.description}
            </p>

            {/* Eligibility & Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5">
                <p className="text-xs uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                  Eligibility
                </p>
                <p className="text-xs text-[var(--text-primary)] mt-1 leading-relaxed">
                  {event.eligibility || 'All KIIT University students'}
                </p>
              </div>

              <div className="rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5">
                <p className="text-xs uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                  Organizer & Contact
                </p>
                <p className="text-xs font-semibold text-[var(--text-primary)] mt-1">
                  {event.organizer}
                </p>
                <p className="text-xs text-[var(--text-primary)] mt-0.5">
                  {event.contactInfo || event.organizerEmail}
                </p>
              </div>
            </div>

            {/* Official Source Link */}
            {event.sourceUrl && (
              <div className="rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[var(--text-secondary)]">Official Source: </span>
                  <span className="text-[var(--text-primary)] font-medium">{event.eventSource}</span>
                </div>
                <a
                  href={event.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--text-primary)] hover:text-[var(--text-primary)] font-medium"
                >
                  <span>View Original</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {/* AI Event Summarizer */}
            <div className="rounded-[16px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--text-primary)]" />
                  <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    AI Event Summary
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleSummarize}
                  disabled={sumLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-hover)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer disabled:opacity-50"
                >
                  {sumLoading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>{aiSummary ? 'Refresh Summary' : 'Summarize with Gemini'}</span>
                </button>
              </div>

              {sumError && <p className="text-xs text-[var(--status-danger-text)]">{sumError}</p>}

              {aiSummary ? (
                <div className="space-y-2.5 text-xs">
                  <p className="text-[var(--text-primary)] leading-relaxed">{aiSummary.summary}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <div>
                      <p className="text-[var(--text-secondary)] font-medium">Highlights</p>
                      <ul className="list-disc list-inside text-[var(--text-primary)] mt-1 space-y-0.5">
                        {aiSummary.highlights?.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[var(--text-secondary)] font-medium">Before Attending</p>
                      <ul className="list-disc list-inside text-[var(--text-primary)] mt-1 space-y-0.5">
                        {aiSummary.beforeAttending?.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-primary)] pt-1">
                    Eligibility: {aiSummary.eligibility}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">
                  Click "Summarize with Gemini" for verified highlights, eligibility, and pre-event checklist.
                </p>
              )}
            </div>
          </div>

          {/* Right Registration & Verification Card */}
          <div className="lg:col-span-4 rounded-[16px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[var(--text-primary)] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[var(--text-secondary)]">Date & Time</p>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {event.date} · {event.time}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[var(--text-primary)] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[var(--text-secondary)]">Venue</p>
                  <p className="font-semibold text-[var(--text-primary)]">{event.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[var(--status-warning-text)] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[var(--text-secondary)]">Registration Deadline</p>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {event.registrationDeadline}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Tag className="w-4 h-4 text-[var(--text-primary)] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[var(--text-secondary)]">Entry Fee</p>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {event.feeStatus === FEE_STATUS.FREE_CONFIRMED
                      ? 'Free (Verified)'
                      : event.feeStatus === FEE_STATUS.PAID_CONFIRMED
                      ? event.entryFee
                      : 'Fee not announced'}
                  </p>
                </div>
              </div>

              {seatsLeft !== null && (
                <div className="pt-2 border-t border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                      <Users className="w-3.5 h-3.5" />
                      Capacity
                    </span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {seatsLeft} seats left
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent-primary)] rounded-full"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              {hasExternalReg ? (
                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-full text-xs sm:text-sm font-bold flex items-center justify-center gap-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] shadow-[var(--shadow-glow)] hover:opacity-95"
                >
                  <span>Register on Official KIIT Site</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleRegister(event.id)}
                  className={`w-full py-2.5 rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    event.registered
                      ? 'bg-[var(--bg-elevated)] text-[var(--status-success-text)] border border-[var(--status-success-border)]'
                      : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold shadow-[var(--shadow-glow)]'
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
              )}

              <button
                type="button"
                onClick={() => toggleSave(event.id)}
                className={`w-full py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 border transition-colors cursor-pointer ${
                  event.saved
                    ? 'bg-[var(--bg-elevated)] border-[var(--border-hover)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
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
        <h2 className="font-display text-base font-semibold text-[var(--text-primary)] mb-3.5">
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
