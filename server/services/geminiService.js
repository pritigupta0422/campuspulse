import { GoogleGenAI } from '@google/genai';

const MODEL = 'gemini-2.5-flash';

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
}

function getClient() {
  if (!isGeminiConfigured()) {
    const err = new Error('GEMINI_API_KEY is not configured on the backend server.');
    err.code = 'GEMINI_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });
}

function parseJsonResponse(text) {
  const cleaned = (text || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');
  return JSON.parse(cleaned);
}

function compactEvents(events) {
  return events
    .filter((e) => e.eventStatus !== 'UNPUBLISHED')
    .map((e) => ({
      id: e.id,
      title: e.title,
      shortDesc: e.shortDesc,
      category: e.category,
      department: e.department,
      date: e.date,
      time: e.time,
      location: e.location,
      organizer: e.organizer,
      eligibility: e.eligibility,
      entryFee: e.entryFee,
      feeStatus: e.feeStatus,
      registrationUrl: e.registrationUrl,
      registrationOpen: e.registrationOpen,
      registrations: e.registrations,
      totalSeats: e.totalSeats,
      registrationDeadline: e.registrationDeadline,
      sourceUrl: e.sourceUrl,
      registered: e.registered,
      saved: e.saved,
      tags: e.tags,
    }));
}

// 1. AI Campus Assistant
export async function askCampusAssistant({ question, events, notices, deadlines, profile }) {
  const ai = getClient();
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const systemInstruction = `You are the CampusPulse AI Assistant for KIIT University.
Today's date is ${todayStr}.
STRICT GROUNDING RULES:
- Answer ONLY using the provided CampusPulse database records (events, notices, deadlines, student profile).
- NEVER invent event names, dates, times, venues, organizers, or deadlines.
- If no matching event exists in the records, say so clearly and suggest checking Explore Events.
- Return valid JSON with shape:
  {
    "answer": "clear, helpful, concise answer citing exact dates, times, and venues from the database",
    "referencedEventIds": ["evt-1"],
    "followUpSuggestions": ["short follow-up question 1", "short follow-up question 2"]
  }`;

  const prompt = JSON.stringify({
    student: {
      name: profile.name,
      department: profile.department,
      year: profile.year,
      interests: profile.interests,
    },
    question,
    events: compactEvents(events),
    notices: notices.map((n) => ({
      id: n.id,
      title: n.title,
      department: n.department,
      publishedDate: n.publishedDate,
      priority: n.priority,
      summary: n.summary,
    })),
    deadlines,
  });

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.2,
    },
  });

  const parsed = parseJsonResponse(response.text);
  const validIds = new Set(events.map((e) => e.id));
  return {
    answer: parsed.answer || 'No response generated.',
    referencedEventIds: Array.isArray(parsed.referencedEventIds)
      ? parsed.referencedEventIds.filter((id) => validIds.has(id))
      : [],
    followUpSuggestions: Array.isArray(parsed.followUpSuggestions)
      ? parsed.followUpSuggestions.slice(0, 3)
      : [],
  };
}

// 2. AI Natural-Language Event Discovery
export async function discoverEventsNL({ query, events }) {
  const ai = getClient();

  const systemInstruction = `You are the CampusPulse Event Discovery Engine.
Interpret the student's natural language search query and match it ONLY against the provided events array.
Return valid JSON:
{
  "matchingEventIds": ["evt-id"],
  "explanation": "1-sentence explanation of why these events match the query",
  "appliedFilters": ["tag or category inferred"]
}
If nothing matches, return an empty matchingEventIds array and explain why.`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: JSON.stringify({ query, events: compactEvents(events) }),
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  const parsed = parseJsonResponse(response.text);
  const validIds = new Set(events.map((e) => e.id));
  return {
    matchingEventIds: Array.isArray(parsed.matchingEventIds)
      ? parsed.matchingEventIds.filter((id) => validIds.has(id))
      : [],
    explanation: parsed.explanation || 'Matched events based on your query.',
    appliedFilters: Array.isArray(parsed.appliedFilters) ? parsed.appliedFilters : [],
  };
}

