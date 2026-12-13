import React from 'react';
import { NavLink } from 'react-router-dom';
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
        className="hidden md:flex flex-col justify-between w-[72px] xl:w-[228px] shrink-0 rounded-[20px] bg-[#15161C]/90 backdrop-blur-xl border border-white/[0.08] p-3 xl:p-4 sticky top-5 h-[calc(100vh-2.5rem)]"
      >
        <div className="flex flex-col gap-6">
          {/* Brand Logo */}
          <NavLink
            to="/"
            className="flex items-center gap-3 px-1.5 py-1 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-purple-500 flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(139,92,246,0.35)] group-hover:scale-105 transition-transform">
              <Zap className="w-5 h-5 text-white fill-current" />
            </div>
            <div className="hidden xl:block min-w-0">
              <p className="font-display text-sm font-bold tracking-wider text-white">
                CAMPUSPULSE
              </p>
              <p className="text-[10px] text-[#8B5CF6] font-medium truncate">
                KIIT University
              </p>
            </div>
          </NavLink>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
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
                    `flex items-center justify-between gap-3 px-3 py-2.5 rounded-[14px] text-[13px] font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/15 text-violet-200 border border-violet-500/30 shadow-[0_0_16px_rgba(139,92,246,0.16)]'
                        : 'text-[#92929D] hover:text-white hover:bg-white/[0.05] border border-transparent'
                    }`
                  }
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    <span className="hidden xl:inline truncate">{item.label}</span>
                  </div>
                  {badge !== null && (
                    <span className="hidden xl:inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-semibold bg-violet-500/25 text-violet-200">
                      {badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile / Auth */}
        {isAuthenticated ? (
          <div className="flex items-center justify-between gap-2 p-2 rounded-[14px] bg-white/[0.03] border border-white/[0.06]">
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
                <p className="text-[10px] text-[#92929D] truncate">
                  {profile?.studentId}
                </p>
              </div>
            </NavLink>
            <button
              type="button"
              onClick={onLogout}
              title="Sign Out"
              className="hidden xl:flex w-7 h-7 rounded-full items-center justify-center text-[#92929D] hover:text-rose-300 hover:bg-white/[0.06] cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <NavLink
            to="/login"
            className="flex items-center justify-center xl:justify-start gap-2.5 p-2.5 rounded-[14px] bg-gradient-to-r from-violet-500/20 to-purple-500/20 hover:from-violet-500/30 hover:to-purple-500/30 border border-violet-400/35 text-violet-200 transition-colors"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline text-xs font-semibold">Sign In / Join</span>
          </NavLink>
        )}
      </aside>

      {/* Mobile Top Header for Brand, Deadlines, Saved & Profile */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-4 py-2.5 bg-[#08090D]/90 backdrop-blur-xl border-b border-white/[0.08]">
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 via-purple-500 to-purple-500 flex items-center justify-center shadow-[0_0_16px_rgba(139,92,246,0.3)]">
            <Zap className="w-4 h-4 text-white fill-current" />
          </div>
          <div>
            <p className="font-display text-xs font-bold tracking-wider text-white leading-none">
              CAMPUSPULSE
            </p>
            <p className="text-[9px] text-[#8B5CF6] font-medium mt-0.5">
              KIIT University
            </p>
          </div>
        </NavLink>

        <div className="flex items-center gap-2">
          <NavLink
            to="/deadlines"
            aria-label="Deadlines"
            className={({ isActive }) =>
              `w-8 h-8 rounded-full flex items-center justify-center border ${
                isActive
                  ? 'bg-violet-500/20 border-violet-400/40 text-violet-300'
                  : 'bg-white/[0.04] border-white/[0.08] text-[#92929D]'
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
                  : 'bg-white/[0.04] border-white/[0.08] text-[#92929D]'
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
                className="w-8 h-8 rounded-full flex items-center justify-center bg-white/[0.04] border border-white/[0.08] text-[#92929D] hover:text-rose-300 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500 text-white text-[11px] font-semibold"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </NavLink>
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-3 left-3 right-3 z-50 flex items-center justify-around px-2 py-2 rounded-2xl bg-[#15161C]/95 backdrop-blur-xl border border-white/[0.1] shadow-[0_12px_32px_rgba(0,0,0,0.75)]"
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
                `flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl transition-colors ${
                  isActive
                    ? 'text-violet-300 bg-violet-500/15'
                    : 'text-[#92929D]'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-medium">
                {item.label.split(' ')[0]}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}
