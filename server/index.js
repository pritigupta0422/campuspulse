import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { INITIAL_EVENTS } from '../src/data/events.js';
import {
  INITIAL_NOTICES,
  INITIAL_DEADLINES,
  INITIAL_TIMELINE,
  INITIAL_NOTIFICATIONS,
} from '../src/data/notices.js';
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

// Rate limiter for AI endpoints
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

// In-memory store seeded with realistic KIIT University campus data
let events = INITIAL_EVENTS.map((e) => ({ ...e }));
let notices = INITIAL_NOTICES.map((n) => ({ ...n }));
let deadlines = INITIAL_DEADLINES.map((d) => ({ ...d }));
let timeline = INITIAL_TIMELINE.map((t) => ({ ...t }));
let notifications = INITIAL_NOTIFICATIONS.map((n) => ({ ...n }));
let profile = {
  name: 'Aarav Sharma',
  email: '23051042@kiit.ac.in',
  studentId: 'Roll: 23051042',
  department: 'School of Computer Engineering (KIIT)',
  year: 'B.Tech CSE · 3rd Year',
  role: 'student', // 'student' | 'organizer'
  avatar:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  interests: ['Technology', 'Workshops', 'Entrepreneurship', 'Music and Entertainment'],
  emailNotifications: true,
  pushDeadlines: true,
};

