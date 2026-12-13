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
  Sun,
  Moon,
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
  isAdmin = false,
  onLogout,
  theme = 'light',
  onToggleTheme,
}) {
  return (
    <>
      {/* Desktop & Tablet Vertical Navigation Sidebar */}
      <aside
        aria-label="CampusPulse Navigation"
        className="hidden md:flex flex-col justify-between gap-3 w-[72px] xl:w-[228px] shrink-0 rounded-[20px] bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-3 xl:p-4 sticky top-5 h-[calc(100vh-2.5rem)]"
      >
        <div className="flex flex-col gap-5 min-h-0 flex-1">
          {/* Brand Logo */}
          <NavLink
            to="/"
            className="flex items-center gap-3 px-1.5 py-1 group shrink-0"
          >
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-primary)] flex items-center justify-center shrink-0 shadow-[var(--shadow-glow)] group-hover:scale-105 transition-transform">
              <Zap className="w-5 h-5 text-[var(--text-on-accent)] fill-current" />
            </div>
            <div className="hidden xl:block min-w-0">
              <p className="font-display text-sm font-bold tracking-wider text-[var(--text-primary)]">
                CAMPUSPULSE
              </p>
              <p className="text-xs text-[var(--text-secondary)] font-medium truncate">
                KIIT University
              </p>
            </div>
          </NavLink>

          {/* Navigation Links (nested scroll area) */}
          <nav
            aria-label="Primary"
            className="flex flex-col gap-1.5 overflow-y-auto custom-scrollbar min-h-0 pr-0.5"
          >
            {NAV_ITEMS.filter((item) => item.to !== '/admin' || isAdmin).map((item) => {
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
                        ? 'text-[var(--text-on-accent)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="sidebar-active-indicator"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-[14px] bg-[var(--accent-primary)] shadow-[var(--shadow-glow)] pointer-events-none"
                        />
                      )}
                      <div className="relative z-10 flex items-center gap-3 min-w-0">
                        <Icon className="w-[18px] h-[18px] shrink-0" />
                        <span className="hidden xl:inline truncate">{item.label}</span>
                      </div>
                      {badge !== null && (
                        <span
                          className={`relative z-10 hidden xl:inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold ${
                            isActive
                              ? 'bg-[var(--bg-app)]/20 text-[var(--text-on-accent)]'
                              : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                          }`}
                        >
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

        {/* Bottom Theme Toggle & User Profile / Auth */}
        <div className="flex flex-col gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex items-center justify-center xl:justify-between gap-2.5 px-3 py-2 rounded-[14px] bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors cursor-pointer active:scale-[0.98]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 shrink-0 text-[var(--accent-primary)]" />
              ) : (
                <Moon className="w-4 h-4 shrink-0 text-[var(--accent-primary)]" />
              )}
              <span className="hidden xl:inline text-xs font-semibold truncate">
                {theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
              </span>
            </div>
          </button>

          {isAuthenticated ? (
          <div className="flex items-center justify-between gap-2 p-2 rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] shrink-0">
            <NavLink to="/profile" className="flex items-center gap-2.5 min-w-0 flex-1">
              <img
                src={profile?.avatar}
                alt={profile?.name}
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-[var(--border-hover)]"
              />
              <div className="hidden xl:block min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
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
              className="hidden xl:flex w-7 h-7 rounded-full items-center justify-center text-[var(--text-secondary)] hover:text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)] cursor-pointer shrink-0 active:scale-95 transition-transform"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <NavLink
            to="/login"
            className="flex items-center justify-center xl:justify-start gap-2.5 p-2.5 rounded-[14px] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] transition-colors shrink-0 active:scale-[0.98]"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline text-xs font-semibold">Sign In / Join</span>
          </NavLink>
        )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-3.5 py-2.5 bg-[var(--bg-sidebar)] border-b border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
        <NavLink to="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center shadow-[var(--shadow-glow)] shrink-0">
            <Zap className="w-4 h-4 text-[var(--text-on-accent)] fill-current" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-xs font-bold tracking-wider text-[var(--text-primary)] leading-none truncate">
              CAMPUSPULSE
            </p>
            <p className="text-xs text-[var(--text-secondary)] font-medium mt-0.5 truncate">
              KIIT University
            </p>
          </div>
        </NavLink>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer active:scale-95 transition-transform"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
          <NavLink
            to="/deadlines"
            aria-label="Deadlines"
            className={({ isActive }) =>
              `w-8 h-8 rounded-full flex items-center justify-center border ${
                isActive
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--text-on-accent)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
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
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--text-on-accent)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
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
                  className="w-8 h-8 rounded-full object-cover border border-[var(--border-hover)]"
                />
              </NavLink>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign Out"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--status-danger-text)] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--accent-primary)] text-[var(--text-on-accent)] text-xs font-semibold active:scale-95 transition-transform"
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
        className="md:hidden fixed bottom-3 left-3 right-3 z-50 flex items-center justify-around px-1.5 py-2 rounded-2xl bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] shadow-[var(--shadow-modal)]"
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
                    ? 'text-[var(--text-on-accent)] bg-[var(--accent-primary)] font-semibold'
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
