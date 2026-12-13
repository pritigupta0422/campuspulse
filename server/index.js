import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { getDb, saveDb, addNotificationUnique } from './services/dbService.js';
import { syncKiitEvents } from './services/kiitSyncService.js';
import {
  hashPassword,
  verifyPassword,
  sanitizeUser,
  createSessionToken,
} from './services/authService.js';
import { FEE_STATUS } from '../src/data/events.js';
import {
  isGeminiConfigured,
  askCampusAssistant,
  discoverEventsNL,
  recommendEvents,
  summarizeEvent,
  generateSmartReminders,
  generateChangeNotification,
  generateEventCopy,
} from './services/geminiService.js';

const app = express();
const PORT = process.env.PORT || 3001;
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'KIIT-ADMIN-2026';
const IS_LAMBDA = Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);

app.set('trust proxy', 1);
if (!IS_LAMBDA) {
  app.use(cors());
}
app.use(express.json({ limit: '1mb' }));

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many AI requests. Please wait a minute before trying again.',
    code: 'RATE_LIMITED',
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many authentication attempts. Please try again shortly.',
    code: 'RATE_LIMITED',
  },
});

function getBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

function attachUser(req, _res, next) {
  const db = getDb();
  const token = getBearerToken(req);
  if (token && db.sessions && db.sessions[token]) {
    const sess = db.sessions[token];
    const found = db.users.find((u) => u.id === sess.userId);
    if (found) {
      req.user = sanitizeUser(found);
      req.authToken = token;
    }
  }
  next();
}

app.use(attachUser);

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      error: 'Please sign in to perform this action.',
      code: 'UNAUTHORIZED',
    });
  }
  next();
}

function requireOrganizer(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      error: 'Administrator authentication required. Please sign in.',
      code: 'UNAUTHORIZED',
    });
  }
  if (req.user.role !== 'organizer' && req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Administrator or Organizer permission required for this action.',
      code: 'FORBIDDEN',
    });
  }
  next();
}

function isOrganizerOrAdmin(user) {
  return Boolean(user && (user.role === 'admin' || user.role === 'organizer'));
}

function isUserRegisteredForEvent(db, userId, eventId) {
  if (!userId) return false;
  return db.registrations.some(
    (r) => r.userId === userId && r.eventId === eventId && r.status === 'CONFIRMED'
  );
}

function isEventVisible(event) {
  if (!event) return false;
  if (event.eventStatus === 'PUBLISHED') return true;
  if (event.eventStatus === 'CANCELLED' && event.registered) return true;
  return false;
}

function isEventVisibleForUser(db, event, userId) {
  if (!event) return false;
  if (event.eventStatus === 'PUBLISHED') return true;
  if (event.eventStatus === 'CANCELLED' && isUserRegisteredForEvent(db, userId, event.id)) {
    return true;
  }
  return false;
}

function hydrateEventsForUser(db, userId) {
  if (!userId) {
    return db.events.map((e) => ({ ...e, registered: false, saved: false }));
  }
  const regSet = new Set(
    db.registrations
      .filter((r) => r.userId === userId && r.status === 'CONFIRMED')
      .map((r) => r.eventId)
  );
  const saveSet = new Set(
    db.savedEvents.filter((s) => s.userId === userId).map((s) => s.eventId)
  );
  return db.events.map((e) => ({
    ...e,
    registered: regSet.has(e.id),
    saved: saveSet.has(e.id),
  }));
}

function deriveDeadlines(events) {
  return events
    .filter(
      (e) =>
        e.eventStatus === 'PUBLISHED' &&
        e.registrationDeadline &&
        e.registrationDeadline !== 'See official page'
    )
    .slice(0, 6)
    .map((e) => ({
      id: `dl-${e.id}`,
      title: `${e.title} Registration`,
      courseOrOrg: e.organizer,
      dueDate: e.registrationDeadline,
      timeLeft: e.date,
      urgency: e.registered ? 'Medium' : 'High',
      type: 'Registration',
    }));
}

