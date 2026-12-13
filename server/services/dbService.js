import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { INITIAL_EVENTS, CATEGORIES } from '../../src/data/events.js';
import {
  INITIAL_NOTICES,
  INITIAL_DEADLINES,
  INITIAL_TIMELINE,
  INITIAL_NOTIFICATIONS,
} from '../../src/data/notices.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const DEFAULT_PROFILE = {
  id: '23051042',
  name: 'Aarav Sharma',
  email: '23051042@kiit.ac.in',
  studentId: 'Roll: 23051042',
  department: 'School of Computer Engineering (KIIT)',
  year: 'B.Tech CSE · 3rd Year',
  role: 'student',
  avatar:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  interests: ['Technology', 'Workshops', 'Entrepreneurship', 'Cultural'],
  emailNotifications: true,
  pushDeadlines: true,
};

function createInitialDb() {
  const events = INITIAL_EVENTS.map((e) => ({ ...e }));
  const userId = DEFAULT_PROFILE.id;

  return {
    events,
    categories: CATEGORIES.map((c) => ({ ...c })),
    registrations: events
      .filter((e) => e.registered)
      .map((e) => ({
        userId,
        eventId: e.id,
        registeredAt: '2026-12-12T10:00:00+05:30',
        status: 'CONFIRMED',
      })),
    savedEvents: events
      .filter((e) => e.saved)
      .map((e) => ({
        userId,
        eventId: e.id,
        savedAt: '2026-12-12T10:00:00+05:30',
      })),
    notices: INITIAL_NOTICES.map((n) => ({ ...n })),
    deadlines: INITIAL_DEADLINES.map((d) => ({ ...d })),
    timeline: INITIAL_TIMELINE.map((t) => ({ ...t })),
    notifications: INITIAL_NOTIFICATIONS.map((n) => ({ ...n })),
    profile: { ...DEFAULT_PROFILE },
    recentlyViewedIds: ['evt-1'],
    syncLogs: [],
  };
}

let db = null;

export function loadDb() {
  if (db) return db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      db = JSON.parse(raw);
      // Ensure new relational collections exist on older db.json files
      if (!Array.isArray(db.categories)) db.categories = CATEGORIES.map((c) => ({ ...c }));
      if (!Array.isArray(db.registrations)) {
        const uid = db.profile?.id || DEFAULT_PROFILE.id;
        db.registrations = (db.events || [])
          .filter((e) => e.registered)
          .map((e) => ({ userId: uid, eventId: e.id, registeredAt: new Date().toISOString(), status: 'CONFIRMED' }));
      }
      if (!Array.isArray(db.savedEvents)) {
        const uid = db.profile?.id || DEFAULT_PROFILE.id;
        db.savedEvents = (db.events || [])
          .filter((e) => e.saved)
          .map((e) => ({ userId: uid, eventId: e.id, savedAt: new Date().toISOString() }));
      }
      if (!db.profile.id) db.profile.id = DEFAULT_PROFILE.id;
      return db;
    }
  } catch (err) {
    console.error('[DB Load Error] Falling back to seed data:', err.message);
  }
  db = createInitialDb();
  saveDb();
  return db;
}

export function saveDb() {
  if (!db) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DB Save Error]:', err.message);
  }
}

export function getDb() {
  return loadDb();
}

// Helper to add a notification without creating duplicates
export function addNotificationUnique(dbRef, { title, message, type = 'info', dedupKey = null }) {
  const key = dedupKey || `${title}::${message}`.toLowerCase();
  const exists = dbRef.notifications.some(
    (n) => (n.dedupKey && n.dedupKey === key) || `${n.title}::${n.message}`.toLowerCase() === key
  );
  if (exists) return null;

  const item = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title,
    message,
    time: 'Just now',
    unread: true,
    type,
    dedupKey: key,
  };
  dbRef.notifications.unshift(item);
  dbRef.notifications = dbRef.notifications.slice(0, 30);
  return item;
}
