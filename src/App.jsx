import React from 'react';
import { Sparkles } from 'lucide-react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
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
  const location = useLocation();
  const registeredCount = events.filter((e) => e.registered).length;
  const savedCount = events.filter((e) => e.saved).length;

  return (
    <div className="min-h-screen w-full bg-[#08090D] text-white relative overflow-x-hidden pt-14 md:pt-0 pb-24 md:pb-6">
      {/* Ambient background glows */}
      <div className="fixed top-[-140px] left-[15%] w-[460px] h-[460px] rounded-full bg-violet-700/10 blur-[130px] pointer-events-none" />
      <div className="fixed bottom-[-140px] right-[10%] w-[420px] h-[420px] rounded-full bg-purple-700/10 blur-[130px] pointer-events-none" />

      <div className="max-w-[1520px] mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-5 flex items-start gap-4 lg:gap-5 relative z-10">
        <Sidebar
          registeredCount={registeredCount}
          savedCount={savedCount}
          profile={profile}
          isAuthenticated={isAuthenticated}
          onLogout={logout}
        />

        <main className="flex-1 min-w-0">
          <Routes>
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
        </main>
      </div>

      {/* Floating AI Assistant Button */}
      {location.pathname !== '/assistant' && (
        <Link
          to="/assistant"
          className="fixed bottom-20 md:bottom-6 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-purple-500 text-[#08090D] font-bold text-xs shadow-[0_8px_28px_rgba(139,92,246,0.4)] hover:scale-105 transition-transform"
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Assistant</span>
        </Link>
      )}

      {/* Live Action Toast */}
      {toast && (
        <div className="fixed bottom-32 md:bottom-20 right-5 z-50 px-4 py-2.5 rounded-full bg-[#1D1E26]/95 backdrop-blur-xl border border-violet-400/40 text-xs font-medium text-white shadow-[0_8px_30px_rgba(0,0,0,0.6)]">
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <CampusProvider>
        <AppShell />
      </CampusProvider>
    </HashRouter>
  );
}