function deriveTimeline(events, userId, registrations) {
  const regIds = new Set(
    userId
      ? registrations
          .filter((r) => r.userId === userId && r.status === 'CONFIRMED')
          .map((r) => r.eventId)
      : []
  );

  return events
    .filter((e) => e.eventStatus === 'PUBLISHED')
    .slice(0, 8)
    .map((e) => ({
      id: `tl-${e.id}`,
      time: `${e.date}${e.startTime ? ` · ${e.startTime}` : ''}`,
      title: e.title,
      subtitle: `${e.location}${regIds.has(e.id) ? ' · Registered' : ''}`,
      type: regIds.has(e.id) ? 'event' : 'deadline',
      badge: regIds.has(e.id) ? 'Registered' : e.category,
    }));
}

function isRegistrationDeadlinePassed(event) {
  if (event.registrationOpen === false) return true;
  if (!event.registrationDeadline || event.registrationDeadline === 'See official page') {
    return false;
  }
  const cleaned = event.registrationDeadline.replace('·', '');
  const parsed = Date.parse(cleaned);
  if (!Number.isNaN(parsed) && parsed < Date.now()) {
    return true;
  }
  return false;
}

function handleAiError(res, err) {
  console.error('[CampusPulse AI Error]', err?.message || err);
  if (err?.code === 'GEMINI_NOT_CONFIGURED') {
    return res.status(503).json({
      error: 'Gemini API key is not configured on the backend (.env).',
      code: 'GEMINI_NOT_CONFIGURED',
    });
  }
  return res.status(502).json({
    error: err?.message || 'Failed to get response from Gemini AI.',
    code: 'GEMINI_API_ERROR',
  });
}

