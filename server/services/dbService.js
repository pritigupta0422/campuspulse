import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { INITIAL_EVENTS } from '../../src/data/events.js';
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
  return {
    events: INITIAL_EVENTS.map((e) => ({ ...e })),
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
