import express from 'express';
import cors from 'cors';
import { INITIAL_EVENTS } from '../src/data/events.js';
import {
  INITIAL_NOTICES,
  INITIAL_DEADLINES,
  INITIAL_TIMELINE,
  INITIAL_NOTIFICATIONS,
} from '../src/data/notices.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// In-memory store seeded with realistic campus data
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
  avatar:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  interests: ['Technology', 'Workshops', 'Entrepreneurship', 'Music and Entertainment'],
  emailNotifications: true,
  pushDeadlines: true,
};

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'campuspulse-api' });
});

app.get('/api/bootstrap', (_req, res) => {
  res.json({
    events,
    notices,
    deadlines,
    timeline,
    notifications,
    profile,
  });
});

app.get('/api/events', (_req, res) => {
  res.json(events);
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
  profile = { ...profile, ...req.body };
  res.json({ profile });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`CampusPulse API running on http://127.0.0.1:${PORT}`);
});
