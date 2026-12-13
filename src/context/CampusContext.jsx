import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { apiUrl } from '../utils/api';
import { CampusContext } from './useCampus';
import { INITIAL_EVENTS, CATEGORIES } from '../data/events';
import {
  INITIAL_NOTICES,
  INITIAL_DEADLINES,
  INITIAL_TIMELINE,
  INITIAL_NOTIFICATIONS,
} from '../data/notices';

const AUTH_TOKEN_KEY = 'campuspulse_auth_token';

const GUEST_PROFILE = {
  id: null,
  name: 'Guest Student',
  email: 'Sign in to sync your KIIT profile',
  studentId: 'Not signed in',
  department: 'KIIT University',
  year: 'Visitor',
  role: 'guest',
  avatar:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  interests: ['Technology', 'Workshops'],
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
  const [user, setUser] = useState(null);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState([]);
  const [syncLogs, setSyncLogs] = useState([]);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const [authToken, setAuthToken] = useState(() =>
    localStorage.getItem(AUTH_TOKEN_KEY) || ''
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const isAuthenticated = Boolean(user && authToken);
  const isAdmin = Boolean(user && (user.role === 'admin' || user.role === 'organizer'));
  const profile = user || GUEST_PROFILE;

  const visibleEvents = useMemo(
    () =>
      events.filter(
        (e) =>
          e.eventStatus === 'PUBLISHED' ||
          (e.eventStatus === 'CANCELLED' && Boolean(e.registered))
      ),
    [events]
  );

  const showToast = useCallback((message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(message);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const applyBootstrapData = useCallback((data) => {
    if (!data) return;
    if (Array.isArray(data.events)) setEvents(data.events);
    if (Array.isArray(data.categories)) setCategories(data.categories);
    if (Array.isArray(data.notices)) setNotices(data.notices);
    if (Array.isArray(data.deadlines)) setDeadlines(data.deadlines);
    if (Array.isArray(data.timeline)) setTimeline(data.timeline);
    if (Array.isArray(data.notifications)) setNotifications(data.notifications);
    setUser(data.user || null);
    if (Array.isArray(data.recentlyViewedIds)) setRecentlyViewedIds(data.recentlyViewedIds);
    if (Array.isArray(data.syncLogs)) setSyncLogs(data.syncLogs);
    setGeminiConfigured(Boolean(data.geminiConfigured));
  }, []);

  const refreshBootstrap = useCallback(
    async (tokenOverride = null) => {
      const tok = tokenOverride !== null ? tokenOverride : authToken;
      const headers = tok ? { Authorization: `Bearer ${tok}` } : {};
      try {
        const res = await fetch(apiUrl('/api/bootstrap'), { headers });
        if (!res.ok) return;
        const data = await res.json();
        applyBootstrapData(data);
      } catch {
        // Static fallback when offline
      }
    },
    [authToken, applyBootstrapData]
  );

  useEffect(() => {
    let active = true;
    const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
    fetch(apiUrl('/api/bootstrap'), { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) applyBootstrapData(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsBootstrapping(false);
      });
    return () => {
      active = false;
    };
  }, [authToken, applyBootstrapData]);

  const login = useCallback(
    async (email, password) => {
      let res;
      try {
        res = await fetch(apiUrl('/api/auth/login'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
      } catch {
        throw new Error('Authentication server is unreachable. Start the backend with "npm run server".');
      }
      const isJson = res.headers.get('content-type')?.includes('application/json');
      if (!isJson) {
        throw new Error('Authentication API unavailable on static hosting. Run the backend server locally.');
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sign in failed');
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      setAuthToken(data.token);
      setUser(data.user);
      await refreshBootstrap(data.token);
      showToast(`Welcome back, ${data.user.name}`);
      return data.user;
    },
    [refreshBootstrap, showToast]
  );

  const registerAccount = useCallback(
    async (payload) => {
      let res;
      try {
        res = await fetch(apiUrl('/api/auth/register'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch {
        throw new Error('Authentication server is unreachable. Start the backend with "npm run server".');
      }
      const isJson = res.headers.get('content-type')?.includes('application/json');
      if (!isJson) {
        throw new Error('Authentication API unavailable on static hosting. Run the backend server locally.');
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      setAuthToken(data.token);
      setUser(data.user);
      await refreshBootstrap(data.token);
      showToast(`Account created! Welcome, ${data.user.name}`);
      return data.user;
    },
    [refreshBootstrap, showToast]
  );

  const loginAdmin = useCallback(
    async (passcode) => {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      setAuthToken(data.token);
      setUser(data.user);
      await refreshBootstrap(data.token);
      showToast('Signed in as CampusPulse Administrator');
      return true;
    },
    [refreshBootstrap, showToast]
  );

  const logout = useCallback(async () => {
    if (authToken) {
      await fetch(apiUrl('/api/auth/logout'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setAuthToken('');
    setUser(null);
    await refreshBootstrap('');
    showToast('Signed out');
  }, [authToken, refreshBootstrap, showToast]);

  const toggleRegister = useCallback(
    async (eventId) => {
      const target = events.find((e) => e.id === eventId);
      if (!target) return;

      if (target.registrationUrl && target.registrationUrl.startsWith('http')) {
        window.open(target.registrationUrl, '_blank', 'noopener,noreferrer');
        return;
      }

      if (!authToken) {
        showToast('Please sign in first to register for events');
        return;
      }

      const method = target.registered ? 'DELETE' : 'POST';
      try {
        const res = await fetch(apiUrl(`/api/events/${eventId}/register`), {
          method,
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Registration update failed');
          return;
        }
        if (data.event) {
          setEvents((prev) => prev.map((e) => (e.id === eventId ? data.event : e)));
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
    [events, authToken, showToast]
  );

  const toggleSave = useCallback(
    async (eventId) => {
      if (!authToken) {
        showToast('Please sign in to save events to your account');
        return;
      }
      try {
        const res = await fetch(apiUrl(`/api/events/${eventId}/save`), {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Could not save event');
          return;
        }
        if (data.event) {
          setEvents((prev) => prev.map((e) => (e.id === eventId ? data.event : e)));
          showToast(data.event.saved ? 'Saved to your bookmarks' : 'Removed from saved events');
        }
      } catch {
        showToast('Unable to reach server');
      }
    },
    [authToken, showToast]
  );

  const markNotificationRead = useCallback(async (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, unread: false } : n))
    );
    try {
      await fetch(apiUrl(`/api/notifications/${notifId}/read`), { method: 'POST' });
    } catch {
      // ignore
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    try {
      await fetch(apiUrl('/api/notifications/read-all'), { method: 'POST' });
    } catch {
      // ignore
    }
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      if (!authToken) {
        showToast('Please sign in to update your profile');
        return;
      }
      const res = await fetch(apiUrl('/api/profile'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Update failed');
        return;
      }
      if (data.profile) setUser(data.profile);
      showToast('Profile preferences updated');
    },
    [authToken, showToast]
  );

  const runSmartReminders = useCallback(async () => {
    const res = await fetch(apiUrl('/api/ai/reminders/run'), { method: 'POST' });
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
      const res = await fetch(apiUrl('/api/events'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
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
    [authToken, showToast]
  );

  const updateOrganizerEvent = useCallback(
    async (eventId, updates) => {
      const res = await fetch(apiUrl(`/api/events/${eventId}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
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
    [authToken, showToast]
  );

  const recordEventView = useCallback(async (eventId) => {
    setRecentlyViewedIds((prev) => [eventId, ...prev.filter((x) => x !== eventId)].slice(0, 8));
    try {
      await fetch(apiUrl(`/api/events/${eventId}/view`), { method: 'POST' });
    } catch {
      // ignore
    }
  }, []);

  const syncKiitOfficialEvents = useCallback(async () => {
    const res = await fetch(apiUrl('/api/admin/sync'), {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Sync failed');
    if (Array.isArray(data.events)) setEvents(data.events);
    if (Array.isArray(data.syncLogs)) setSyncLogs(data.syncLogs);
    if (Array.isArray(data.notifications)) setNotifications(data.notifications);
    return data.log;
  }, [authToken]);

  const adminEventAction = useCallback(
    async (eventId, action, body = null) => {
      const method = action === 'verify-fee' ? 'PUT' : 'POST';
      const res = await fetch(apiUrl(`/api/admin/events/${eventId}/${action}`), {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Admin action failed');
      if (data.event) {
        setEvents((prev) => prev.map((e) => (e.id === eventId ? data.event : e)));
      }
      await refreshBootstrap();
      showToast(`Updated event (${action})`);
      return data.event;
    },
    [authToken, refreshBootstrap, showToast]
  );

  const archiveOrDeleteEvent = useCallback(
    async (eventId, mode = 'archive') => {
      const res = await fetch(apiUrl(`/api/admin/events/${eventId}?mode=${mode}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete/archive event');
      if (Array.isArray(data.events)) setEvents(data.events);
      if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      await refreshBootstrap();
      showToast(mode === 'hard' ? 'Event deleted permanently' : 'Event cancelled & archived');
    },
    [authToken, refreshBootstrap, showToast]
  );

  const createCategory = useCallback(
    async (title, subtitle) => {
      const res = await fetch(apiUrl('/api/admin/categories'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ title, subtitle }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add category');
      if (Array.isArray(data.categories)) setCategories(data.categories);
      showToast(`Added category: ${title}`);
    },
    [authToken, showToast]
  );

  const deleteCategory = useCallback(
    async (categoryId) => {
      const res = await fetch(
        apiUrl(`/api/admin/categories/${encodeURIComponent(categoryId)}`),
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete category');
      if (Array.isArray(data.categories)) setCategories(data.categories);
      showToast(`Removed category: ${categoryId}`);
    },
    [authToken, showToast]
  );

  const publishNotice = useCallback(
    async (payload) => {
      const res = await fetch(apiUrl('/api/admin/notices'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish notice');
      if (Array.isArray(data.notices)) setNotices(data.notices);
      showToast('Official notice published');
      return data.notice;
    },
    [authToken, showToast]
  );

  const value = {
    events,
    visibleEvents,
    categories,
    notices,
    deadlines,
    timeline,
    notifications,
    profile,
    user,
    isAuthenticated,
    isAdmin,
    adminToken: authToken,
    recentlyViewedIds,
    syncLogs,
    geminiConfigured,
    isBootstrapping,
    login,
    registerAccount,
    loginAdmin,
    logout,
    logoutAdmin: logout,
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
