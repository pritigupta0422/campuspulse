import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Home,
  Compass,
  Ticket,
  CalendarDays,
  BellRing,
  Clock,
  Bookmark,
  Settings,
  Zap,
  Sparkles,
  Wand2,
  ShieldCheck,
  Gift,
  LogIn,
  LogOut,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore Events', icon: Compass },
  { to: '/free-events', label: 'Free KIIT Events', icon: Gift },
  { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
  { to: '/my-events', label: 'My Campus', icon: Ticket },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/notices', label: 'Notices', icon: BellRing },
  { to: '/deadlines', label: 'Deadlines', icon: Clock },
  { to: '/saved', label: 'Saved Events', icon: Bookmark },
  { to: '/organizer', label: 'Organizer Studio', icon: Wand2 },
  { to: '/admin', label: 'Admin & Sync', icon: ShieldCheck },
  { to: '/profile', label: 'Profile & Settings', icon: Settings },
];

export default function Sidebar({
  registeredCount = 0,
  savedCount = 0,
  profile,
  isAuthenticated,
  onLogout,
}) {
  return (
    <>
      {/* Desktop & Tablet Vertical Navigation Sidebar */}
      <aside
        aria-label="CampusPulse Navigation"
        className="hidden md:flex flex-col justify-between gap-3 w-[72px] xl:w-[228px] shrink-0 rounded-[20px] bg-[#15161C]/95 backdrop-blur-xl border border-[var(--border-subtle)] p-3 xl:p-4 sticky top-5 h-[calc(100vh-2.5rem)]"
      >
        <div className="flex flex-col gap-5 min-h-0 flex-1">
          {/* Brand Logo */}
          <NavLink
            to="/"
            className="flex items-center gap-3 px-1.5 py-1 group shrink-0"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-purple-500 flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(139,92,246,0.35)] group-hover:scale-105 transition-transform">
              <Zap className="w-5 h-5 text-white fill-current" />
            </div>
            <div className="hidden xl:block min-w-0">
              <p className="font-display text-sm font-bold tracking-wider text-white">
                CAMPUSPULSE
              </p>
              <p className="text-xs text-violet-400 font-medium truncate">
                KIIT University
              </p>
            </div>
          </NavLink>

          {/* Navigation Links (nested scroll area) */}
          <nav
            data-lenis-prevent
            aria-label="Primary"
            className="flex flex-col gap-1.5 overflow-y-auto custom-scrollbar min-h-0 pr-0.5"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const badge =
                item.to === '/my-events' && registeredCount > 0
                  ? registeredCount
                  : item.to === '/saved' && savedCount > 0
                  ? savedCount
                  : null;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={item.label}
                  className={({ isActive }) =>
                    `relative flex items-center justify-between gap-3 px-3 py-2.5 rounded-[14px] text-[13px] font-medium transition-colors duration-200 active:scale-[0.98] ${
                      isActive
                        ? 'text-violet-100'
                        : 'text-[var(--text-secondary)] hover:text-white hover:bg-white/[0.05]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="sidebar-active-indicator"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-[14px] bg-gradient-to-r from-violet-500/20 to-purple-500/15 border border-violet-500/35 shadow-[0_0_16px_rgba(139,92,246,0.16)] pointer-events-none"
                        />
                      )}
                      <div className="relative z-10 flex items-center gap-3 min-w-0">
                        <Icon className="w-[18px] h-[18px] shrink-0" />
                        <span className="hidden xl:inline truncate">{item.label}</span>
                      </div>
                      {badge !== null && (
                        <span className="relative z-10 hidden xl:inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold bg-violet-500/25 text-violet-200">
                          {badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile / Auth */}
        {isAuthenticated ? (
          <div className="flex items-center justify-between gap-2 p-2 rounded-[14px] bg-white/[0.03] border border-white/[0.06] shrink-0">
            <NavLink to="/profile" className="flex items-center gap-2.5 min-w-0 flex-1">
              <img
                src={profile?.avatar}
                alt={profile?.name}
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-violet-400/40"
              />
              <div className="hidden xl:block min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {profile?.name}
                </p>
                <p className="text-xs text-[var(--text-secondary)] truncate">
                  {profile?.studentId}
                </p>
              </div>
            </NavLink>
            <button
              type="button"
              onClick={onLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="hidden xl:flex w-7 h-7 rounded-full items-center justify-center text-[var(--text-secondary)] hover:text-rose-300 hover:bg-white/[0.06] cursor-pointer shrink-0 active:scale-95 transition-transform"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <NavLink
            to="/login"
            className="flex items-center justify-center xl:justify-start gap-2.5 p-2.5 rounded-[14px] bg-gradient-to-r from-violet-500/20 to-purple-500/20 hover:from-violet-500/30 hover:to-purple-500/30 border border-violet-400/35 text-violet-200 transition-colors shrink-0 active:scale-[0.98]"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline text-xs font-semibold">Sign In / Join</span>
          </NavLink>
        )}
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-3.5 py-2.5 bg-[#08090D]/95 border-b border-[var(--border-subtle)]">
        <NavLink to="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 via-purple-500 to-purple-500 flex items-center justify-center shadow-[0_0_14px_rgba(139,92,246,0.28)] shrink-0">
            <Zap className="w-4 h-4 text-white fill-current" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-xs font-bold tracking-wider text-white leading-none truncate">
              CAMPUSPULSE
            </p>
            <p className="text-xs text-violet-400 font-medium mt-0.5 truncate">
              KIIT University
            </p>
          </div>
        </NavLink>

        <div className="flex items-center gap-1.5 shrink-0">
          <NavLink
            to="/deadlines"
            aria-label="Deadlines"
            className={({ isActive }) =>
              `w-8 h-8 rounded-full flex items-center justify-center border ${
                isActive
                  ? 'bg-violet-500/20 border-violet-400/40 text-violet-300'
                  : 'bg-white/[0.04] border-white/[0.08] text-[var(--text-secondary)]'
              }`
            }
          >
            <Clock className="w-4 h-4" />
          </NavLink>
          <NavLink
            to="/saved"
            aria-label="Saved Events"
            className={({ isActive }) =>
              `w-8 h-8 rounded-full flex items-center justify-center border ${
                isActive
                  ? 'bg-violet-500/20 border-violet-400/40 text-violet-300'
                  : 'bg-white/[0.04] border-white/[0.08] text-[var(--text-secondary)]'
              }`
            }
          >
            <Bookmark className="w-4 h-4" />
          </NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/profile" aria-label="Profile">
                <img
                  src={profile?.avatar}
                  alt={profile?.name}
                  className="w-8 h-8 rounded-full object-cover border border-violet-400/50"
                />
              </NavLink>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign Out"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-white/[0.04] border border-white/[0.08] text-[var(--text-secondary)] hover:text-rose-300 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500 text-white text-xs font-semibold active:scale-95 transition-transform"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </NavLink>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-3 left-3 right-3 z-50 flex items-center justify-around px-1.5 py-2 rounded-2xl bg-[#15161C]/95 border border-white/[0.1] shadow-[0_12px_32px_rgba(0,0,0,0.75)]"
      >
        {[
          NAV_ITEMS[0],
          NAV_ITEMS[1],
          NAV_ITEMS[2],
          NAV_ITEMS[3],
          NAV_ITEMS[4],
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-colors min-w-0 ${
                  isActive
                    ? 'text-violet-300 bg-violet-500/15'
                    : 'text-[var(--text-secondary)]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-xs font-medium truncate">
                {item.label.split(' ')[0]}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}