// Permission middleware for Organizer/Admin routes
function requireOrganizer(req, res, next) {
  const roleHeader = req.headers['x-campus-role'];
  const effectiveRole = roleHeader || profile.role;
  if (effectiveRole !== 'organizer' && effectiveRole !== 'admin') {
    return res.status(403).json({
      error: 'Organizer or Administrator permission required for this action.',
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

// Health & AI Status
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
  res.json({
    events,
    notices,
    deadlines,
    timeline,
    notifications,
    profile,
    geminiConfigured: isGeminiConfigured(),
  });
});

app.get('/api/events', (_req, res) => {
  res.json(events);
});

// Create & publish new event (Organizer only — after approval)
app.post('/api/events', requireOrganizer, (req, res) => {
  const { title, shortDesc, description, category, date, time, location, organizer, totalSeats } =
    req.body || {};

  if (!title || !category || !date || !location) {
    return res.status(400).json({
      error: 'title, category, date, and location are required to publish an event.',
    });
  }

  const newEvent = {
    id: `evt-${Date.now()}`,
    title: String(title).trim(),
    shortDesc: String(shortDesc || description || '').trim(),
    description: String(description || shortDesc || '').trim(),
    category: String(category).trim(),
    date: String(date).trim(),
    time: String(time || '04:00 PM – 06:00 PM').trim(),
    isoDate: new Date(Date.now() + 5 * 86400000).toISOString(),
    location: String(location).trim(),
    organizer: String(organizer || 'KIIT Student Society').trim(),
    organizerEmail: 'events@kiit.ac.in',
    registrations: 1,
    totalSeats: Number(totalSeats) || 200,
    registrationDeadline: `${String(date).trim()} · 12:00 PM`,
    image:
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80',
    featured: false,
    trending: true,
    registered: false,
    saved: false,
    tags: ['Organizer Published'],
  };

  events.unshift(newEvent);
  notifications.unshift({
    id: `notif-${Date.now()}`,
    title: `New Event Published: ${newEvent.title}`,
    message: `${newEvent.date} at ${newEvent.location} · Organized by ${newEvent.organizer}`,
    time: 'Just now',
    unread: true,
    type: 'announcement',
  });

  res.status(201).json({ event: newEvent, notifications });
});

// Update event & run AI Event Change Detection for registered students (Organizer only)
app.put('/api/events/:id', requireOrganizer, async (req, res) => {
  const { id } = req.params;
  const idx = events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const before = events[idx];
  const { date, time, location, title, shortDesc, description } = req.body || {};

  const after = {
    ...before,
    ...(title ? { title: String(title).trim() } : {}),
    ...(shortDesc ? { shortDesc: String(shortDesc).trim() } : {}),
    ...(description ? { description: String(description).trim() } : {}),
    ...(date ? { date: String(date).trim() } : {}),
    ...(time ? { time: String(time).trim() } : {}),
    ...(location ? { location: String(location).trim() } : {}),
  };

  const changes = [];
  if (before.date !== after.date) changes.push({ field: 'date', from: before.date, to: after.date });
  if (before.time !== after.time) changes.push({ field: 'time', from: before.time, to: after.time });
  if (before.location !== after.location) {
    changes.push({ field: 'venue', from: before.location, to: after.location });
  }

  events[idx] = after;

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
        // Fallback deterministic alert if Gemini call fails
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

    notifications.unshift(changeNotification);
  }

  res.json({ event: after, changes, notification: changeNotification, notifications });
});

app.post('/api/events/:id/register', (req, res) => {
  const { id } = req.params;
  const idx = events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  const event = events[idx];
  const nextRegistered = !event.registered;
  const nextCount = nextRegistered
    ? event.registrations + 1
    : Math.max(0, event.registrations - 1);

  events[idx] = {
    ...event,
    registered: nextRegistered,
    registrations: nextCount,
  };

  if (nextRegistered) {
    notifications.unshift({
      id: `notif-${Date.now()}`,
      title: `Registered: ${event.title}`,
      message: `Your seat is confirmed for ${event.date} at ${event.location}.`,
      time: 'Just now',
      unread: true,
    });
  }

  res.json({ event: events[idx], notifications });
});

app.post('/api/events/:id/save', (req, res) => {
  const { id } = req.params;
  const idx = events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  events[idx] = {
    ...events[idx],
    saved: !events[idx].saved,
  };
  res.json({ event: events[idx] });
});

app.post('/api/notifications/read-all', (_req, res) => {
  notifications = notifications.map((n) => ({ ...n, unread: false }));
  res.json({ notifications });
});

app.post('/api/notifications/:id/read', (req, res) => {
  const { id } = req.params;
  notifications = notifications.map((n) =>
    n.id === id ? { ...n, unread: false } : n
  );
  res.json({ notifications });
});

app.put('/api/profile', (req, res) => {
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
  profile = { ...profile, ...updates };
  res.json({ profile });
});

// ========================
// GEMINI AI ENDPOINTS
// ========================
app.use('/api/ai', aiLimiter);

// 1. AI Campus Assistant
app.post('/api/ai/assistant', async (req, res) => {
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  if (!question || question.length > 500) {
    return res.status(400).json({
      error: 'Please enter a valid question (1–500 characters).',
    });
  }
  try {
    const result = await askCampusAssistant({
      question,
      events,
      notices,
      deadlines,
      profile,
    });
    res.json(result);
  } catch (err) {
    handleAiError(res, err);
  }
});

// 2. AI Natural Language Event Discovery
app.post('/api/ai/discover', async (req, res) => {
  const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  if (!query || query.length > 300) {
    return res.status(400).json({
      error: 'Please enter a valid discovery query (1–300 characters).',
    });
  }
  try {
    const result = await discoverEventsNL({ query, events });
    res.json(result);
  } catch (err) {
    handleAiError(res, err);
  }
});

// 3. AI Personalized Event Recommendations
app.get('/api/ai/recommendations', async (_req, res) => {
  try {
    const result = await recommendEvents({ events, profile });
    res.json(result);
  } catch (err) {
    handleAiError(res, err);
  }
});

// 4. AI Event Summarizer
app.get('/api/ai/events/:id/summary', async (req, res) => {
  const event = events.find((e) => e.id === req.params.id);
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

// 5. Smart Event Reminders (scheduled job + manual trigger)
async function runSmartRemindersJob() {
  if (!isGeminiConfigured()) return [];
  const { reminders } = await generateSmartReminders({ events, deadlines, profile });
  const created = reminders.map((r, i) => ({
    id: `notif-ai-rem-${Date.now()}-${i}`,
    title: r.title,
    message: r.message,
    time: 'AI Reminder · Just now',
    unread: true,
    type: 'reminder',
  }));
  if (created.length > 0) {
    notifications = [...created, ...notifications].slice(0, 25);
  }
  return created;
}

app.post('/api/ai/reminders/run', async (_req, res) => {
  try {
    const created = await runSmartRemindersJob();
    res.json({ created, notifications });
  } catch (err) {
    handleAiError(res, err);
  }
});

// 7. Organizer AI Event Description Generator (Organizer only)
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

// Scheduled background reminder job (every 15 minutes when GEMINI_API_KEY is set)
setInterval(() => {
  if (isGeminiConfigured()) {
    runSmartRemindersJob().catch((err) =>
      console.error('[Scheduled Reminder Job Error]', err?.message || err)
    );
  }
}, 15 * 60 * 1000);

app.listen(PORT, '127.0.0.1', () => {
  console.log(
    `CampusPulse API running on http://127.0.0.1:${PORT} (Gemini configured: ${isGeminiConfigured()})`
  );
});
