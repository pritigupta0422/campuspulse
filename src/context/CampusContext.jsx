import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CampusContext } from './useCampus';
import { INITIAL_EVENTS, CATEGORIES } from '../data/events';
import {
  INITIAL_NOTICES,
  INITIAL_DEADLINES,
  INITIAL_TIMELINE,
  INITIAL_NOTIFICATIONS,
} from '../data/notices';

const ADMIN_TOKEN_KEY = 'campuspulse_admin_token';

const DEFAULT_PROFILE = {
  id: '23051042',
  name: 'KIIT Student',
  email: 'student@kiit.ac.in',
  studentId: 'KIIT ID',
  department: 'School of Computer Engineering (KIIT)',
  year: 'B.Tech · 3rd Year',
  role: 'student',
  avatar:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  interests: ['Technology', 'Workshops', 'Entrepreneurship', 'Cultural'],
  emailNotifications: true,
  pushDeadlines: true,
};

export function CampusProvider({ children }) {
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [categories, setCategories] = useState(CATEGORIES);
  const [notices, setNotices] = useState(INITIAL_NOTICES);
  const [deadlines, setDeadlines] = useState(INITIAL_DEADLINES);
  const [timeline, setTimeline] = useState(INITIAL_TIMELINE);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState([]);
  const [syncLogs, setSyncLogs] = useState([]);
  const [geminiConfigured, setGeminiConfigured] = useState(false);

  const [adminToken, setAdminToken] = useState(() =>
    localStorage.getItem(ADMIN_TOKEN_KEY) || ''
  );
  const [isAdmin, setIsAdmin] = useState(false);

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
    const headers = adminToken ? { Authorization: `Bearer ${adminToken}` } : {};
    fetch('/api/bootstrap', { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.events)) setEvents(data.events);
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (Array.isArray(data.notices)) setNotices(data.notices);
        if (Array.isArray(data.deadlines)) setDeadlines(data.deadlines);
        if (Array.isArray(data.timeline)) setTimeline(data.timeline);
        if (Array.isArray(data.notifications)) setNotifications(data.notifications);
        if (data.profile) setProfile(data.profile);
        if (Array.isArray(data.recentlyViewedIds)) setRecentlyViewedIds(data.recentlyViewedIds);
        if (Array.isArray(data.syncLogs)) setSyncLogs(data.syncLogs);
        setIsAdmin(Boolean(data.isAdmin));
        setGeminiConfigured(Boolean(data.geminiConfigured));
      })
      .catch(() => {
        // Static fallback when backend is not running
      });
    return () => {
      active = false;
    };
  }, [adminToken]);

  const loginAdmin = useCallback(
    async (passcode) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setAdminToken(data.token);
      setIsAdmin(true);
      showToast('Signed in as CampusPulse Administrator');
      return true;
    },
    [showToast]
  );

  const logoutAdmin = useCallback(async () => {
    if (adminToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdminToken('');
    setIsAdmin(false);
    showToast('Signed out of Administrator session');
  }, [adminToken, showToast]);

  const toggleRegister = useCallback(
    async (eventId) => {
      const target = events.find((e) => e.id === eventId);
      if (!target) return;

      if (target.registrationUrl && target.registrationUrl.startsWith('http')) {
        window.open(target.registrationUrl, '_blank', 'noopener,noreferrer');
        return;
      }

      const method = target.registered ? 'DELETE' : 'POST';
      try {
        const res = await fetch(`/api/events/${eventId}/register`, { method });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Registration update failed');
          return;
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
          method === 'POST'
            ? `Confirmed registration for ${target.title}`
            : `Cancelled registration for ${target.title}`
        );
      } catch {
        showToast('Unable to reach server for registration');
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
        // preserved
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
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish event');
      if (data.event) setEvents((prev) => [data.event, ...prev]);
      if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      showToast(`Published: ${data.event.title}`);
      return data.event;
    },
    [adminToken, showToast]
  );

  const updateOrganizerEvent = useCallback(
    async (eventId, updates) => {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update event');
      if (data.event) {
        setEvents((prev) => prev.map((e) => (e.id === eventId ? data.event : e)));
      }
      if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      showToast(
        data.notification ? 'Event updated & registered students notified' : 'Event updated'
      );
      return data;
    },
    [adminToken, showToast]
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
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Sync failed');
    if (Array.isArray(data.events)) setEvents(data.events);
    if (Array.isArray(data.syncLogs)) setSyncLogs(data.syncLogs);
    if (Array.isArray(data.notifications)) setNotifications(data.notifications);
    return data.log;
  }, [adminToken]);

  const adminEventAction = useCallback(
    async (eventId, action, body = null) => {
      const method = action === 'verify-fee' ? 'PUT' : 'POST';
      const res = await fetch(`/api/admin/events/${eventId}/${action}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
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
    [adminToken, showToast]
  );

  const archiveOrDeleteEvent = useCallback(
    async (eventId, mode = 'archive') => {
      const res = await fetch(`/api/admin/events/${eventId}?mode=${mode}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete/archive event');
      if (Array.isArray(data.events)) setEvents(data.events);
      if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      showToast(mode === 'hard' ? 'Event deleted permanently' : 'Event cancelled & archived');
    },
    [adminToken, showToast]
  );

  const createCategory = useCallback(
    async (title, subtitle) => {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ title, subtitle }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add category');
      if (Array.isArray(data.categories)) setCategories(data.categories);
      showToast(`Added category: ${title}`);
    },
    [adminToken, showToast]
  );

  const deleteCategory = useCallback(
    async (categoryId) => {
      const res = await fetch(
        `/api/admin/categories/${encodeURIComponent(categoryId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete category');
      if (Array.isArray(data.categories)) setCategories(data.categories);
      showToast(`Removed category: ${categoryId}`);
    },
    [adminToken, showToast]
  );

  const publishNotice = useCallback(
    async (payload) => {
      const res = await fetch('/api/admin/notices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish notice');
      if (Array.isArray(data.notices)) setNotices(data.notices);
      showToast('Official notice published');
      return data.notice;
    },
    [adminToken, showToast]
  );

  const value = {
    events,
    categories,
    notices,
    deadlines,
    timeline,
    notifications,
    profile,
    recentlyViewedIds,
    syncLogs,
    geminiConfigured,
    adminToken,
    isAdmin,
    loginAdmin,
    logoutAdmin,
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
    archiveOrDeleteEvent,
    createCategory,
    deleteCategory,
    publishNotice,
    toast,
  };

  return (
    <CampusContext.Provider value={value}>{children}</CampusContext.Provider>
  );
}