// ========================
// AUTHENTICATION ENDPOINTS
// ========================
app.post('/api/auth/register', authLimiter, (req, res) => {
  const db = getDb();
  const { name, email, studentId, department, year, password } = req.body || {};

  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanPass = typeof password === 'string' ? password : '';

  if (!cleanName || !cleanEmail || cleanPass.length < 6) {
    return res.status(400).json({
      error: 'Name, valid email, and password (minimum 6 characters) are required.',
    });
  }

  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser = {
    id: `stu-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    studentId: String(studentId || `KIIT-${Date.now().toString().slice(-4)}`).trim(),
    department: String(department || 'School of Computer Engineering (KIIT)').trim(),
    year: String(year || 'B.Tech · 1st Year').trim(),
    role: 'student',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    interests: ['Technology', 'Workshops'],
    emailNotifications: true,
    pushDeadlines: true,
    passwordHash: hashPassword(cleanPass),
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  const token = createSessionToken();
  db.sessions[token] = { userId: newUser.id, createdAt: new Date().toISOString() };
  saveDb();

  res.status(201).json({
    token,
    user: sanitizeUser(newUser),
  });
});

app.post('/api/auth/login', authLimiter, (req, res) => {
  const db = getDb();
  const { email, password, passcode } = req.body || {};

  // Support admin passcode login OR standard email+password login
  if (typeof passcode === 'string' && passcode.trim()) {
    if (passcode.trim() !== ADMIN_PASSCODE) {
      return res.status(401).json({ error: 'Invalid administrator passcode.' });
    }
    const adminUser = db.users.find((u) => u.role === 'admin') || db.users[0];
    const token = createSessionToken();
    db.sessions[token] = { userId: adminUser.id, createdAt: new Date().toISOString() };
    saveDb();
    return res.json({ token, user: sanitizeUser(adminUser) });
  }

  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanPass = typeof password === 'string' ? password : '';
  if (!cleanEmail || !cleanPass) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user || !verifyPassword(cleanPass, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = createSessionToken();
  db.sessions[token] = { userId: user.id, createdAt: new Date().toISOString() };
  saveDb();

  res.json({
    token,
    user: sanitizeUser(user),
  });
});

app.post('/api/auth/logout', (req, res) => {
  const db = getDb();
  if (req.authToken && db.sessions[req.authToken]) {
    delete db.sessions[req.authToken];
    saveDb();
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  res.json({ user: req.user });
});

app.get('/api/auth/session', (req, res) => {
  res.json({
    authenticated: Boolean(req.user),
    user: req.user || null,
    isAdmin: Boolean(req.user && (req.user.role === 'admin' || req.user.role === 'organizer')),
  });
});

// ========================
// CORE & DISCOVERY ENDPOINTS
// ========================
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'campuspulse-api',
    geminiConfigured: isGeminiConfigured(),
  });
});

app.get('/api/ai/status', (_req, res) => {
  res.json({ configured: isGeminiConfigured() });
});

app.get('/api/categories', (_req, res) => {
  const db = getDb();
  res.json({ categories: db.categories });
});

app.get('/api/bootstrap', (req, res) => {
  const db = getDb();
  const userId = req.user?.id || null;
  const isAdmin = isOrganizerOrAdmin(req.user);
  const hydratedAll = hydrateEventsForUser(db, userId);
  const visibleHydrated = hydratedAll.filter((e) => isEventVisible(e));

  res.json({
    events: isAdmin ? hydratedAll : visibleHydrated,
    categories: db.categories,
    notices: db.notices,
    deadlines: deriveDeadlines(visibleHydrated),
    timeline: deriveTimeline(visibleHydrated, userId, db.registrations),
    notifications: db.notifications,
    user: req.user || null,
    recentlyViewedIds: db.recentlyViewedIds || [],
    syncLogs: db.syncLogs || [],
    isAdmin,
    geminiConfigured: isGeminiConfigured(),
  });
});

app.get('/api/events', (req, res) => {
  const db = getDb();
  const userId = req.user?.id || null;
  const isAdmin = isOrganizerOrAdmin(req.user);
  const { q, category, venue, fee, regOpen, upcoming, from, to } = req.query;

  let list = hydrateEventsForUser(db, userId).filter((e) =>
    isAdmin ? e.eventStatus !== 'ARCHIVED' : isEventVisible(e)
  );

  if (q) {
    const term = String(q).trim().toLowerCase();
    list = list.filter(
      (e) =>
        e.title.toLowerCase().includes(term) ||
        (e.description || '').toLowerCase().includes(term) ||
        e.organizer.toLowerCase().includes(term) ||
        e.location.toLowerCase().includes(term)
    );
  }
  if (category && category !== 'All') {
    list = list.filter((e) => e.category === category);
  }
  if (venue && venue !== 'ALL') {
    list = list.filter((e) => e.location === venue);
  }
  if (fee === 'FREE') {
    list = list.filter((e) => e.feeStatus === FEE_STATUS.FREE_CONFIRMED);
  } else if (fee === 'PAID') {
    list = list.filter((e) => e.feeStatus === FEE_STATUS.PAID_CONFIRMED);
  }
  if (regOpen === 'true') {
    list = list.filter((e) => !isRegistrationDeadlinePassed(e));
  }
  if (upcoming === 'true') {
    const now = Date.now();
    list = list.filter((e) => new Date(e.isoDate).getTime() >= now - 86400000);
  }
  if (from) {
    list = list.filter((e) => (e.startDate || '') >= String(from));
  }
  if (to) {
    list = list.filter((e) => (e.startDate || '') <= String(to));
  }

  res.json(list);
});

app.post('/api/events/:id/view', (req, res) => {
  const db = getDb();
  const { id } = req.params;
  const event = db.events.find((e) => e.id === id);
  if (!event || (!isOrganizerOrAdmin(req.user) && !isEventVisibleForUser(db, event, req.user?.id || null))) {
    return res.status(404).json({ error: 'Event not found' });
  }
  const current = Array.isArray(db.recentlyViewedIds) ? db.recentlyViewedIds : [];
  db.recentlyViewedIds = [id, ...current.filter((x) => x !== id)].slice(0, 8);
  saveDb();
  res.json({ recentlyViewedIds: db.recentlyViewedIds });
});

app.post('/api/events/:id/register', requireAuth, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const { id } = req.params;
  const idx = db.events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  if (!isOrganizerOrAdmin(req.user) && !isEventVisibleForUser(db, db.events[idx], userId)) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const event = db.events[idx];
  if (!isOrganizerOrAdmin(req.user) && !isEventVisibleForUser(db, event, userId)) {
    return res.status(404).json({ error: 'Event not found' });
  }
  if (event.eventStatus === 'CANCELLED' || event.eventStatus === 'ARCHIVED') {
    return res.status(400).json({ error: 'This event is no longer accepting registrations.' });
  }
  if (event.registrationUrl && event.registrationUrl.startsWith('http')) {
    return res.status(400).json({
      error: 'Registration is hosted on the official KIIT website. Please use the external registration link.',
      externalUrl: event.registrationUrl,
    });
  }
  if (isRegistrationDeadlinePassed(event)) {
    return res.status(400).json({ error: 'Registration deadline has passed for this event.' });
  }

  const already = db.registrations.find(
    (r) => r.userId === userId && r.eventId === id && r.status === 'CONFIRMED'
  );
  if (already) {
    return res.status(409).json({
      error: 'You are already registered for this event.',
      code: 'DUPLICATE_REGISTRATION',
    });
  }

  if (event.totalSeats && event.registrations >= event.totalSeats) {
    return res.status(400).json({ error: 'Event capacity is full.' });
  }

  db.registrations.push({
    userId,
    eventId: id,
    registeredAt: new Date().toISOString(),
    status: 'CONFIRMED',
  });
  db.events[idx] = { ...event, registrations: event.registrations + 1 };

  addNotificationUnique(db, {
    title: `Registered: ${event.title}`,
    message: `Your seat is confirmed for ${event.date} at ${event.location}.`,
    type: 'registration',
    dedupKey: `reg-${userId}-${id}`,
  });

  saveDb();
  const isSaved = db.savedEvents.some((s) => s.userId === userId && s.eventId === id);
  res.status(201).json({
    event: { ...db.events[idx], registered: true, saved: isSaved },
    notifications: db.notifications,
  });
});

app.delete('/api/events/:id/register', requireAuth, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const { id } = req.params;
  const idx = db.events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  if (!isOrganizerOrAdmin(req.user) && !isEventVisibleForUser(db, db.events[idx], userId)) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const regIdx = db.registrations.findIndex(
    (r) => r.userId === userId && r.eventId === id && r.status === 'CONFIRMED'
  );
  if (regIdx === -1) {
    return res.status(404).json({ error: 'No active registration found for this event.' });
  }

  db.registrations.splice(regIdx, 1);
  const event = db.events[idx];
  db.events[idx] = {
    ...event,
    registrations: Math.max(0, event.registrations - 1),
  };

  addNotificationUnique(db, {
    title: `Registration Cancelled: ${event.title}`,
    message: `Your registration for ${event.title} on ${event.date} was cancelled.`,
    type: 'registration',
    dedupKey: `cancel-${userId}-${id}-${Date.now()}`,
  });

  saveDb();
  const isSaved = db.savedEvents.some((s) => s.userId === userId && s.eventId === id);
  res.json({
    event: { ...db.events[idx], registered: false, saved: isSaved },
    notifications: db.notifications,
  });
});

app.post('/api/events/:id/save', requireAuth, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const { id } = req.params;
  const idx = db.events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  if (!isOrganizerOrAdmin(req.user) && !isEventVisibleForUser(db, db.events[idx], userId)) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const existingIdx = db.savedEvents.findIndex(
    (s) => s.userId === userId && s.eventId === id
  );
  let nextSaved = false;
  if (existingIdx !== -1) {
    db.savedEvents.splice(existingIdx, 1);
    nextSaved = false;
  } else {
    db.savedEvents.push({ userId, eventId: id, savedAt: new Date().toISOString() });
    nextSaved = true;
  }

  saveDb();
  const isRegistered = db.registrations.some(
    (r) => r.userId === userId && r.eventId === id && r.status === 'CONFIRMED'
  );
  res.json({ event: { ...db.events[idx], registered: isRegistered, saved: nextSaved } });
});

app.post('/api/events', requireOrganizer, (req, res) => {
  const db = getDb();
  const {
    title,
    shortDesc,
    description,
    category,
    department,
    date,
    time,
    location,
    organizer,
    totalSeats,
    entryFee,
    feeStatus,
    registrationUrl,
    registrationDeadline,
    eligibility,
    contactInfo,
  } = req.body || {};

  if (!title || !category || !date || !location) {
    return res.status(400).json({
      error: 'title, category, date, and location are required to publish an event.',
    });
  }

  const validFeeStatus = Object.values(FEE_STATUS).includes(feeStatus)
    ? feeStatus
    : FEE_STATUS.FEE_NOT_ANNOUNCED;

  const newEvent = {
    id: `evt-${Date.now()}`,
    title: String(title).trim(),
    shortDesc: String(shortDesc || description || '').trim(),
    description: String(description || shortDesc || '').trim(),
    category: String(category).trim(),
    department: String(department || 'KIIT University').trim(),
    startDate: String(date).trim(),
    endDate: String(date).trim(),
    startTime: String(time || '04:00 PM').trim(),
    endTime: '',
    date: String(date).trim(),
    time: String(time || '04:00 PM – 06:00 PM').trim(),
    isoDate: new Date(Date.now() + 5 * 86400000).toISOString(),
    location: String(location).trim(),
    venue: String(location).trim(),
    organizer: String(organizer || 'KIIT Student Society').trim(),
    organizerEmail: 'events@kiit.ac.in',
    contactInfo: String(contactInfo || 'events@kiit.ac.in').trim(),
    eligibility: String(eligibility || 'All KIIT University students').trim(),
    entryFee:
      validFeeStatus === FEE_STATUS.FREE_CONFIRMED
        ? 'Free (Verified)'
        : String(entryFee || 'Fee not announced').trim(),
    feeStatus: validFeeStatus,
    registrationUrl: String(registrationUrl || '').trim(),
    registrationOpen: true,
    registrations: 0,
    totalSeats: Number(totalSeats) || 200,
    registrationDeadline: String(registrationDeadline || `${String(date).trim()} · 12:00 PM`).trim(),
    image:
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80',
    eventSource: 'CampusPulse Organizer',
    sourceUrl: 'https://kiit.ac.in/events/',
    lastSyncedAt: new Date().toISOString(),
    verificationStatus: 'VERIFIED',
    eventStatus: 'PUBLISHED',
    featured: false,
    trending: true,
    tags: ['Official'],
  };

  db.events.unshift(newEvent);

  addNotificationUnique(db, {
    title: `New Event Published: ${newEvent.title}`,
    message: `${newEvent.date} at ${newEvent.location} · Category: ${newEvent.category}`,
    type: 'announcement',
    dedupKey: `new-evt-${newEvent.id}`,
  });

  saveDb();
  res.status(201).json({ event: newEvent, notifications: db.notifications });
});

app.put('/api/events/:id', requireOrganizer, async (req, res) => {
  const db = getDb();
  const { id } = req.params;
  const idx = db.events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  if (!isOrganizerOrAdmin(req.user) && !isEventVisibleForUser(db, db.events[idx], userId)) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const before = db.events[idx];
  const {
    date,
    time,
    location,
    title,
    shortDesc,
    description,
    category,
    entryFee,
    feeStatus,
    registrationDeadline,
    registrationUrl,
    eventStatus,
  } = req.body || {};

  const after = {
    ...before,
    ...(title ? { title: String(title).trim() } : {}),
    ...(shortDesc ? { shortDesc: String(shortDesc).trim() } : {}),
    ...(description ? { description: String(description).trim() } : {}),
    ...(category ? { category: String(category).trim() } : {}),
    ...(date ? { date: String(date).trim(), startDate: String(date).trim() } : {}),
    ...(time ? { time: String(time).trim() } : {}),
    ...(location ? { location: String(location).trim(), venue: String(location).trim() } : {}),
    ...(registrationDeadline ? { registrationDeadline: String(registrationDeadline).trim() } : {}),
    ...(registrationUrl !== undefined ? { registrationUrl: String(registrationUrl).trim() } : {}),
    ...(entryFee !== undefined ? { entryFee: String(entryFee).trim() } : {}),
    ...(feeStatus && Object.values(FEE_STATUS).includes(feeStatus) ? { feeStatus } : {}),
    ...(eventStatus ? { eventStatus: String(eventStatus).trim() } : {}),
  };

  const changes = [];
  if (before.date !== after.date) changes.push({ field: 'date', from: before.date, to: after.date });
  if (before.time !== after.time) changes.push({ field: 'time', from: before.time, to: after.time });
  if (before.location !== after.location) {
    changes.push({ field: 'venue', from: before.location, to: after.location });
  }

  db.events[idx] = after;

  let changeNotification = null;
  const hasRegisteredStudents = db.registrations.some(
    (r) => r.eventId === id && r.status === 'CONFIRMED'
  );

  if (changes.length > 0 && hasRegisteredStudents) {
    if (isGeminiConfigured()) {
      try {
        const aiAlert = await generateChangeNotification({ before, after, changes });
        changeNotification = addNotificationUnique(db, {
          title: aiAlert.title,
          message: `${aiAlert.message} (${after.registrations} registered students notified)`,
          type: 'change',
          dedupKey: `chg-${id}-${changes.map((c) => `${c.field}:${c.to}`).join('|')}`,
        });
      } catch {
        // Fallback deterministic alert
      }
    }

    if (!changeNotification) {
      const diffSummary = changes.map((c) => `${c.field}: ${c.from} → ${c.to}`).join('; ');
      changeNotification = addNotificationUnique(db, {
        title: `Schedule/Venue Update: ${after.title}`,
        message: `Updated ${diffSummary}. (${after.registrations} registered students notified)`,
        type: 'change',
        dedupKey: `chg-${id}-${diffSummary}`,
      });
    }
  }

  saveDb();
  res.json({ event: after, changes, notification: changeNotification, notifications: db.notifications });
});

app.delete('/api/admin/events/:id', requireOrganizer, (req, res) => {
  const db = getDb();
  const { id } = req.params;
  const mode = req.query.mode === 'hard' ? 'hard' : 'archive';
  const idx = db.events.findIndex((e) => e.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Event not found' });

  const target = db.events[idx];
  if (mode === 'hard') {
    db.events.splice(idx, 1);
    db.registrations = db.registrations.filter((r) => r.eventId !== id);
    db.savedEvents = db.savedEvents.filter((s) => s.eventId !== id);
  } else {
    db.events[idx] = { ...target, eventStatus: 'CANCELLED', registrationOpen: false };
    addNotificationUnique(db, {
      title: `Event Cancelled: ${target.title}`,
      message: `${target.title} scheduled for ${target.date} has been cancelled/archived by the administrator.`,
      type: 'cancelled',
      dedupKey: `cancel-evt-${id}`,
    });
  }

  saveDb();
  res.json({ deletedId: id, mode, events: db.events, notifications: db.notifications });
});

app.post('/api/admin/notices', requireOrganizer, (req, res) => {
  const db = getDb();
  const { title, department, priority, summary } = req.body || {};
  if (!title || !summary) {
    return res.status(400).json({ error: 'Notice title and summary are required.' });
  }
  const notice = {
    id: `not-${Date.now()}`,
    title: String(title).trim(),
    department: String(department || 'KIIT Administration').trim(),
    publishedDate: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    priority: ['High', 'Medium', 'Low'].includes(priority) ? priority : 'Medium',
    summary: String(summary).trim(),
    fullText: String(summary).trim(),
  };
  db.notices.unshift(notice);
  saveDb();
  res.status(201).json({ notice, notices: db.notices });
});

app.post('/api/admin/categories', requireOrganizer, (req, res) => {
  const db = getDb();
  const { title, subtitle } = req.body || {};
  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Category title is required.' });
  }
  const cleanTitle = String(title).trim();
  if (db.categories.some((c) => c.id.toLowerCase() === cleanTitle.toLowerCase())) {
    return res.status(409).json({ error: 'Category already exists.' });
  }
  const cat = {
    id: cleanTitle,
    title: cleanTitle,
    subtitle: String(subtitle || 'Campus Activities').trim(),
    count: 0,
    image:
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=500&q=80',
  };
  db.categories.push(cat);
  saveDb();
  res.status(201).json({ category: cat, categories: db.categories });
});

app.delete('/api/admin/categories/:id', requireOrganizer, (req, res) => {
  const db = getDb();
  const target = decodeURIComponent(req.params.id);
  db.categories = db.categories.filter((c) => c.id !== target);
  saveDb();
  res.json({ categories: db.categories });
});

app.post('/api/notifications/read-all', (_req, res) => {
  const db = getDb();
  db.notifications = db.notifications.map((n) => ({ ...n, unread: false }));
  saveDb();
  res.json({ notifications: db.notifications });
});

app.post('/api/notifications/:id/read', (req, res) => {
  const db = getDb();
  const { id } = req.params;
  db.notifications = db.notifications.map((n) =>
    n.id === id ? { ...n, unread: false } : n
  );
  saveDb();
  res.json({ notifications: db.notifications });
});

app.put('/api/profile', requireAuth, (req, res) => {
  const db = getDb();
  const idx = db.users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });

  const allowed = [
    'name',
    'interests',
    'emailNotifications',
    'pushDeadlines',
    'department',
    'year',
  ];
  const updates = {};
  for (const key of allowed) {
    if (req.body && req.body[key] !== undefined) {
      updates[key] = req.body[key];
    }
  }
  db.users[idx] = { ...db.users[idx], ...updates };
  saveDb();
  res.json({ profile: sanitizeUser(db.users[idx]) });
});

// ========================
// ADMIN & KIIT SYNC ENDPOINTS
// ========================
app.get('/api/admin/sync-logs', requireOrganizer, (_req, res) => {
  const db = getDb();
  res.json({ syncLogs: db.syncLogs || [] });
});

app.post('/api/admin/sync', requireOrganizer, async (req, res) => {
  try {
    const log = await syncKiitEvents({ triggeredBy: 'admin_manual' });
    const db = getDb();
    res.json({
      log,
      events: hydrateEventsForUser(db, req.user.id),
      syncLogs: db.syncLogs,
      notifications: db.notifications,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'KIIT sync failed' });
  }
});

app.post('/api/admin/events/:id/approve', requireOrganizer, (req, res) => {
  const db = getDb();
  const idx = db.events.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Event not found' });
  db.events[idx] = {
    ...db.events[idx],
    verificationStatus: 'VERIFIED',
    eventStatus: 'PUBLISHED',
  };
  saveDb();
  res.json({ event: db.events[idx] });
});

app.post('/api/admin/events/:id/reject', requireOrganizer, (req, res) => {
  const db = getDb();
  const idx = db.events.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Event not found' });
  db.events[idx] = {
    ...db.events[idx],
    verificationStatus: 'REJECTED',
    eventStatus: 'UNPUBLISHED',
  };
  saveDb();
  res.json({ event: db.events[idx] });
});

app.post('/api/admin/events/:id/publish', requireOrganizer, (req, res) => {
  const db = getDb();
  const idx = db.events.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Event not found' });
  db.events[idx] = { ...db.events[idx], eventStatus: 'PUBLISHED' };
  saveDb();
  res.json({ event: db.events[idx] });
});

app.post('/api/admin/events/:id/unpublish', requireOrganizer, (req, res) => {
  const db = getDb();
  const idx = db.events.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Event not found' });
  db.events[idx] = { ...db.events[idx], eventStatus: 'UNPUBLISHED' };
  saveDb();
  res.json({ event: db.events[idx] });
});

app.put('/api/admin/events/:id/verify-fee', requireOrganizer, (req, res) => {
  const db = getDb();
  const idx = db.events.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Event not found' });
  const { feeStatus, entryFee } = req.body || {};
  if (!Object.values(FEE_STATUS).includes(feeStatus)) {
    return res.status(400).json({ error: 'Invalid feeStatus value' });
  }
  db.events[idx] = {
    ...db.events[idx],
    feeStatus,
    entryFee:
      feeStatus === FEE_STATUS.FREE_CONFIRMED
        ? 'Free (Verified)'
        : feeStatus === FEE_STATUS.FEE_NOT_ANNOUNCED
        ? 'Fee not announced'
        : String(entryFee || db.events[idx].entryFee),
  };
  saveDb();
  res.json({ event: db.events[idx] });
});

// ========================
// GEMINI AI ENDPOINTS
// ========================
app.use('/api/ai', aiLimiter);

app.post('/api/ai/assistant', async (req, res) => {
  const db = getDb();
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  if (!question || question.length > 500) {
    return res.status(400).json({
      error: 'Please enter a valid question (1–500 characters).',
    });
  }
  const visibleEvents = isOrganizerOrAdmin(req.user)
    ? db.events
    : db.events.filter((e) => isEventVisibleForUser(db, e, req.user?.id || null));
  try {
    const result = await askCampusAssistant({
      question,
      events: visibleEvents,
      notices: db.notices,
      deadlines: deriveDeadlines(visibleEvents),
      profile: req.user || db.users[0],
    });
    res.json(result);
  } catch (err) {
    handleAiError(res, err);
  }
});

app.post('/api/ai/discover', async (req, res) => {
  const db = getDb();
  const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  if (!query || query.length > 300) {
    return res.status(400).json({
      error: 'Please enter a valid discovery query (1–300 characters).',
    });
  }
  const visibleEvents = isOrganizerOrAdmin(req.user)
    ? db.events
    : db.events.filter((e) => isEventVisibleForUser(db, e, req.user?.id || null));
  try {
    const result = await discoverEventsNL({ query, events: visibleEvents });
    res.json(result);
  } catch (err) {
    handleAiError(res, err);
  }
});

app.get('/api/ai/recommendations', async (req, res) => {
  const db = getDb();
  const hydrated = hydrateEventsForUser(db, req.user?.id || null);
  const visibleHydrated = isOrganizerOrAdmin(req.user)
    ? hydrated
    : hydrated.filter((e) => isEventVisible(e));
  try {
    const result = await recommendEvents({
      events: visibleHydrated,
      profile: req.user || db.users[0],
    });
    res.json(result);
  } catch (err) {
    handleAiError(res, err);
  }
});

app.get('/api/ai/events/:id/summary', async (req, res) => {
  const db = getDb();
  const event = db.events.find((e) => e.id === req.params.id);
  if (!event || (!isOrganizerOrAdmin(req.user) && !isEventVisibleForUser(db, event, req.user?.id || null))) {
    return res.status(404).json({ error: 'Event not found' });
  }
  try {
    const summary = await summarizeEvent({ event });
    res.json({ eventId: event.id, ...summary });
  } catch (err) {
    handleAiError(res, err);
  }
});

async function runSmartRemindersJob() {
  if (!isGeminiConfigured()) return [];
  const db = getDb();
  const publishedEvents = db.events.filter((e) => e.eventStatus === 'PUBLISHED');
  const { reminders } = await generateSmartReminders({
    events: publishedEvents,
    deadlines: deriveDeadlines(publishedEvents),
    profile: db.users[0],
  });
  const created = [];
  for (const r of reminders) {
    const item = addNotificationUnique(db, {
      title: r.title,
      message: r.message,
      type: 'reminder',
      dedupKey: `ai-rem-${r.title}`.toLowerCase(),
    });
    if (item) created.push(item);
  }
  if (created.length > 0) saveDb();
  return created;
}

app.post('/api/ai/reminders/run', async (_req, res) => {
  const db = getDb();
  try {
    const created = await runSmartRemindersJob();
    res.json({ created, notifications: db.notifications });
  } catch (err) {
    handleAiError(res, err);
  }
});

app.post('/api/ai/organizer/generate', requireOrganizer, async (req, res) => {
  const { title, category, date, time, location, audience, organizer } = req.body || {};
  if (!title || !category || !date || !location) {
    return res.status(400).json({
      error: 'title, category, date, and location are required to generate event copy.',
    });
  }
  try {
    const draft = await generateEventCopy({
      title: String(title).trim(),
      category: String(category).trim(),
      date: String(date).trim(),
      time: String(time || '04:00 PM').trim(),
      location: String(location).trim(),
      audience: String(audience || 'All KIIT University students').trim(),
      organizer: String(organizer || 'KIIT Student Society').trim(),
    });
    res.json({ draft, requiresApproval: true });
  } catch (err) {
    handleAiError(res, err);
  }
});

if (!IS_LAMBDA) {
  setInterval(() => {
    if (isGeminiConfigured()) {
      runSmartRemindersJob().catch((err) =>
        console.error('[Scheduled Reminder Job Error]', err?.message || err)
      );
    }
  }, 15 * 60 * 1000);

  setInterval(() => {
    syncKiitEvents({ triggeredBy: 'scheduled_6h' }).catch((err) =>
      console.error('[Scheduled KIIT Sync Error]', err?.message || err)
    );
  }, 6 * 60 * 60 * 1000);

  app.listen(PORT, '127.0.0.1', () => {
    console.log(
      `CampusPulse API running on http://127.0.0.1:${PORT} (Gemini configured: ${isGeminiConfigured()})`
    );
    const db = getDb();
    if (db.events.length === 0) {
      syncKiitEvents({ triggeredBy: 'startup' }).catch((err) =>
        console.error('[Startup KIIT Sync Error]', err?.message || err)
      );
    }
  });
}

export default app;