// 3. AI Personalized Event Recommendations
export async function recommendEvents({ events, profile }) {
  const ai = getClient();

  const systemInstruction = `You are the CampusPulse Personalized Recommendation Engine.
Rank up to 4 recommended events for this student based on:
- Student interests, department, and academic year
- Previously registered events and saved events
Do NOT invent events. Only use IDs from the provided events list.
Return valid JSON:
{
  "recommendations": [
    {
      "eventId": "evt-id",
      "reason": "Specific 1-sentence reason referencing their interests, department, year, or saved/registered history",
      "matchScore": 95
    }
  ]
}`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: JSON.stringify({
      profile: {
        department: profile.department,
        year: profile.year,
        interests: profile.interests,
      },
      registeredTitles: events.filter((e) => e.registered).map((e) => e.title),
      savedTitles: events.filter((e) => e.saved).map((e) => e.title),
      events: compactEvents(events),
    }),
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.25,
    },
  });

  const parsed = parseJsonResponse(response.text);
  const validIds = new Set(events.map((e) => e.id));
  const recs = Array.isArray(parsed.recommendations)
    ? parsed.recommendations.filter((r) => validIds.has(r.eventId)).slice(0, 4)
    : [];
  return { recommendations: recs };
}

// 4. AI Event Summarizer
export async function summarizeEvent({ event }) {
  const ai = getClient();

  const systemInstruction = `You are the CampusPulse Event Summarizer.
Summarize ONLY the verified event details provided. Never invent policies, speakers, or venues not present in the record.
Return valid JSON:
{
  "summary": "2-sentence student-friendly overview",
  "highlights": ["3 concise bullet highlights"],
  "eligibility": "Who can attend based on the event details",
  "dateTime": "Exact date and time",
  "venue": "Exact venue",
  "registrationDeadline": "Exact registration deadline",
  "beforeAttending": ["2-3 practical things students should know before attending"]
}`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: JSON.stringify({ event }),
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.15,
    },
  });

  return parseJsonResponse(response.text);
}

// 5. Smart Event Reminders
export async function generateSmartReminders({ events, deadlines, profile }) {
  const ai = getClient();

  const systemInstruction = `You are the CampusPulse Smart Reminder Engine.
Identify the most urgent upcoming registered events and registration/academic deadlines for this student.
Only reference provided events and deadlines.
Return valid JSON:
{
  "reminders": [
    {
      "title": "Short reminder title",
      "message": "Actionable 1-sentence personalized reminder with exact date/venue/deadline"
    }
  ]
}`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: JSON.stringify({
      studentName: profile.name,
      registeredEvents: compactEvents(events.filter((e) => e.registered)),
      upcomingEvents: compactEvents(events.filter((e) => !e.registered)).slice(0, 3),
      deadlines,
    }),
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.2,
    },
  });

  const parsed = parseJsonResponse(response.text);
  return {
    reminders: Array.isArray(parsed.reminders) ? parsed.reminders.slice(0, 3) : [],
  };
}

// 6. Event Change Detection Notification
export async function generateChangeNotification({ before, after, changes }) {
  const ai = getClient();

  const systemInstruction = `You are the CampusPulse Event Change Notifier.
An organizer updated an event that ${after.registrations} students registered for.
Write a clear, accurate notification message summarizing ONLY the verified changes.
Return valid JSON:
{
  "title": "Short alert title mentioning the event name",
  "message": "Clear 1-2 sentence update specifying old vs new date/time/venue"
}`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: JSON.stringify({
      eventTitle: after.title,
      registeredStudentsCount: after.registrations,
      changes,
      before: { date: before.date, time: before.time, location: before.location },
      after: { date: after.date, time: after.time, location: after.location },
    }),
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  return parseJsonResponse(response.text);
}

// 7. Organizer AI Event Description Generator (Draft only — requires organizer approval)
export async function generateEventCopy({ title, category, date, time, location, audience, organizer }) {
  const ai = getClient();

  const systemInstruction = `You are the CampusPulse Organizer Content Studio for KIIT University.
Generate polished, accurate event copy based ONLY on the organizer's provided facts. Do not invent guest speakers or prizes not mentioned.
Return valid JSON:
{
  "shortDesc": "Compelling 1-2 sentence summary",
  "description": "Engaging 2-paragraph event description for the event page",
  "announcement": "Official campus notice board announcement",
  "highlights": ["3-4 concise event highlights"],
  "socialCaption": "Ready-to-post Instagram/LinkedIn caption with relevant hashtags"
}`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: JSON.stringify({ title, category, date, time, location, audience, organizer }),
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.4,
    },
  });

  return parseJsonResponse(response.text);
}
