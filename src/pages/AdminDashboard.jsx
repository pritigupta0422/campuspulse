import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
  EyeOff,
  Loader2,
  Wand2,
  Edit3,
  Trash2,
  Archive,
  Plus,
  Lock,
  LogOut,
  List,
  X,
  Calendar,
  MapPin,
  Users,
} from 'lucide-react';
import { useCampus } from '../context/useCampus';
import { FEE_STATUS } from '../data/events';

export default function AdminDashboard() {
  const {
    isAdmin,
    loginAdmin,
    logoutAdmin,
    events,
    categories,
    syncLogs,
    syncKiitOfficialEvents,
    adminEventAction,
    updateOrganizerEvent,
    archiveOrDeleteEvent,
    createCategory,
    deleteCategory,
  } = useCampus();

  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState(null);
  const [lastSyncLog, setLastSyncLog] = useState(null);

  // Edit event modal/drawer state
  const [editingEvent, setEditingEvent] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  // Category management state
  const [newCatTitle, setNewCatTitle] = useState('');
  const [newCatSub, setNewCatSub] = useState('');

  // List Current Events modal state
  const [showCurrentEventsModal, setShowCurrentEventsModal] = useState(false);
  const [currentEventsSearch, setCurrentEventsSearch] = useState('');
  const [currentEventsFilter, setCurrentEventsFilter] = useState('ALL');

  const currentEventsList = events.filter((ev) => {
    if (ev.eventStatus === 'ARCHIVED') return false;
    if (currentEventsFilter === 'PUBLISHED' && ev.eventStatus !== 'PUBLISHED') return false;
    if (currentEventsFilter === 'PENDING' && ev.eventStatus === 'PUBLISHED') return false;
    const q = currentEventsSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      ev.title?.toLowerCase().includes(q) ||
      ev.category?.toLowerCase().includes(q) ||
      ev.location?.toLowerCase().includes(q)
    );
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError(null);
    try {
      await loginAdmin(passcode);
      setPasscode('');
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleSync = async () => {
    setSyncError(null);
    setSyncing(true);
    try {
      const log = await syncKiitOfficialEvents();
      setLastSyncLog(log);
      if (log.status === 'ERROR_SOURCE_UNAVAILABLE') {
        setSyncError(
          log.errors?.join(' | ') ||
            'Official KIIT event sources could not be reached from this server.'
        );
      }
    } catch (err) {
      setSyncError(err.message);
    } finally {
      setSyncing(false);
    }
  };

  const openEdit = (ev) => {
    setEditingEvent(ev);
    setEditForm({
      title: ev.title,
      category: ev.category,
      date: ev.date,
      time: ev.time,
      location: ev.location,
      registrationDeadline: ev.registrationDeadline || '',
      registrationUrl: ev.registrationUrl || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingEvent) return;
    setSavingEdit(true);
    try {
      await updateOrganizerEvent(editingEvent.id, editForm);
      setEditingEvent(null);
    } catch (err) {
      setSyncError(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatTitle.trim()) return;
    try {
      await createCategory(newCatTitle.trim(), newCatSub.trim());
      setNewCatTitle('');
      setNewCatSub('');
    } catch (err) {
      setSyncError(err.message);
    }
  };

  return (
    <div className="max-w-6xl flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            Admin Management & KIIT Sync
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Synchronize KIIT feeds, edit events, verify fees, archive/delete, and manage categories
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin ? (
            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border bg-[var(--bg-elevated)] border-[var(--border-hover)] text-[var(--text-primary)] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Admin Signed In · Sign Out</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]">
              <Lock className="w-3.5 h-3.5" />
              <span>Authentication Required</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowCurrentEventsModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/60 text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <List className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span>List Current Events ({events.filter((e) => e.eventStatus !== 'ARCHIVED').length})</span>
          </button>

          <Link
            to="/organizer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)]"
          >
            <Wand2 className="w-3.5 h-3.5 text-[var(--text-primary)]" />
            <span>Add Event</span>
          </Link>

          <button
            type="button"
            onClick={handleSync}
            disabled={!isAdmin || syncing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold text-xs disabled:opacity-45 cursor-pointer"
          >
            {syncing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>{syncing ? 'Syncing KIIT...' : 'Sync Official KIIT Events'}</span>
          </button>
        </div>
      </div>

      {!isAdmin && (
        <form
          onSubmit={handleLogin}
          className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-hover)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[var(--text-primary)] shrink-0" />
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Administrator Sign-In
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Enter the server-configured Admin Passcode to unlock sync, editing, and verification controls.
              </p>
              {authError && <p className="text-xs text-[var(--status-danger-text)] mt-1">{authError}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Admin passcode"
              className="px-3.5 py-2 rounded-full bg-[var(--bg-input)] border border-white/[0.12] text-xs text-[var(--text-primary)]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-[var(--accent-primary)] text-[var(--text-on-accent)] text-xs font-semibold cursor-pointer shrink-0"
            >
              Sign In
            </button>
          </div>
        </form>
      )}

      {syncError && (
        <div className="rounded-[16px] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] p-4 flex items-start gap-3 text-xs text-[var(--status-danger-text)]">
          <AlertTriangle className="w-4 h-4 text-[var(--status-danger-text)] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">KIIT Official Source Synchronization Notice</p>
            <p className="mt-0.5 text-[var(--status-danger-text)]">{syncError}</p>
          </div>
        </div>
      )}

      {lastSyncLog && !syncError && (
        <div className="rounded-[16px] bg-[var(--bg-elevated)] border border-[var(--border-hover)] p-4 text-xs text-[var(--text-primary)]">
          Sync completed ({lastSyncLog.methodUsed}): Imported {lastSyncLog.importedCount}, Updated{' '}
          {lastSyncLog.updatedCount}, Skipped duplicates {lastSyncLog.skippedDuplicates}.
        </div>
      )}

      {/* Inline Edit Modal/Panel */}
      {editingEvent && (
        <form
          onSubmit={handleSaveEdit}
          className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-hover)] p-5 space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Editing: {editingEvent.title}
            </h3>
            <button
              type="button"
              onClick={() => setEditingEvent(null)}
              className="text-[var(--text-secondary)] hover:text-[var(--accent-text)] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              type="text"
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              placeholder="Title"
              className="px-3 py-2 rounded-[10px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
            <select
              value={editForm.category}
              onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
              className="px-3 py-2 rounded-[10px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={editForm.location}
              onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
              placeholder="Venue"
              className="px-3 py-2 rounded-[10px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
            <input
              type="text"
              value={editForm.date}
              onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
              placeholder="Date"
              className="px-3 py-2 rounded-[10px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
            <input
              type="text"
              value={editForm.time}
              onChange={(e) => setEditForm({ ...editForm, time: e.target.value })}
              placeholder="Time"
              className="px-3 py-2 rounded-[10px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
            <input
              type="text"
              value={editForm.registrationDeadline}
              onChange={(e) =>
                setEditForm({ ...editForm, registrationDeadline: e.target.value })
              }
              placeholder="Registration Deadline"
              className="px-3 py-2 rounded-[10px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
          </div>

          <input
            type="text"
            value={editForm.registrationUrl}
            onChange={(e) =>
              setEditForm({ ...editForm, registrationUrl: e.target.value })
            }
            placeholder="Official Registration URL (leave blank for internal CampusPulse registration)"
            className="w-full px-3 py-2 rounded-[10px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          />

          <button
            type="submit"
            disabled={savingEdit}
            className="px-4 py-2 rounded-full bg-[var(--accent-primary)] text-[var(--text-on-accent)] font-semibold cursor-pointer"
          >
            {savingEdit ? 'Saving...' : 'Save Changes & Notify Registered Students'}
          </button>
        </form>
      )}

      {/* Events Verification & Management Table */}
      <section className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-4">
        <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
          Events Management & Verification ({events.length})
        </h2>

        <div className="space-y-3">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-primary)]">
                    {ev.verificationStatus || 'VERIFIED'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)]">
                    {ev.eventStatus || 'PUBLISHED'}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">{ev.eventSource}</span>
                </div>
                <Link to={`/events/${ev.id}`} className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--text-primary)]">
                  {ev.title}
                </Link>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {ev.date} · {ev.location}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  disabled={!isAdmin}
                  value={ev.feeStatus || FEE_STATUS.FEE_NOT_ANNOUNCED}
                  onChange={(e) =>
                    adminEventAction(ev.id, 'verify-fee', { feeStatus: e.target.value })
                  }
                  className="px-3 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] disabled:opacity-50"
                >
                  <option value={FEE_STATUS.FREE_CONFIRMED}>FREE_CONFIRMED</option>
                  <option value={FEE_STATUS.PAID_CONFIRMED}>PAID_CONFIRMED</option>
                  <option value={FEE_STATUS.FEE_NOT_ANNOUNCED}>FEE_NOT_ANNOUNCED</option>
                  <option value={FEE_STATUS.FEE_UNVERIFIED}>FEE_UNVERIFIED</option>
                </select>

                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => openEdit(ev)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] disabled:opacity-45 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => adminEventAction(ev.id, 'approve')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hover)] disabled:opacity-45 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </button>

                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => adminEventAction(ev.id, 'reject')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border border-[var(--status-danger-border)] disabled:opacity-45 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>

                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() =>
                    adminEventAction(
                      ev.id,
                      ev.eventStatus === 'PUBLISHED' ? 'unpublish' : 'publish'
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] disabled:opacity-45 cursor-pointer"
                >
                  {ev.eventStatus === 'PUBLISHED' ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Unpublish</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Publish</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => archiveOrDeleteEvent(ev.id, 'archive')}
                  title="Cancel & Archive Event"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border border-[var(--status-warning-border)] disabled:opacity-45 cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => archiveOrDeleteEvent(ev.id, 'hard')}
                  title="Delete Permanently"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border border-[var(--status-danger-border)] disabled:opacity-45 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Manage Categories */}
      <section className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-3">
        <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          Manage Event Categories
        </h2>
        <form onSubmit={handleAddCategory} className="flex flex-wrap gap-2 text-xs">
          <input
            type="text"
            value={newCatTitle}
            onChange={(e) => setNewCatTitle(e.target.value)}
            placeholder="New category name"
            className="px-3 py-2 rounded-full bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          />
          <input
            type="text"
            value={newCatSub}
            onChange={(e) => setNewCatSub(e.target.value)}
            placeholder="Subtitle (optional)"
            className="px-3 py-2 rounded-full bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          />
          <button
            type="submit"
            disabled={!isAdmin || !newCatTitle.trim()}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[var(--accent-primary)] text-[var(--text-on-accent)] font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Category</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-2 pt-1">
          {categories.map((c) => (
            <span
              key={c.id}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            >
              <span>{c.title}</span>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => deleteCategory(c.id)}
                  className="text-[var(--text-secondary)] hover:text-[var(--status-danger-text)] cursor-pointer"
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      </section>

      {/* Sync Logs */}
      <section className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-3">
        <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          Recent KIIT Synchronization Logs
        </h2>
        {syncLogs.length === 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">
            No sync runs recorded yet. Click "Sync Official KIIT Events" to run a check.
          </p>
        ) : (
          <div className="space-y-2 text-xs">
            {syncLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="rounded-[12px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">{log.status}</span>
                  <span className="text-[var(--text-secondary)] ml-2">
                    ({log.triggeredBy} · {log.methodUsed})
                  </span>
                  {log.errors?.length > 0 && (
                    <p className="text-[var(--status-danger-text)] mt-1">{log.errors[0]}</p>
                  )}
                </div>
                <span className="text-xs text-[var(--text-secondary)]">
                  +{log.importedCount} imported · {log.updatedCount} updated ·{' '}
                  {log.skippedDuplicates} deduped
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Current Events Directory Modal */}
      {showCurrentEventsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setShowCurrentEventsModal(false)}
        >
          <div
            className="w-full max-w-4xl max-h-[85vh] flex flex-col rounded-[22px] bg-[var(--bg-card)] border border-[var(--border-hover)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[var(--accent-primary)]/15 flex items-center justify-center">
                  <List className="w-4 h-4 text-[var(--accent-text)]" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    All Current Events ({currentEventsList.length})
                  </h2>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Complete live directory of active non-archived campus events
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowCurrentEventsModal(false)}
                className="p-2 rounded-full hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Close current events modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={currentEventsSearch}
                onChange={(e) => setCurrentEventsSearch(e.target.value)}
                placeholder="Search current events by title, category, or venue..."
                className="flex-1 px-3.5 py-2 rounded-full bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              />
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'PUBLISHED', label: 'Published' },
                  { id: 'PENDING', label: 'Pending / Draft' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCurrentEventsFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      currentEventsFilter === tab.id
                        ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                        : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-2.5 custom-scrollbar">
              {currentEventsList.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    No current events found
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Use "Add Event" or "Sync Official KIIT Events" to populate the directory.
                  </p>
                </div>
              ) : (
                currentEventsList.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full bg-[var(--accent-primary)]/15 text-[var(--accent-text)] text-[10px] font-bold">
                          {ev.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[10px] font-medium text-[var(--text-secondary)]">
                          {ev.eventStatus || 'PUBLISHED'}
                        </span>
                        {ev.fee && (
                          <span className="text-[10px] text-[var(--text-secondary)]">
                            · {ev.fee}
                          </span>
                        )}
                      </div>
                      <Link
                        to={`/events/${ev.id}`}
                        onClick={() => setShowCurrentEventsModal(false)}
                        className="block text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)] truncate"
                      >
                        {ev.title}
                      </Link>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {ev.date} {ev.time ? `· ${ev.time}` : ''}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {ev.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3 h-3" /> {ev.registeredCount ?? 0}/{ev.capacity ?? 100}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        to={`/events/${ev.id}`}
                        onClick={() => setShowCurrentEventsModal(false)}
                        className="px-3 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                      >
                        View
                      </Link>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowCurrentEventsModal(false);
                            openEdit(ev);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--accent-primary)] text-[var(--text-on-accent)] text-xs font-semibold cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
