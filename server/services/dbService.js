import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { CATEGORIES } from '../../src/data/events.js';
import { hashPassword } from './authService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.AWS_LAMBDA_FUNCTION_NAME
  ? '/tmp/data'
  : path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSCODE || 'KIIT-ADMIN-2026';

function createInitialUsers() {
  return [
    {
      id: 'admin-kiit',
      name: 'KIIT Campus Administrator',
      email: 'admin@kiit.ac.in',
      studentId: 'ADMIN-KIIT',
      department: 'KIIT Student Affairs',
      year: 'Staff',
      role: 'admin',
      avatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      interests: ['Technology', 'Workshops', 'Entrepreneurship', 'Cultural'],
      emailNotifications: true,
      pushDeadlines: true,
      passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD),
      createdAt: new Date().toISOString(),
    },
  ];
}

function createInitialDb() {
  return {
    users: createInitialUsers(),
    sessions: {}, // token -> { userId, createdAt }
    events: [],
    categories: CATEGORIES.map((c) => ({ ...c })),
    registrations: [],
    savedEvents: [],
    notices: [],
    notifications: [],
    recentlyViewedIds: [],
    syncLogs: [],
  };
}

let db = null;

export function resetDbCache() {
  db = null;
}

export function loadDb() {
  if (db) return db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      db = JSON.parse(raw);
      if (!Array.isArray(db.users) || db.users.length === 0) {
        db.users = createInitialUsers();
      }
      if (!db.sessions || typeof db.sessions !== 'object') db.sessions = {};
      if (!Array.isArray(db.categories)) db.categories = CATEGORIES.map((c) => ({ ...c }));
      if (!Array.isArray(db.registrations)) db.registrations = [];
      if (!Array.isArray(db.savedEvents)) db.savedEvents = [];
      if (!Array.isArray(db.notices)) db.notices = [];
      if (!Array.isArray(db.notifications)) db.notifications = [];
      if (!Array.isArray(db.recentlyViewedIds)) db.recentlyViewedIds = [];
      if (!Array.isArray(db.syncLogs)) db.syncLogs = [];
      return db;
    }
  } catch (err) {
    console.error('[DB Load Error] Initializing clean store:', err.message);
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
