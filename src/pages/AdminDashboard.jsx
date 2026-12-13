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
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
            Admin Management & KIIT Sync
          </h1>
          <p className="text-xs text-[#92929D] mt-0.5">
            Synchronize KIIT feeds, edit events, verify fees, archive/delete, and manage categories
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin ? (
            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border bg-violet-500/20 border-violet-400/40 text-violet-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Admin Signed In · Sign Out</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border bg-white/[0.05] border-white/[0.1] text-[#92929D]">
              <Lock className="w-3.5 h-3.5" />
              <span>Authentication Required</span>
            </span>
          )}

          <Link
            to="/organizer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-semibold text-white"
          >
            <Wand2 className="w-3.5 h-3.5 text-violet-400" />
            <span>Add Event</span>
          </Link>

          <button
            type="button"
            onClick={handleSync}
            disabled={!isAdmin || syncing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-purple-500 text-white font-bold text-xs disabled:opacity-45 cursor-pointer"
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
          className="rounded-[20px] bg-[#15161C] border border-violet-400/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-violet-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-white">
                Administrator Sign-In
              </p>
              <p className="text-xs text-[#92929D]">
                Enter the server-configured Admin Passcode to unlock sync, editing, and verification controls.
              </p>
              {authError && <p className="text-xs text-rose-300 mt-1">{authError}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Admin passcode"
              className="px-3.5 py-2 rounded-full bg-[#08090D] border border-white/[0.12] text-xs text-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-violet-500 text-white text-xs font-semibold cursor-pointer shrink-0"
            >
              Sign In
            </button>
          </div>
        </form>
      )}

      {syncError && (
        <div className="rounded-[16px] bg-rose-500/10 border border-rose-500/35 p-4 flex items-start gap-3 text-xs text-rose-200">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">KIIT Official Source Synchronization Notice</p>
            <p className="mt-0.5 text-rose-200/85">{syncError}</p>
          </div>
        </div>
      )}

      {lastSyncLog && !syncError && (
        <div className="rounded-[16px] bg-violet-500/10 border border-violet-400/35 p-4 text-xs text-violet-200">
          Sync completed ({lastSyncLog.methodUsed}): Imported {lastSyncLog.importedCount}, Updated{' '}
          {lastSyncLog.updatedCount}, Skipped duplicates {lastSyncLog.skippedDuplicates}.
        </div>
      )}

      {/* Inline Edit Modal/Panel */}
      {editingEvent && (
        <form
          onSubmit={handleSaveEdit}
          className="rounded-[20px] bg-[#15161C] border border-violet-400/40 p-5 space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-white">
              Editing: {editingEvent.title}
            </h3>
            <button
              type="button"
              onClick={() => setEditingEvent(null)}
              className="text-[#92929D] hover:text-white cursor-pointer"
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
              className="px-3 py-2 rounded-[10px] bg-[#08090D] border border-white/[0.1] text-white"
            />
            <select
              value={editForm.category}
              onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
              className="px-3 py-2 rounded-[10px] bg-[#08090D] border border-white/[0.1] text-white"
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
              className="px-3 py-2 rounded-[10px] bg-[#08090D] border border-white/[0.1] text-white"
            />
            <input
              type="text"
              value={editForm.date}
              onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
              placeholder="Date"
              className="px-3 py-2 rounded-[10px] bg-[#08090D] border border-white/[0.1] text-white"
            />
            <input
              type="text"
              value={editForm.time}
              onChange={(e) => setEditForm({ ...editForm, time: e.target.value })}
              placeholder="Time"
              className="px-3 py-2 rounded-[10px] bg-[#08090D] border border-white/[0.1] text-white"
            />
            <input
              type="text"
              value={editForm.registrationDeadline}
              onChange={(e) =>
                setEditForm({ ...editForm, registrationDeadline: e.target.value })
              }
              placeholder="Registration Deadline"
              className="px-3 py-2 rounded-[10px] bg-[#08090D] border border-white/[0.1] text-white"
            />
          </div>

          <input
            type="text"
            value={editForm.registrationUrl}
            onChange={(e) =>
              setEditForm({ ...editForm, registrationUrl: e.target.value })
            }
            placeholder="Official Registration URL (leave blank for internal CampusPulse registration)"
            className="w-full px-3 py-2 rounded-[10px] bg-[#08090D] border border-white/[0.1] text-white"
          />

          <button
            type="submit"
            disabled={savingEdit}
            className="px-4 py-2 rounded-full bg-violet-500 text-white font-semibold cursor-pointer"
          >
            {savingEdit ? 'Saving...' : 'Save Changes & Notify Registered Students'}
          </button>
        </form>
      )}

      {/* Events Verification & Management Table */}
      <section className="rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5 space-y-4">
        <h2 className="font-display text-base font-semibold text-white">
          Events Management & Verification ({events.length})
        </h2>

        <div className="space-y-3">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="rounded-[14px] bg-[#0E0F14] border border-white/[0.08] p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-xs font-medium text-violet-300">
                    {ev.verificationStatus || 'VERIFIED'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-xs font-medium text-white/80">
                    {ev.eventStatus || 'PUBLISHED'}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">{ev.eventSource}</span>
                </div>
                <Link to={`/events/${ev.id}`} className="text-sm font-semibold text-white hover:text-violet-200">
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
                  className="px-3 py-1.5 rounded-full bg-[#15161C] border border-white/[0.1] text-white disabled:opacity-50"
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
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/[0.06] text-white border border-white/[0.1] disabled:opacity-45 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => adminEventAction(ev.id, 'approve')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-violet-500/20 text-violet-200 border border-violet-400/35 disabled:opacity-45 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </button>

                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => adminEventAction(ev.id, 'reject')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-500/15 text-rose-200 border border-rose-400/35 disabled:opacity-45 cursor-pointer"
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
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/[0.06] text-white border border-white/[0.1] disabled:opacity-45 cursor-pointer"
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
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30 disabled:opacity-45 cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => archiveOrDeleteEvent(ev.id, 'hard')}
                  title="Delete Permanently"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/30 disabled:opacity-45 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Manage Categories */}
      <section className="rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5 space-y-3">
        <h2 className="font-display text-sm font-semibold text-white">
          Manage Event Categories
        </h2>
        <form onSubmit={handleAddCategory} className="flex flex-wrap gap-2 text-xs">
          <input
            type="text"
            value={newCatTitle}
            onChange={(e) => setNewCatTitle(e.target.value)}
            placeholder="New category name"
            className="px-3 py-2 rounded-full bg-[#08090D] border border-white/[0.1] text-white"
          />
          <input
            type="text"
            value={newCatSub}
            onChange={(e) => setNewCatSub(e.target.value)}
            placeholder="Subtitle (optional)"
            className="px-3 py-2 rounded-full bg-[#08090D] border border-white/[0.1] text-white"
          />
          <button
            type="submit"
            disabled={!isAdmin || !newCatTitle.trim()}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-violet-500 text-white font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Category</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-2 pt-1">
          {categories.map((c) => (
            <span
              key={c.id}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E0F14] border border-white/[0.08] text-xs text-white"
            >
              <span>{c.title}</span>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => deleteCategory(c.id)}
                  className="text-[#92929D] hover:text-rose-300 cursor-pointer"
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      </section>

      {/* Sync Logs */}
      <section className="rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5 space-y-3">
        <h2 className="font-display text-sm font-semibold text-white">
          Recent KIIT Synchronization Logs
        </h2>
        {syncLogs.length === 0 ? (
          <p className="text-xs text-[#92929D]">
            No sync runs recorded yet. Click "Sync Official KIIT Events" to run a check.
          </p>
        ) : (
          <div className="space-y-2 text-xs">
            {syncLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="rounded-[12px] bg-[#0E0F14] border border-white/[0.07] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <span className="font-semibold text-white">{log.status}</span>
                  <span className="text-[#92929D] ml-2">
                    ({log.triggeredBy} · {log.methodUsed})
                  </span>
                  {log.errors?.length > 0 && (
                    <p className="text-rose-300 mt-1">{log.errors[0]}</p>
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
    </div>
  );
}
