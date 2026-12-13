import * as cheerio from 'cheerio';
import { getDb, saveDb } from './dbService.js';
import { FEE_STATUS } from '../../src/data/events.js';

const KIIT_SOURCES = {
  robots: 'https://kiit.ac.in/robots.txt',
  tribeApi: 'https://kiit.ac.in/wp-json/tribe/events/v1/events',
  rssFeed: 'https://kiit.ac.in/events/feed/',
  icalFeed: 'https://kiit.ac.in/events/?ical=1',
  htmlPages: [
    'https://kiit.ac.in/events/',
    'https://kiit.ac.in/events/month/',
    'https://kiit.ac.in/events/category/kiit-events/',
  ],
};

const USER_AGENT = 'CampusPulse-KIIT-EventSync/1.0 (+https://kiit.ac.in)';

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function politeFetch(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json, application/rss+xml, text/html, text/plain;q=0.9',
      },
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

function detectFeeStatus(text) {
  const lower = (text || '').toLowerCase();
  if (/(free entry|entry free|no registration fee|free of cost|free for all|free registration)/i.test(lower)) {
    return { feeStatus: FEE_STATUS.FREE_CONFIRMED, entryFee: 'Free (Verified from source)' };
  }
  const paidMatch = lower.match(/(?:rs\.?|₹|inr)\s*[\d,]+/i);
  if (paidMatch || /registration fee|paid entry/i.test(lower)) {
    return {
      feeStatus: FEE_STATUS.PAID_CONFIRMED,
      entryFee: paidMatch ? paidMatch[0].toUpperCase() : 'Paid (See official source)',
    };
  }
  return { feeStatus: FEE_STATUS.FEE_NOT_ANNOUNCED, entryFee: 'Fee not announced' };
}

function inferCategory(text) {
  const lower = (text || '').toLowerCase();
  if (/hackathon|coding|ai|tech|cyber|cloud|robotics/i.test(lower)) return 'Technology';
  if (/workshop|bootcamp|hands-on|training/i.test(lower)) return 'Workshops';
  if (/seminar|symposium|lecture|conclave|conference/i.test(lower)) return 'Seminars';
  if (/competition|contest|quiz|olympiad/i.test(lower)) return 'Competitions';
  if (/sport|basketball|cricket|football|athletic|tournament/i.test(lower)) return 'Sports';
  if (/cultur|fest|drama|theatre|dance|art/i.test(lower)) return 'Cultural';
  if (/startup|entrepreneur|e-cell|pitch|venture/i.test(lower)) return 'Entrepreneurship';
  if (/music|concert|band|open mic/i.test(lower)) return 'Music and Entertainment';
  return 'Academic';
}

