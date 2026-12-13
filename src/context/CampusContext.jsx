import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CampusContext } from './useCampus';
import { INITIAL_EVENTS } from '../data/events';
import {
  INITIAL_NOTICES,
  INITIAL_DEADLINES,
  INITIAL_TIMELINE,
  INITIAL_NOTIFICATIONS,
} from '../data/notices';

const DEFAULT_PROFILE = {
  name: 'Aarav Sharma',
  email: '23051042@kiit.ac.in',
  studentId: 'Roll: 23051042',
  department: 'School of Computer Engineering (KIIT)',
  year: 'B.Tech CSE · 3rd Year',
  role: 'student',
  avatar:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  interests: ['Technology', 'Workshops', 'Entrepreneurship', 'Music and Entertainment'],
  emailNotifications: true,
  pushDeadlines: true,
};

export function CampusProvider({ children }) {
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [notices, setNotices] = useState(INITIAL_NOTICES);
  const [deadlines, setDeadlines] = useState(INITIAL_DEADLINES);
  const [timeline, setTimeline] = useState(INITIAL_TIMELINE);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState(['evt-1']);
  const [syncLogs, setSyncLogs] = useState([]);
  const [geminiConfigured, setGeminiConfigured] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(message);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/bootstrap')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.events)) setEvents(data.events);
        if (Array.isArray(data.notices)) setNotices(data.notices);
        if (Array.isArray(data.deadlines)) setDeadlines(data.deadlines);
        if (Array.isArray(data.timeline)) setTimeline(data.timeline);
        if (Array.isArray(data.notifications)) setNotifications(data.notifications);
        if (data.profile) setProfile(data.profile);
        if (Array.isArray(data.recentlyViewedIds)) setRecentlyViewedIds(data.recentlyViewedIds);
        if (Array.isArray(data.syncLogs)) setSyncLogs(data.syncLogs);
        setGeminiConfigured(Boolean(data.geminiConfigured));
      })
      .catch(() => {
        // Fallback silently to seeded local state
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleRegister = useCallback(
    async (eventId) => {
      const target = events.find((e) => e.id === eventId);
      if (!target) return;
      const nextReg = !target.registered;

      // Optimistic UI update
      setEvents((prev) =>
        prev.map((e) =>
          e.id === eventId
            ? {
                ...e,
                registered: nextReg,
                registrations: nextReg
                  ? e.registrations + 1
                  : Math.max(0, e.registrations - 1),
              }
            : e
        )
      );

      if (nextReg) {
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            title: `Registered: ${target.title}`,
            message: `Your seat is confirmed for ${target.date} at ${target.location}.`,
            time: 'Just now',
            unread: true,
          },
          ...prev,
        ]);
        showToast(`Registered for ${target.title}`);
      } else {
        showToast(`Registration cancelled for ${target.title}`);
      }

      try {
        const res = await fetch(`/api/events/${eventId}/register`, {
          method: 'POST',
        });
        if (res.ok) {
          const data = await res.json();
          if (data.event) {
            setEvents((prev) =>
              prev.map((e) => (e.id === eventId ? data.event : e))
            );
          }
          if (Array.isArray(data.notifications)) {
            setNotifications(data.notifications);
          }
        }
      } catch {
        // Local optimistic state remains active
      }
    },
    [events, showToast]
  );

  const toggleSave = useCallback(
    async (eventId) => {
      const target = events.find((e) => e.id === eventId);
      if (!target) return;
      const nextSaved = !target.saved;

      setEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, saved: nextSaved } : e))
      );
      showToast(nextSaved ? 'Saved to your bookmarks' : 'Removed from saved events');

      try {
        await fetch(`/api/events/${eventId}/save`, { method: 'POST' });
      } catch {
        // Local state preserved
      }
    },
    [events, showToast]
  );

  const markNotificationRead = useCallback(async (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, unread: false } : n))
    );
    try {
      await fetch(`/api/notifications/${notifId}/read`, { method: 'POST' });
    } catch {
      // ignore
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    try {
      await fetch('/api/notifications/read-all', { method: 'POST' });
    } catch {
      // ignore
    }
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      setProfile((prev) => ({ ...prev, ...updates }));
      showToast('Profile preferences updated');
      try {
        await fetch('/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        });
      } catch {
        // ignore
      }
    },
    [showToast]
  );

  const runSmartReminders = useCallback(async () => {
    const res = await fetch('/api/ai/reminders/run', { method: 'POST' });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to generate AI reminders');
    }
    if (Array.isArray(data.notifications)) {
      setNotifications(data.notifications);
    }
    showToast(`Generated ${data.created?.length || 0} smart AI reminders`);
    return data.created || [];
  }, [showToast]);

  const publishOrganizerEvent = useCallback(
    async (payload) => {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-campus-role': profile.role || 'student',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to publish event');
      }
      if (data.event) {
        setEvents((prev) => [data.event, ...prev]);
      }
      if (Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
      }
      showToast(`Published: ${data.event.title}`);
      return data.event;
    },
    [profile.role, showToast]
  );

  const updateOrganizerEvent = useCallback(
    async (eventId, updates) => {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-campus-role': profile.role || 'student',
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update event');
      }
      if (data.event) {
        setEvents((prev) =>
          prev.map((e) => (e.id === eventId ? data.event : e))
        );
      }
      if (Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
      }
      showToast(
        data.notification
          ? 'Event updated & registered students notified'
          : 'Event updated'
      );
      return data;
    },
    [profile.role, showToast]
  );

  const recordEventView = useCallback(async (eventId) => {
    setRecentlyViewedIds((prev) => [eventId, ...prev.filter((x) => x !== eventId)].slice(0, 8));
    try {
      await fetch(`/api/events/${eventId}/view`, { method: 'POST' });
    } catch {
      // ignore
    }
  }, []);

  const syncKiitOfficialEvents = useCallback(async () => {
    const res = await fetch('/api/admin/sync', {
      method: 'POST',
      headers: { 'x-campus-role': profile.role || 'student' },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Sync failed');
    if (Array.isArray(data.events)) setEvents(data.events);
    if (Array.isArray(data.syncLogs)) setSyncLogs(data.syncLogs);
    if (Array.isArray(data.notifications)) setNotifications(data.notifications);
    return data.log;
  }, [profile.role]);

  const adminEventAction = useCallback(
    async (eventId, action, body = null) => {
      const method = action === 'verify-fee' ? 'PUT' : 'POST';
      const res = await fetch(`/api/admin/events/${eventId}/${action}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-campus-role': profile.role || 'student',
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Admin action failed');
      if (data.event) {
        setEvents((prev) => prev.map((e) => (e.id === eventId ? data.event : e)));
      }
      showToast(`Updated event (${action})`);
      return data.event;
    },
    [profile.role, showToast]
  );

  const value = {
    events,
    notices,
    deadlines,
    timeline,
    notifications,
    profile,
    recentlyViewedIds,
    syncLogs,
    geminiConfigured,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    toggleRegister,
    toggleSave,
    markNotificationRead,
    markAllNotificationsRead,
    updateProfile,
    runSmartReminders,
    publishOrganizerEvent,
    updateOrganizerEvent,
    recordEventView,
    syncKiitOfficialEvents,
    adminEventAction,
    toast,
  };

  return (
    <CampusContext.Provider value={value}>{children}</CampusContext.Provider>
  );
}
