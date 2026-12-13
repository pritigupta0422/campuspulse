import React, { useState } from 'react';
import { apiUrl } from '../utils/api';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Send,
  AlertCircle,
  Calendar,
  MapPin,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { useCampus } from '../context/useCampus';

const SUGGESTED_QUESTIONS = [
  'What events are happening this week?',
  'Are there any coding competitions?',
  'Where is the next cultural event?',
  'What is the registration deadline for HackKIIT 2026?',
  'Show me upcoming workshops.',
  'Which deadlines are most urgent right now?',
];

export default function Assistant() {
  const { visibleEvents: events, geminiConfigured } = useCampus();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I am the CampusPulse AI Assistant for KIIT University. Ask me about upcoming events, registration deadlines, coding competitions, cultural fests, or venue details—every answer is grounded directly in the CampusPulse database.',
      referencedEventIds: [],
      followUpSuggestions: [
        'What events are happening this week?',
        'Are there any coding competitions?',
      ],
    },
  ]);

  const sendQuestion = async (questionText) => {
    const q = (questionText || input).trim();
    if (!q || loading) return;

    setError(null);
    setInput('');
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch(apiUrl('/api/ai/assistant'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get AI response');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.answer,
          referencedEventIds: data.referencedEventIds || [],
          followUpSuggestions: data.followUpSuggestions || [],
        },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Powered by Google Gemini</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            AI Campus Assistant
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Ask natural questions about KIIT events, deadlines, venues, and notices
          </p>
        </div>

        <span
          className={`self-start px-3 py-1.5 rounded-full text-xs font-medium border ${
            geminiConfigured
              ? 'bg-[var(--bg-elevated)] border-[var(--border-hover)] text-[var(--text-primary)]'
              : 'bg-[var(--status-warning-bg)] border-[var(--status-warning-border)] text-[var(--status-warning-text)]'
          }`}
        >
          {geminiConfigured ? 'Gemini API Connected' : 'API Key Needed on Backend'}
        </span>
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuestion(q)}
            disabled={loading}
            className="px-3 py-1.5 rounded-full bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-hover)] text-xs text-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-[16px] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] p-3.5 flex items-start gap-2.5 text-xs text-[var(--status-danger-text)]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--status-danger-text)]" />
          <div>
            <p className="font-semibold">AI Request Error</p>
            <p className="text-[var(--status-danger-text)] mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Chat Stream */}
      <div
        className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-col gap-4 min-h-[380px] max-h-[540px] overflow-y-auto custom-scrollbar"
      >
        {messages.map((msg) => {
          const refEvents = (msg.referencedEventIds || [])
            .map((id) => events.find((e) => e.id === id))
            .filter(Boolean);

          return (
            <div
              key={msg.id}
              className={`flex flex-col gap-2.5 ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-[16px] px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-medium'
                    : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {msg.text}
              </div>

              {/* Grounded Event Cards */}
              {refEvents.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-[85%]">
                  {refEvents.map((ev) => (
                    <Link
                      key={ev.id}
                      to={`/events/${ev.id}`}
                      className="rounded-[14px] bg-[var(--bg-elevated)] hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                          {ev.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5 mt-1 text-xs text-[var(--text-secondary)]">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[var(--text-primary)]" />
                            {ev.date}
                          </span>
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-[var(--text-primary)]" />
                            {ev.location}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[var(--text-primary)] shrink-0" />
                    </Link>
                  ))}
                </div>
              )}

              {/* Follow-up suggestions */}
              {msg.followUpSuggestions?.length > 0 && msg.id !== 'welcome' && (
                <div className="flex flex-wrap gap-1.5">
                  {msg.followUpSuggestions.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => sendQuestion(f)}
                      className="px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="inline-flex items-center gap-2 text-xs text-[var(--text-primary)] px-3 py-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] self-start">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Querying CampusPulse database with Gemini...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion();
        }}
        className="flex items-center gap-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about events, deadlines, coding contests, or venues..."
          className="flex-1 px-4 py-3 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-primary)]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold text-xs sm:text-sm disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Ask Gemini</span>
        </button>
      </form>
    </div>
  );
}