function normalizeParsedEvent(raw, sourceLabel) {
  const title = (raw.title || '').trim();
  const description = (raw.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const combined = `${title} ${description}`;
  const fee = detectFeeStatus(combined);
  const startDate = raw.startDate || '';
  const startTime = raw.startTime || 'TBA';
  const endTime = raw.endTime || '';
  const venue = raw.venue || 'KIIT University Campus';

  return {
    title,
    shortDesc: description.slice(0, 160) || title,
    description: description || 'Official event imported from KIIT University.',
    image:
      raw.image ||
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80',
    category: inferCategory(combined),
    department: 'KIIT University',
    startDate,
    endDate: raw.endDate || startDate,
    startTime,
    endTime,
    date: startDate || 'Date TBA',
    time: endTime ? `${startTime} – ${endTime}` : startTime,
    isoDate: raw.isoDate || new Date().toISOString(),
    location: venue,
    venue,
    organizer: raw.organizer || 'KIIT University',
    organizerEmail: 'info@kiit.ac.in',
    contactInfo: 'info@kiit.ac.in',
    eligibility: 'See official KIIT event page',
    entryFee: fee.entryFee,
    feeStatus: fee.feeStatus,
    registrationUrl: raw.registrationUrl || raw.sourceUrl || 'https://kiit.ac.in/events/',
    registrationOpen: true,
    registrationDeadline: raw.registrationDeadline || 'See official page',
    eventSource: sourceLabel,
    sourceUrl: raw.sourceUrl || 'https://kiit.ac.in/events/',
  };
}

async function checkRobotsAllowed() {
  try {
    const res = await politeFetch(KIIT_SOURCES.robots, 6000);
    if (!res.ok) return { allowed: true, note: 'robots.txt not found, proceeding politely' };
    const text = await res.text();
    const disallowsEvents = /User-agent:\s*\*[\s\S]*?Disallow:\s*\/events\/?$/im.test(text);
    return {
      allowed: !disallowsEvents,
      note: disallowsEvents ? 'Blocked by robots.txt Disallow: /events' : 'Allowed by robots.txt',
    };
  } catch (err) {
    return { allowed: true, error: err.message };
  }
}

async function tryTribeRestApi() {
  const res = await politeFetch(KIIT_SOURCES.tribeApi);
  if (!res.ok) return null;
  const data = await res.json();
  if (!Array.isArray(data?.events) || data.events.length === 0) return null;

  return data.events.map((ev) =>
    normalizeParsedEvent(
      {
        title: ev.title,
        description: ev.description,
        image: ev.image?.url,
        startDate: (ev.start_date || '').slice(0, 10),
        endDate: (ev.end_date || '').slice(0, 10),
        startTime: (ev.start_date || '').slice(11, 16),
        endTime: (ev.end_date || '').slice(11, 16),
        isoDate: ev.start_date,
        venue: ev.venue?.venue || 'KIIT University',
        organizer: ev.organizer?.[0]?.organizer || 'KIIT University',
        sourceUrl: ev.url,
        registrationUrl: ev.website || ev.url,
      },
      'KIIT Tribe Events API'
    )
  );
}

async function tryRssFeed() {
  const res = await politeFetch(KIIT_SOURCES.rssFeed);
  if (!res.ok) return null;
  const xml = await res.text();
  const $ = cheerio.load(xml, { xmlMode: true });
  const items = [];
  $('item').each((_, el) => {
    const title = $(el).find('title').text().trim();
    const link = $(el).find('link').text().trim();
    const description = $(el).find('description').text().trim();
    const pubDate = $(el).find('pubDate').text().trim();
    if (title && link) {
      items.push(
        normalizeParsedEvent(
          {
            title,
            description,
            sourceUrl: link,
            startDate: pubDate ? new Date(pubDate).toISOString().slice(0, 10) : '',
          },
          'KIIT Events RSS Feed'
        )
      );
    }
  });
  return items.length > 0 ? items : null;
}

async function parseHtmlPages() {
  const parsed = [];
  const errors = [];

  for (const url of KIIT_SOURCES.htmlPages) {
    try {
      const res = await politeFetch(url);
      if (!res.ok) {
        errors.push(`${url} returned HTTP ${res.status}`);
        continue;
      }
      const html = await res.text();
      const $ = cheerio.load(html);

      // Standard Tribe Events / WordPress event selectors
      $(
        '.tribe-events-calendar-list__event, .tribe-common-g-row, article.tribe_events, article.type-tribe_events, .event-item, .fusion-events-post'
      ).each((_, el) => {
        const titleEl = $(el).find('h2 a, h3 a, .tribe-events-calendar-list__event-title-link, a.url').first();
        const title = titleEl.text().trim();
        const href = titleEl.attr('href') || url;
        const desc = $(el).find('.tribe-events-calendar-list__event-description, p').first().text().trim();
        const dateStr = $(el).find('time, .tribe-event-date-start').first().text().trim();
        const venue = $(el).find('.tribe-events-calendar-list__event-venue-title, .tribe-venue').first().text().trim();
        const img = $(el).find('img').first().attr('src');

        if (title) {
          parsed.push(
            normalizeParsedEvent(
              {
                title,
                description: desc,
                sourceUrl: href,
                startDate: dateStr,
                venue,
                image: img,
              },
              `KIIT HTML (${url})`
            )
          );
        }
      });

      await sleep(450);
    } catch (err) {
      errors.push(`${url}: ${err.message}`);
    }
  }

  return { parsed, errors };
}

export async function syncKiitEvents({ triggeredBy = 'scheduled' } = {}) {
  const db = getDb();
  const startedAt = new Date().toISOString();
  const errors = [];
  let fetchedEvents = [];
  let methodUsed = 'none';

  const robots = await checkRobotsAllowed();
  if (robots.error) {
    errors.push(`robots.txt check failed: ${robots.error}`);
  }
  if (!robots.allowed) {
    const log = {
      id: `sync-${Date.now()}`,
      startedAt,
      finishedAt: new Date().toISOString(),
      triggeredBy,
      status: 'BLOCKED_BY_ROBOTS',
      methodUsed,
      importedCount: 0,
      updatedCount: 0,
      skippedDuplicates: 0,
      errors: [robots.note],
    };
    db.syncLogs.unshift(log);
    db.syncLogs = db.syncLogs.slice(0, 20);
    saveDb();
    return log;
  }

  // 1. Try Official Tribe REST API first
  try {
    const apiEvents = await tryTribeRestApi();
    if (apiEvents) {
      fetchedEvents = apiEvents;
      methodUsed = 'tribe_rest_api';
    }
  } catch (err) {
    errors.push(`Tribe API (${KIIT_SOURCES.tribeApi}): ${err.message}`);
  }

  // 2. Try RSS Feed if API unavailable
  if (fetchedEvents.length === 0) {
    try {
      const rssEvents = await tryRssFeed();
      if (rssEvents) {
        fetchedEvents = rssEvents;
        methodUsed = 'rss_feed';
      }
    } catch (err) {
      errors.push(`RSS Feed (${KIIT_SOURCES.rssFeed}): ${err.message}`);
    }
  }

  // 3. Fallback to compliant HTML parsing
  if (fetchedEvents.length === 0) {
    const htmlRes = await parseHtmlPages();
    if (htmlRes.parsed.length > 0) {
      fetchedEvents = htmlRes.parsed;
      methodUsed = 'html_parser';
    }
    errors.push(...htmlRes.errors);
  }

  let importedCount = 0;
  let updatedCount = 0;
  let skippedDuplicates = 0;

  // Deduplicate & merge into database without inventing any data
  const seenKeys = new Set();
  for (const incoming of fetchedEvents) {
    const dedupKey = (incoming.sourceUrl || `${incoming.title}|${incoming.startDate}`).toLowerCase();
    if (seenKeys.has(dedupKey)) {
      skippedDuplicates += 1;
      continue;
    }
    seenKeys.add(dedupKey);

    const existingIdx = db.events.findIndex(
      (e) =>
        (e.sourceUrl && incoming.sourceUrl && e.sourceUrl.toLowerCase() === incoming.sourceUrl.toLowerCase()) ||
        (e.title.toLowerCase() === incoming.title.toLowerCase() &&
          (e.startDate || e.date) === (incoming.startDate || incoming.date))
    );

    if (existingIdx !== -1) {
      const prev = db.events[existingIdx];
      const changes = [];
      if (incoming.startDate && prev.startDate !== incoming.startDate) {
        changes.push(`date: ${prev.startDate || prev.date} → ${incoming.startDate}`);
      }
      if (incoming.venue && prev.venue !== incoming.venue) {
        changes.push(`venue: ${prev.venue || prev.location} → ${incoming.venue}`);
      }
      if (incoming.registrationUrl && prev.registrationUrl !== incoming.registrationUrl) {
        changes.push('registration link updated');
      }

      if (changes.length > 0) {
        db.events[existingIdx] = {
          ...prev,
          ...incoming,
          id: prev.id,
          registered: prev.registered,
          saved: prev.saved,
          registrations: prev.registrations,
          lastSyncedAt: new Date().toISOString(),
        };
        updatedCount += 1;

        if (prev.registered) {
          db.notifications.unshift({
            id: `notif-sync-${Date.now()}-${existingIdx}`,
            title: `Official KIIT Update: ${prev.title}`,
            message: `Synced update (${changes.join('; ')}). Your registration record was preserved.`,
            time: 'Just now',
            unread: true,
            type: 'change',
          });
        }
      } else {
        skippedDuplicates += 1;
      }
    } else {
      db.events.unshift({
        ...incoming,
        id: `kiit-${Date.now()}-${importedCount}`,
        registrations: 0,
        totalSeats: null,
        registered: false,
        saved: false,
        featured: false,
        trending: false,
        lastSyncedAt: new Date().toISOString(),
        verificationStatus: 'IMPORTED_AWAITING_VERIFICATION',
        eventStatus: 'UNPUBLISHED',
        tags: ['Imported · KIIT'],
      });
      importedCount += 1;
    }
  }

  const status =
    fetchedEvents.length === 0
      ? 'ERROR_SOURCE_UNAVAILABLE'
      : errors.length > 0
      ? 'PARTIAL_SUCCESS'
      : 'SUCCESS';

  const log = {
    id: `sync-${Date.now()}`,
    startedAt,
    finishedAt: new Date().toISOString(),
    triggeredBy,
    status,
    methodUsed,
    importedCount,
    updatedCount,
    skippedDuplicates,
    errors,
  };

  db.syncLogs.unshift(log);
  db.syncLogs = db.syncLogs.slice(0, 20);
  saveDb();
  return log;
}
