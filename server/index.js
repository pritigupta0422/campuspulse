import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { getDb, saveDb } from './services/dbService.js';
import { syncKiitEvents } from './services/kiitSyncService.js';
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

app.use(cors());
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

function requireOrganizer(req, res, next) {
  const db = getDb();
  const roleHeader = req.headers['x-campus-role'];
  const effectiveRole = roleHeader || db.profile.role;
  if (effectiveRole !== 'organizer' && effectiveRole !== 'admin') {
    return res.status(403).json({
      error: 'Administrator or Organizer permission required for this action.',
      code: 'FORBIDDEN',
    });
  }
  next();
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

app.get('/api/bootstrap', (_req, res) => {
  const db = getDb();
  res.json({
    events: db.events,
    notices: db.notices,
    deadlines: db.deadlines,
    timeline: db.timeline,
    notifications: db.notifications,
    profile: db.profile,
    recentlyViewedIds: db.recentlyViewedIds || [],
    syncLogs: db.syncLogs || [],
    geminiConfigured: isGeminiConfigured(),
  });
});

app.get('/api/events', (_req, res) => {
  const db = getDb();
  res.json(db.events);
});

// Track recently viewed events
app.post('/api/events/:id/view', (req, res) => {
  const db = getDb();
  const { id } = req.params;
  if (!db.events.some((e) => e.id === id)) {
    return res.status(404).json({ error: 'Event not found' });
  }
  const current = Array.isArray(db.recentlyViewedIds) ? db.recentlyViewedIds : [];
  db.recentlyViewedIds = [id, ...current.filter((x) => x !== id)].slice(0, 8);
  saveDb();
  res.json({ recentlyViewedIds: db.recentlyViewedIds });
});

// Create & publish new event (Organizer/Admin only)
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
    registrations: 1,
    totalSeats: Number(totalSeats) || 200,
    registrationDeadline: `${String(date).trim()} · 12:00 PM`,
    image:
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80',
    eventSource: 'CampusPulse Organizer',
    sourceUrl: 'https://kiit.ac.in/events/',
    lastSyncedAt: new Date().toISOString(),
    verificationStatus: 'VERIFIED',
    eventStatus: 'PUBLISHED',
    featured: false,
    trending: true,
    registered: false,
    saved: false,
    tags: ['Organizer Published'],
  };

  db.events.unshift(newEvent);
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    title: `New Event Published: ${newEvent.title}`,
    message: `${newEvent.date} at ${newEvent.location} · Organized by ${newEvent.organizer}`,
    time: 'Just now',
    unread: true,
    type: 'announcement',
  });
  saveDb();

  res.status(201).json({ event: newEvent, notifications: db.notifications });
});

// Update event & detect changes for registered students (Organizer/Admin only)
app.put('/api/events/:id', requireOrganizer, async (req, res) => {
  const db = getDb();
  const { id } = req.params;
  const idx = db.events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const before = db.events[idx];
  const { date, time, location, title, shortDesc, description, entryFee, feeStatus, registrationDeadline } =
    req.body || {};

  const after = {
    ...before,
    ...(title ? { title: String(title).trim() } : {}),
    ...(shortDesc ? { shortDesc: String(shortDesc).trim() } : {}),
    ...(description ? { description: String(description).trim() } : {}),
    ...(date ? { date: String(date).trim(), startDate: String(date).trim() } : {}),
    ...(time ? { time: String(time).trim() } : {}),
    ...(location ? { location: String(location).trim(), venue: String(location).trim() } : {}),
    ...(registrationDeadline ? { registrationDeadline: String(registrationDeadline).trim() } : {}),
    ...(entryFee !== undefined ? { entryFee: String(entryFee).trim() } : {}),
    ...(feeStatus && Object.values(FEE_STATUS).includes(feeStatus) ? { feeStatus } : {}),
  };

  const changes = [];
  if (before.date !== after.date) changes.push({ field: 'date', from: before.date, to: after.date });
  if (before.time !== after.time) changes.push({ field: 'time', from: before.time, to: after.time });
  if (before.location !== after.location) {
    changes.push({ field: 'venue', from: before.location, to: after.location });
  }

  db.events[idx] = after;

  let changeNotification = null;
  if (changes.length > 0 && after.registered) {
    if (isGeminiConfigured()) {
      try {
        const aiAlert = await generateChangeNotification({ before, after, changes });
        changeNotification = {
          id: `notif-chg-${Date.now()}`,
          title: aiAlert.title,
          message: `${aiAlert.message} (${after.registrations} registered students notified)`,
          time: 'Just now',
          unread: true,
          type: 'change',
        };
      } catch {
        // Fallback deterministic alert
      }
    }

    if (!changeNotification) {
      const diffSummary = changes.map((c) => `${c.field}: ${c.from} → ${c.to}`).join('; ');
      changeNotification = {
        id: `notif-chg-${Date.now()}`,
        title: `Schedule/Venue Update: ${after.title}`,
        message: `Updated ${diffSummary}. (${after.registrations} registered students notified)`,
        time: 'Just now',
        unread: true,
        type: 'change',
      };
    }

    db.notifications.unshift(changeNotification);
  }

  saveDb();
  res.json({ event: after, changes, notification: changeNotification, notifications: db.notifications });
});

