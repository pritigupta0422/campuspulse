import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Bookmark, Users, CheckCircle2, ExternalLink } from 'lucide-react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import { FEE_STATUS } from '../data/events';

function FeeBadge({ feeStatus, entryFee }) {
  if (feeStatus === FEE_STATUS.FREE_CONFIRMED) {
    return (
      <span className="px-2.5 py-0.5 rounded-full bg-[var(--status-success-bg)] border border-[var(--status-success-border)] text-xs font-bold text-[var(--status-success-text)]">
        FREE
      </span>
    );
  }
  if (feeStatus === FEE_STATUS.PAID_CONFIRMED) {
    return (
      <span className="px-2.5 py-0.5 rounded-full bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] text-xs font-semibold text-[var(--status-warning-text)]">
        {entryFee || 'Paid'}
      </span>
    );
  }
  return (
    <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
      Fee TBA
    </span>
  );
}

export default function EventCard({
  event,
  onSave,
  onRegister,
  compact = false,
  staggerIndex = null,
}) {
  const hasExternalReg = Boolean(event.registrationUrl && event.registrationUrl.startsWith('http'));
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isTouchDevice =
    typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  const enableTilt = !isTouchDevice && !prefersReducedMotion;

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const smoothRotateX = useSpring(rotateX, { stiffness: 260, damping: 22 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 260, damping: 22 });
  const [glare, setGlare] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e) => {
    if (!enableTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * 10); // max ±5deg
    rotateX.set((0.5 - py) * 10); // max ±5deg
    setGlare({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    if (!enableTilt) return;
    rotateX.set(0);
    rotateY.set(0);
    setGlare((prev) => ({ ...prev, active: false }));
  };

  const entranceProps =
    staggerIndex !== null && !prefersReducedMotion
      ? {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.28,
            delay: Math.min(staggerIndex * 0.045, 0.25),
            ease: [0.16, 1, 0.3, 1],
          },
        }
      : {};

  return (
    <motion.div
      {...entranceProps}
      style={enableTilt ? { transformPerspective: 900 } : undefined}
      className={compact ? 'w-[255px] sm:w-[275px] shrink-0' : 'w-full'}
    >
      <motion.article
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          enableTilt
            ? {
                rotateX: smoothRotateX,
                rotateY: smoothRotateY,
              }
            : undefined
        }
        className="relative group rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-hover)] shadow-[var(--shadow-card)] overflow-hidden flex flex-col h-full transition-colors duration-200"
      >
        {/* Soft cursor highlight overlay (mouse only) */}
        {enableTilt && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
            style={{
              opacity: glare.active ? 1 : 0,
              background: `radial-gradient(240px circle at ${glare.x}% ${glare.y}%, var(--card-glare), transparent 70%)`,
            }}
          />
        )}

        {/* Image */}
        <div className="relative h-[140px] w-full overflow-hidden bg-[var(--bg-elevated)]">
          <Link to={`/events/${event.id}`} className="block w-full h-full">
            <img
              src={event.image}
              alt={event.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, var(--overlay-scrim-mid), transparent, var(--overlay-scrim-soft))',
              }}
            />
          </Link>

          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[var(--overlay-pill-bg)] md:backdrop-blur-md border border-[var(--overlay-pill-border)] text-xs font-medium text-[var(--overlay-text)]">
            {event.category}
          </span>

          <button
            type="button"
            onClick={() => onSave(event.id)}
            aria-label={event.saved ? 'Unsave event' : 'Save event'}
            className={`relative z-30 absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center md:backdrop-blur-md border transition-colors cursor-pointer active:scale-90 ${
              event.saved
                ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--text-on-accent)]'
                : 'bg-[var(--bg-card)]/90 border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-card)]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${event.saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Body */}
        <div className="relative z-10 p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <FeeBadge feeStatus={event.feeStatus} entryFee={event.entryFee} />
              <span className="text-xs text-[var(--text-secondary)] truncate">
                {event.eventSource}
              </span>
            </div>

            <Link to={`/events/${event.id}`}>
              <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors line-clamp-1">
                {event.title}
              </h3>
            </Link>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
              {event.organizer}
            </p>

            <div className="flex flex-col gap-1 mt-2.5 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5 truncate">
                <Calendar className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                {event.date}
              </span>
              <span className="inline-flex items-center gap-1.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                {event.location}
              </span>
            </div>
          </div>

          <div className="relative z-30 flex items-center justify-between pt-2.5 border-t border-[var(--border-subtle)]">
            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
              <Users className="w-3.5 h-3.5" />
              {event.registrations} going
            </span>

            {hasExternalReg ? (
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors active:scale-95"
              >
                <span>Official Reg</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : (
              onRegister && (
                <button
                  type="button"
                  onClick={() => onRegister(event.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer active:scale-95 ${
                    event.registered
                      ? 'bg-[var(--status-success-bg)] text-[var(--status-success-text)] border border-[var(--status-success-border)]'
                      : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)]'
                  }`}
                >
                  {event.registered ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Registered</span>
                    </>
                  ) : (
                    <span>Register</span>
                  )}
                </button>
              )
            )}
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
