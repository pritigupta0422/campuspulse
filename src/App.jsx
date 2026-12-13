import React, { useEffect, useState, useRef, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { Sparkles } from 'lucide-react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { CampusProvider } from './context/CampusContext';
import { useCampus } from './context/useCampus';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ExploreEvents from './pages/ExploreEvents';
import MyEvents from './pages/MyEvents';
import Calendar from './pages/Calendar';
import Notices from './pages/Notices';
import EventDetails from './pages/EventDetails';
import Profile from './pages/Profile';
import Assistant from './pages/Assistant';
import OrganizerStudio from './pages/OrganizerStudio';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';

function AppShell() {
  const { visibleEvents: events, profile, isAuthenticated, isAdmin, logout, toast } = useCampus();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const location = useLocation();

  const [theme, setTheme] = useState(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }
    return 'light';
  });
  const [showWipeDivider, setShowWipeDivider] = useState(false);
  const isWipingRef = useRef(false);

  const applyTheme = useCallback((nextTheme) => {
    document.documentElement.setAttribute('data-theme', nextTheme);
    try {
      localStorage.setItem('campuspulse_theme', nextTheme);
    } catch {
      // ignore storage errors
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', nextTheme === 'dark' ? '#141414' : '#E5E7EB');
    }
    setTheme(nextTheme);
  }, []);

  const handleToggleTheme = useCallback(() => {
    if (isWipingRef.current) return;
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || reducedMotion) {
      applyTheme(nextTheme);
      return;
    }

    isWipingRef.current = true;
    const transition = document.startViewTransition(() => {
      flushSync(() => {
        applyTheme(nextTheme);
        setShowWipeDivider(true);
      });
    });

    transition.finished
      .catch(() => {})
      .finally(() => {
        setShowWipeDivider(false);
        isWipingRef.current = false;
      });
  }, [theme, applyTheme]);

  const registeredCount = events.filter((e) => e.registered).length;
  const savedCount = events.filter((e) => e.saved).length;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen w-full bg-[var(--bg-app)] text-[var(--text-primary)] relative overflow-x-hidden pt-16 md:pt-0 pb-24 md:pb-6">
      <div className="max-w-[1520px] mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-5 flex items-start gap-4 lg:gap-5 relative z-10">
        <Sidebar
          registeredCount={registeredCount}
          savedCount={savedCount}
          profile={profile}
          isAuthenticated={isAuthenticated}
          isAdmin={isAdmin}
          onLogout={logout}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <Routes location={location}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/explore" element={<ExploreEvents />} />
                <Route path="/free-events" element={<ExploreEvents freeOnly />} />
                <Route path="/my-events" element={<MyEvents />} />
                <Route path="/calendar" element={<Calendar />} />
                <Route path="/notices" element={<Notices />} />
                <Route path="/deadlines" element={<Notices focusDeadlines />} />
                <Route path="/saved" element={<ExploreEvents savedOnly />} />
                <Route path="/events/:id" element={<EventDetails />} />
                <Route path="/assistant" element={<Assistant />} />
                <Route path="/organizer" element={<OrganizerStudio />} />
                <Route
                  path="/admin"
                  element={
                    isAdmin ? (
                      <AdminDashboard />
                    ) : (
                      <Navigate to={isAuthenticated ? '/' : '/login'} replace />
                    )
                  }
                />
                <Route path="/login" element={<Login />} />
                <Route
                  path="/profile"
                  element={isAuthenticated ? <Profile /> : <Navigate to="/login" replace />}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating AI Assistant Button */}
      {location.pathname !== '/assistant' && (
        <Link
          to="/assistant"
          className="fixed bottom-24 md:bottom-6 right-4 sm:right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold text-xs shadow-[var(--shadow-glow)] hover:scale-105 active:scale-95 transition-transform"
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Assistant</span>
        </Link>
      )}

      {/* Live Action Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-36 md:bottom-20 right-4 sm:right-5 z-50 px-4 py-2.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-hover)] text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-modal)] max-w-[calc(100vw-2rem)] truncate"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Theme Wipe Divider */}
      {showWipeDivider && (
        <div
          aria-hidden="true"
          style={{ viewTransitionName: 'theme-wipe-divider' }}
          className="fixed top-0 bottom-0 left-0 w-0 pointer-events-none z-[9999]"
        >
          <div className="absolute top-0 bottom-0 -left-px w-[2px] bg-[var(--accent-primary)] shadow-[var(--shadow-glow)]" />
          <div className="absolute top-1/2 -translate-y-1/2 -left-2.5 w-5 h-5 rounded-full bg-[var(--accent-primary)] border-2 border-[var(--bg-card)] shadow-[var(--shadow-glow)]" />
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <CampusProvider>
          <AppShell />
        </CampusProvider>
      </HashRouter>
    </MotionConfig>
  );
}