app.post('/api/events/:id/register', (req, res) => {
  const db = getDb();
  const { id } = req.params;
  const idx = db.events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  const event = db.events[idx];
  const nextRegistered = !event.registered;
  const nextCount = nextRegistered
    ? event.registrations + 1
    : Math.max(0, event.registrations - 1);

  db.events[idx] = {
    ...event,
    registered: nextRegistered,
    registrations: nextCount,
  };

  if (nextRegistered) {
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      title: `Registered: ${event.title}`,
      message: `Your seat is confirmed for ${event.date} at ${event.location}.`,
      time: 'Just now',
      unread: true,
    });
  }

  saveDb();
  res.json({ event: db.events[idx], notifications: db.notifications });
});

app.post('/api/events/:id/save', (req, res) => {
  const db = getDb();
  const { id } = req.params;
  const idx = db.events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  db.events[idx] = {
    ...db.events[idx],
    saved: !db.events[idx].saved,
  };
  saveDb();
  res.json({ event: db.events[idx] });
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

app.put('/api/profile', (req, res) => {
  const db = getDb();
  const allowed = [
    'name',
    'email',
    'interests',
    'emailNotifications',
    'pushDeadlines',
    'role',
    'department',
    'year',
  ];
  const updates = {};
  for (const key of allowed) {
    if (req.body && req.body[key] !== undefined) {
      updates[key] = req.body[key];
    }
  }
  db.profile = { ...db.profile, ...updates };
  saveDb();
  res.json({ profile: db.profile });
});

// ========================
// ADMIN & KIIT SYNC ENDPOINTS
// ========================
app.get('/api/admin/sync-logs', requireOrganizer, (_req, res) => {
  const db = getDb();
  res.json({ syncLogs: db.syncLogs || [] });
});

app.post('/api/admin/sync', requireOrganizer, async (_req, res) => {
  try {
    const log = await syncKiitEvents({ triggeredBy: 'admin_manual' });
    const db = getDb();
    res.json({
      log,
      events: db.events,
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
  try {
    const result = await askCampusAssistant({
      question,
      events: db.events,
      notices: db.notices,
      deadlines: db.deadlines,
      profile: db.profile,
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
  try {
    const result = await discoverEventsNL({ query, events: db.events });
    res.json(result);
  } catch (err) {
    handleAiError(res, err);
  }
});

app.get('/api/ai/recommendations', async (_req, res) => {
  const db = getDb();
  try {
    const result = await recommendEvents({ events: db.events, profile: db.profile });
    res.json(result);
  } catch (err) {
    handleAiError(res, err);
  }
});

app.get('/api/ai/events/:id/summary', async (req, res) => {
  const db = getDb();
  const event = db.events.find((e) => e.id === req.params.id);
  if (!event) {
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
  const { reminders } = await generateSmartReminders({
    events: db.events,
    deadlines: db.deadlines,
    profile: db.profile,
  });
  const created = reminders.map((r, i) => ({
    id: `notif-ai-rem-${Date.now()}-${i}`,
    title: r.title,
    message: r.message,
    time: 'AI Reminder · Just now',
    unread: true,
    type: 'reminder',
  }));
  if (created.length > 0) {
    db.notifications = [...created, ...db.notifications].slice(0, 25);
    saveDb();
  }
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

// Scheduled background reminder job (every 15 minutes)
setInterval(() => {
  if (isGeminiConfigured()) {
    runSmartRemindersJob().catch((err) =>
      console.error('[Scheduled Reminder Job Error]', err?.message || err)
    );
  }
}, 15 * 60 * 1000);

// Scheduled KIIT official event sync job (every 6 hours)
setInterval(() => {
  syncKiitEvents({ triggeredBy: 'scheduled_6h' }).catch((err) =>
    console.error('[Scheduled KIIT Sync Error]', err?.message || err)
  );
}, 6 * 60 * 60 * 1000);

app.listen(PORT, '127.0.0.1', () => {
  console.log(
    `CampusPulse API running on http://127.0.0.1:${PORT} (Gemini configured: ${isGeminiConfigured()})`
  );
});
