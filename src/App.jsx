import React, { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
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
  const { events, profile, isAuthenticated, logout, toast } = useCampus();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const location = useLocation();
  const lenisRef = useRef(null);

  const registeredCount = events.filter((e) => e.registered).length;
  const savedCount = events.filter((e) => e.saved).length;

  useEffect(() => {
    const isTouchDevice =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    if (isTouchDevice || prefersReducedMotion) {
      lenisRef.current = null;
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen w-full bg-[var(--bg-app)] text-[var(--text-primary)] relative overflow-x-hidden pt-16 md:pt-0 pb-24 md:pb-6">
      {/* Ambient background glows (desktop only to avoid heavy mobile blur) */}
      <div className="hidden md:block fixed top-[-140px] left-[15%] w-[460px] h-[460px] rounded-full bg-violet-700/10 blur-[130px] pointer-events-none" />
      <div className="hidden md:block fixed bottom-[-140px] right-[10%] w-[420px] h-[420px] rounded-full bg-purple-700/10 blur-[130px] pointer-events-none" />

      <div className="max-w-[1520px] mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-5 flex items-start gap-4 lg:gap-5 relative z-10">
        <Sidebar
          registeredCount={registeredCount}
          savedCount={savedCount}
          profile={profile}
          isAuthenticated={isAuthenticated}
          onLogout={logout}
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
                <Route path="/admin" element={<AdminDashboard />} />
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
          className="fixed bottom-24 md:bottom-6 right-4 sm:right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-purple-500 text-[#08090D] font-bold text-xs shadow-[var(--shadow-glow)] hover:scale-105 active:scale-95 transition-transform"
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
            className="fixed bottom-36 md:bottom-20 right-4 sm:right-5 z-50 px-4 py-2.5 rounded-full bg-[#1D1E26]/95 md:backdrop-blur-xl border border-violet-400/40 text-xs font-medium text-white shadow-[var(--shadow-modal)] max-w-[calc(100vw-2rem)] truncate"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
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
