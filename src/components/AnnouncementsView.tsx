import { useState } from 'react';
import { ExternalLink, History, Megaphone, Plus, ShieldCheck } from 'lucide-react';
import type { BootstrapPayload, UtilityAnnouncement } from '../types';
import { formatDateTime, toLocalDateTimeInputValue } from '../lib/format';

interface AnnouncementsViewProps {
  data: BootstrapPayload;
  onCreateAnnouncement: (input: {
    title: string;
    sourceName: string;
    sourceUrl: string;
    affectedZoneIds: string[];
    scheduledInterruptionAt: string;
    expectedRestorationAt: string;
    description: string;
  }) => Promise<void>;
  onAddUpdate: (
    announcementId: string,
    input: { expectedRestorationAt: string; note: string },
  ) => Promise<void>;
  onOpenAuthModal: () => void;
}

export function AnnouncementsView({
  data,
  onCreateAnnouncement,
  onAddUpdate,
  onOpenAuthModal,
}: AnnouncementsViewProps) {
  const { announcements, zones, currentUser } = data;
  const isAdmin = currentUser?.role === 'admin';
  const zoneMap = new Map(zones.map((z) => [z.id, z]));

  const [showNewForm, setShowNewForm] = useState(false);
  const [title, setTitle] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [affectedZoneIds, setAffectedZoneIds] = useState<string[]>(['purok-1', 'purok-2', 'purok-3']);
  const [scheduledStart, setScheduledStart] = useState(() =>
    toLocalDateTimeInputValue(new Date(Date.now() - 60 * 60 * 1000).toISOString()),
  );
  const [expectedEnd, setExpectedEnd] = useState(() =>
    toLocalDateTimeInputValue(new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()),
  );
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [revisingId, setRevisingId] = useState<string | null>(null);
  const [revExpected, setRevExpected] = useState('');
  const [revNote, setRevNote] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revError, setRevError] = useState<string | null>(null);
  const [expandedHistoryIds, setExpandedHistoryIds] = useState<Record<string, boolean>>({});

  function toggleZone(zoneId: string) {
    setAffectedZoneIds((prev) =>
      prev.includes(zoneId) ? prev.filter((id) => id !== zoneId) : [...prev, zoneId],
    );
  }

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onCreateAnnouncement({
        title,
        sourceName,
        sourceUrl,
        affectedZoneIds,
        scheduledInterruptionAt: new Date(scheduledStart).toISOString(),
        expectedRestorationAt: new Date(expectedEnd).toISOString(),
        description,
      });
      setTitle('');
      setSourceName('');
      setSourceUrl('');
      setDescription('');
      setShowNewForm(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to post notice.');
    } finally {
      setSubmitting(false);
    }
  }

  function openRevisionForm(ann: UtilityAnnouncement) {
    setRevisingId(ann.id);
    setRevExpected(toLocalDateTimeInputValue(ann.expectedRestorationAt));
    setRevNote('');
    setRevError(null);
  }

  async function handleRevisionSubmit(e: React.FormEvent, announcementId: string) {
    e.preventDefault();
    setRevError(null);
    setRevSubmitting(true);
    try {
      await onAddUpdate(announcementId, {
        expectedRestorationAt: new Date(revExpected).toISOString(),
        note: revNote,
      });
      setRevisingId(null);
      setRevNote('');
    } catch (err) {
      setRevError(err instanceof Error ? err.message : 'Unable to save update.');
    } finally {
      setRevSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Iligan City Water Notices
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Official water interruption announcements posted by barangay administrators.
          </p>
        </div>

        <div className="shrink-0">
          {isAdmin ? (
            <button
              type="button"
              onClick={() => setShowNewForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {showNewForm ? 'Close Form' : 'Post New Notice'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl whitespace-nowrap cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-sky-700" aria-hidden="true" />
              Admin Sign In
            </button>
          )}
        </div>
      </section>

      {isAdmin && showNewForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">Post Water Interruption Notice</h2>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="ann-title" className="block text-xs font-semibold text-slate-700 mb-1">
                Notice Title
              </label>
              <input
                id="ann-title"
                type="text"
                required
                placeholder="Example: Pipe Repair in Barangay Tibanga"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-2 focus:outline-sky-700"
              />
            </div>

            <div>
              <label htmlFor="ann-source" className="block text-xs font-semibold text-slate-700 mb-1">
                Source (e.g. ICWS)
              </label>
              <input
                id="ann-source"
                type="text"
                required
                placeholder="Iligan City Waterworks System (ICWS)"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-2 focus:outline-sky-700"
              />
            </div>

            <div>
              <label htmlFor="ann-url" className="block text-xs font-semibold text-slate-700 mb-1">
                Link (optional)
              </label>
              <input
                id="ann-url"
                type="url"
                placeholder="https://..."
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-2 focus:outline-sky-700"
              />
            </div>

            <div>
              <label htmlFor="ann-start" className="block text-xs font-semibold text-slate-700 mb-1">
                Water Off Time
              </label>
              <input
                id="ann-start"
                type="datetime-local"
                required
                value={scheduledStart}
                onChange={(e) => setScheduledStart(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl font-mono tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="ann-end" className="block text-xs font-semibold text-slate-700 mb-1">
                Expected Return Time
              </label>
              <input
                id="ann-end"
                type="datetime-local"
                required
                value={expectedEnd}
                onChange={(e) => setExpectedEnd(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl font-mono tabular-nums"
              />
            </div>

            <div className="md:col-span-2">
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">Affected Puroks</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {zones.map((z) => {
                  const checked = affectedZoneIds.includes(z.id);
                  return (
                    <label
                      key={z.id}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs cursor-pointer ${
                        checked
                          ? 'bg-sky-50 border-sky-300 text-sky-900 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleZone(z.id)}
                        className="accent-sky-700"
                      />
                      <span>{z.purokCode} · {z.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="ann-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                Details
              </label>
              <textarea
                id="ann-desc"
                rows={2}
                placeholder="Short explanation for residents..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl cursor-pointer"
            >
              {submitting ? 'Saving...' : 'Publish Notice'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {announcements.map((ann) => {
          const wasRevised = ann.expectedRestorationAt !== ann.initialExpectedRestorationAt;
          const historyOpen = Boolean(expandedHistoryIds[ann.id]);

          return (
            <article key={ann.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-800">
                    <Megaphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{ann.sourceName}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 mt-1">{ann.title}</h2>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {ann.sourceUrl && (
                    <a
                      href={ann.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                    >
                      Source <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => (revisingId === ann.id ? setRevisingId(null) : openRevisionForm(ann))}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      {revisingId === ann.id ? 'Close' : 'Update Time'}
                    </button>
                  )}
                </div>
              </div>

              {ann.description && <p className="text-sm text-slate-700">{ann.description}</p>}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Water Off</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {formatDateTime(ann.scheduledInterruptionAt)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Expected Back</span>
                  <span className="font-mono font-bold text-sky-800 tabular-nums">
                    {formatDateTime(ann.expectedRestorationAt)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Affected Puroks</span>
                  <span className="font-semibold text-slate-800">
                    {ann.affectedZoneIds.map((id) => zoneMap.get(id)?.purokCode ?? id).join(', ')}
                  </span>
                </div>
              </div>

              {wasRevised && ann.revisions.length > 0 && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedHistoryIds((prev) => ({ ...prev, [ann.id]: !prev[ann.id] }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" aria-hidden="true" />
                    {historyOpen
                      ? 'Hide earlier expected times'
                      : `Updated ${ann.revisions.length} time(s) · See earlier times`}
                  </button>

                  {historyOpen && (
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 pl-5 border-l border-slate-200">
                      <li>
                        Originally expected:{' '}
                        <strong className="font-mono text-slate-800">
                          {formatDateTime(ann.initialExpectedRestorationAt)}
                        </strong>
                      </li>
                      {ann.revisions.map((rev) => (
                        <li key={rev.id}>
                          Updated to{' '}
                          <strong className="font-mono text-sky-800">
                            {formatDateTime(rev.expectedRestorationAt)}
                          </strong>{' '}
                          — {rev.note}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {isAdmin && revisingId === ann.id && (
                <form
                  onSubmit={(e) => handleRevisionSubmit(e, ann.id)}
                  className="pt-4 border-t border-slate-200 space-y-3"
                >
                  {revError && (
                    <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                      {revError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        New Expected Time
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={revExpected}
                        onChange={(e) => setRevExpected(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Reason for Update
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Short note for residents..."
                        value={revNote}
                        onChange={(e) => setRevNote(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setRevisingId(null)}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={revSubmitting}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg cursor-pointer"
                    >
                      {revSubmitting ? 'Saving...' : 'Save Update'}
                    </button>
                  </div>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
