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
} from 'lucide-react';
import { useCampus } from '../context/useCampus';
import { FEE_STATUS } from '../data/events';

export default function AdminDashboard() {
  const {
    profile,
    updateProfile,
    events,
    syncLogs,
    syncKiitOfficialEvents,
    adminEventAction,
  } = useCampus();

  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState(null);
  const [lastSyncLog, setLastSyncLog] = useState(null);

  const isAdmin = profile.role === 'organizer' || profile.role === 'admin';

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

  return (
    <div className="max-w-6xl flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
            Admin & KIIT Event Verification
          </h1>
          <p className="text-xs text-[#92929D] mt-0.5">
            Synchronize official KIIT University feeds, verify fee status, and approve imported events
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              updateProfile({ role: isAdmin ? 'student' : 'admin' })
            }
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
              isAdmin
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                : 'bg-white/[0.05] border-white/[0.1] text-[#D0D0DC]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Role: {isAdmin ? 'Admin / Organizer' : 'Student (Enable Admin)'}</span>
          </button>

          <Link
            to="/organizer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-semibold text-white"
          >
            <Wand2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Add / Edit Event</span>
          </Link>

          <button
            type="button"
            onClick={handleSync}
            disabled={!isAdmin || syncing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#17D059] to-teal-500 text-[#08090D] font-bold text-xs disabled:opacity-45 cursor-pointer"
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

      {/* Clear Sync Error Banner when external source is unreachable */}
      {syncError && (
        <div className="rounded-[16px] bg-rose-500/10 border border-rose-500/35 p-4 flex items-start gap-3 text-xs text-rose-200">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">KIIT Official Source Synchronization Error</p>
            <p className="mt-0.5 text-rose-200/85">{syncError}</p>
          </div>
        </div>
      )}

      {lastSyncLog && !syncError && (
        <div className="rounded-[16px] bg-emerald-500/10 border border-emerald-400/35 p-4 text-xs text-emerald-200">
          Sync completed ({lastSyncLog.methodUsed}): Imported {lastSyncLog.importedCount}, Updated{' '}
          {lastSyncLog.updatedCount}, Skipped duplicates {lastSyncLog.skippedDuplicates}.
        </div>
      )}

      {/* Events Verification & Fee Table */}
      <section className="rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5 space-y-4">
        <h2 className="font-display text-base font-semibold text-white">
          Event Verification Queue ({events.length})
        </h2>

        <div className="space-y-3">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="rounded-[14px] bg-[#0E0F14] border border-white/[0.08] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-[10px] font-medium text-emerald-300">
                    {ev.verificationStatus || 'VERIFIED'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-[10px] font-medium text-white/80">
                    {ev.eventStatus || 'PUBLISHED'}
                  </span>
                  <span className="text-[11px] text-[#92929D]">{ev.eventSource}</span>
                </div>
                <Link to={`/events/${ev.id}`} className="text-sm font-semibold text-white hover:text-emerald-200">
                  {ev.title}
                </Link>
                <p className="text-[11px] text-[#92929D] mt-0.5">
                  {ev.date} · {ev.location} · Source:{' '}
                  <a
                    href={ev.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-300 underline"
                  >
                    Official Link
                  </a>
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
                  onClick={() => adminEventAction(ev.id, 'approve')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 disabled:opacity-45 cursor-pointer"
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
              </div>
            </div>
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
                <span className="text-[11px] text-[#92929D]">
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
