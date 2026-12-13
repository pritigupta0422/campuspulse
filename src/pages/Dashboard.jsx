import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, CalendarDays } from 'lucide-react';
import { useCampus } from '../context/useCampus';
import HeroBanner from '../components/HeroBanner';
import CategoryCards from '../components/CategoryCards';
import TrendingEvents from '../components/TrendingEvents';
import EventCard from '../components/EventCard';
import CampusNotices from '../components/CampusNotices';
import CampusTimeline from '../components/CampusTimeline';
import RightSidebar from '../components/RightSidebar';

export default function Dashboard() {
  const {
    events,
    notices,
    deadlines,
    timeline,
    notifications,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    toggleRegister,
    toggleSave,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCampus();

  const featuredEvent = useMemo(
    () => events.find((e) => e.featured) || events[0],
    [events]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((e) => {
      const catOk = selectedCategory === 'All' || e.category === selectedCategory;
      const qOk =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.organizer.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [events, selectedCategory, searchQuery]);

  const trendingList = useMemo(() => {
    const t = filteredEvents.filter((e) => e.trending);
    return t.length > 0 ? t : filteredEvents;
  }, [filteredEvents]);

  const nextRegisteredOrUpcoming = useMemo(() => {
    return events.find((e) => e.registered) || events[0];
  }, [events]);

  return (
    <div className="flex flex-col gap-5">
      {/* Top Bar: Search & Quick Status */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">
            KIIT Campus Discovery
          </h2>
          <p className="text-xs text-[#92929D]">
            Your personalized KIIT University feed of events, deadlines, and notices
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#92929D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events, clubs, venues..."
            className="w-full pl-10 pr-9 py-2.5 rounded-full bg-[#15161C] border border-white/[0.08] text-xs sm:text-[13px] text-white placeholder-[#92929D] focus:outline-none focus:border-emerald-400/60 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#92929D] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Center + Right Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Center Main Column */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-5 min-w-0">
          <HeroBanner event={featuredEvent} onRegister={toggleRegister} />

          <CategoryCards
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          <TrendingEvents
            events={trendingList}
            onSave={toggleSave}
            onRegister={toggleRegister}
          />

          {/* Upcoming Events Horizontal Collection */}
          <section className="rounded-[18px] bg-[#15161C]/70 border border-white/[0.08] p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-teal-400" />
                <h2 className="font-display text-sm sm:text-base font-semibold text-white">
                  Upcoming Events
                </h2>
              </div>
              <Link
                to="/calendar"
                className="text-xs font-medium text-emerald-300 hover:text-emerald-200"
              >
                Open Calendar
              </Link>
            </div>

            <div className="flex items-stretch gap-3.5 overflow-x-auto no-scrollbar pb-1">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onSave={toggleSave}
                  onRegister={toggleRegister}
                  compact
                />
              ))}
            </div>
          </section>

          {/* Notice Board & Campus Timeline */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-6">
              <CampusNotices notices={notices} />
            </div>
            <div className="xl:col-span-6">
              <CampusTimeline items={timeline} />
            </div>
          </div>
        </div>

        {/* Right Activity Sidebar */}
        <div className="lg:col-span-4 xl:col-span-3">
          <RightSidebar
            nextEvent={nextRegisteredOrUpcoming}
            events={events}
            deadlines={deadlines}
            notifications={notifications}
            onMarkRead={markNotificationRead}
            onMarkAllRead={markAllNotificationsRead}
          />
        </div>
      </div>
    </div>
  );
}
