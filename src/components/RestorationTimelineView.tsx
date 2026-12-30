import { useMemo, useState } from 'react';
import { Megaphone } from 'lucide-react';
import type { BootstrapPayload, UtilityAnnouncement, WaterReport } from '../types';
import { formatClockTime, STATUS_META } from '../lib/format';
import { StatusIcon } from './StatusIcon';

interface RestorationTimelineViewProps {
  data: BootstrapPayload;
  onOpenReportModal: (defaultZoneId?: string) => void;
}

type TimelineItem =
  | {
      kind: 'utility_event';
      id: string;
      timestamp: string;
      title: string;
      detail: string;
    }
  | {
      kind: 'resident_report';
      id: string;
      timestamp: string;
      report: WaterReport;
    };

export function RestorationTimelineView({ data, onOpenReportModal }: RestorationTimelineViewProps) {
  const { announcements, allReports, zones } = data;
  const [selectedAnnId, setSelectedAnnId] = useState<string>(announcements[0]?.id ?? '');
  const [zoneFilter, setZoneFilter] = useState<string>('all_affected');

  const selectedAnnouncement: UtilityAnnouncement | null =
    announcements.find((a) => a.id === selectedAnnId) ?? announcements[0] ?? null;

  const zoneMap = useMemo(() => new Map(zones.map((z) => [z.id, z])), [zones]);

  const comparison = useMemo(() => {
    if (!selectedAnnouncement) {
      return {
        filteredReports: [] as WaterReport[],
        stillNoWaterCount: 0,
        weakAfterCount: 0,
        earliestNormal: null as WaterReport | null,
        normalCount: 0,
      };
    }

    const startWindowMs = new Date(selectedAnnouncement.scheduledInterruptionAt).getTime() - 30 * 60 * 1000;
    const initialExpectedMs = new Date(selectedAnnouncement.initialExpectedRestorationAt).getTime();

    const targetZoneIds =
      zoneFilter === 'all_affected' ? selectedAnnouncement.affectedZoneIds : [zoneFilter];

    const matchingReports = allReports
      .filter((r) => {
        const ts = new Date(r.createdAt).getTime();
        return ts >= startWindowMs && targetZoneIds.includes(r.zoneId);
      })
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    const afterInitial = matchingReports.filter(
      (r) => new Date(r.createdAt).getTime() >= initialExpectedMs,
    );

    const latestPerUserAfter = new Map<string, WaterReport>();
    for (const r of afterInitial) {
      latestPerUserAfter.set(r.userId, r);
    }
    const dedupedAfter = Array.from(latestPerUserAfter.values());

    const stillNoWaterCount = dedupedAfter.filter((r) => r.status === 'no_water').length;
    const weakAfterCount = dedupedAfter.filter((r) => r.status === 'weak_pressure').length;
    const normalReports = matchingReports.filter((r) => r.status === 'normal_supply');

    return {
      filteredReports: matchingReports,
      stillNoWaterCount,
      weakAfterCount,
      earliestNormal: normalReports[0] ?? null,
      normalCount: normalReports.length,
    };
  }, [selectedAnnouncement, allReports, zoneFilter]);

  const timelineItems = useMemo(() => {
    if (!selectedAnnouncement) return [];
    const items: TimelineItem[] = [];
    const hasRevisions = selectedAnnouncement.revisions.length > 0;

    items.push({
      kind: 'utility_event',
      id: `u-start-${selectedAnnouncement.id}`,
      timestamp: selectedAnnouncement.scheduledInterruptionAt,
      title: 'Water turned off (ICWS schedule)',
      detail: selectedAnnouncement.sourceName,
    });

    items.push({
      kind: 'utility_event',
      id: `u-init-${selectedAnnouncement.id}`,
      timestamp: selectedAnnouncement.initialExpectedRestorationAt,
      title: hasRevisions
        ? 'First expected return time'
        : 'Expected return time (ICWS)',
      detail: hasRevisions ? 'Original estimate before update' : 'Announced return target',
    });

    for (const rev of selectedAnnouncement.revisions) {
      items.push({
        kind: 'utility_event',
        id: `u-rev-${rev.id}`,
        timestamp: rev.updatedAt,
        title: `Updated return time: ${formatClockTime(rev.expectedRestorationAt)}`,
        detail: rev.note,
      });
    }

    for (const rep of comparison.filteredReports) {
      items.push({
        kind: 'resident_report',
        id: `r-${rep.id}`,
        timestamp: rep.createdAt,
        report: rep,
      });
    }

    return items.sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );
  }, [selectedAnnouncement, comparison.filteredReports]);

  if (!selectedAnnouncement) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">Compare ICWS Times vs. Neighbors</h1>
        <p className="text-sm text-slate-600 mt-2">
          No utility notices posted yet.
        </p>
      </div>
    );
  }

  const wasRevised =
    selectedAnnouncement.expectedRestorationAt !== selectedAnnouncement.initialExpectedRestorationAt;

  return (
    <div className="space-y-6">
      {/* Calm Header & Simple Pickers */}
      <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Promised Time vs. Real Reports
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            See what time water was expected back compared to what neighbors actually experienced.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="ann-select" className="block text-xs font-semibold text-slate-600 mb-1">
              Notice
            </label>
            <select
              id="ann-select"
              value={selectedAnnouncement.id}
              onChange={(e) => {
                setSelectedAnnId(e.target.value);
                setZoneFilter('all_affected');
              }}
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-2 focus:outline-sky-700"
            >
              {announcements.map((ann) => (
                <option key={ann.id} value={ann.id}>
                  {ann.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="zone-filter" className="block text-xs font-semibold text-slate-600 mb-1">
              Purok
            </label>
            <select
              id="zone-filter"
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-2 focus:outline-sky-700"
            >
              <option value="all_affected">All affected Puroks</option>
              {selectedAnnouncement.affectedZoneIds.map((zid) => {
                const z = zoneMap.get(zid);
                if (!z) return null;
                return (
                  <option key={zid} value={zid}>
                    {z.purokCode} — {z.name}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </section>

      {/* 3 Simple Comparison Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-semibold text-sky-800">ICWS Expected Return</div>
          <div className="mt-1.5 text-3xl font-bold text-slate-900 tabular-nums">
            {formatClockTime(selectedAnnouncement.expectedRestorationAt)}
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            {wasRevised
              ? `Changed from ${formatClockTime(selectedAnnouncement.initialExpectedRestorationAt)}`
              : selectedAnnouncement.sourceName}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-semibold text-red-700">Still No Water After That</div>
          <div className="mt-1.5 text-3xl font-bold text-slate-900 tabular-nums">
            {comparison.stillNoWaterCount} {comparison.stillNoWaterCount === 1 ? 'person' : 'people'}
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            {comparison.weakAfterCount > 0
              ? `Plus ${comparison.weakAfterCount} with weak water`
              : `Reported dry after ${formatClockTime(selectedAnnouncement.initialExpectedRestorationAt)}`}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-semibold text-emerald-700">Normal Water Reported</div>
          <div className="mt-1.5 text-3xl font-bold text-slate-900 tabular-nums">
            {comparison.earliestNormal
              ? `${formatClockTime(comparison.earliestNormal.createdAt)} onward`
              : 'None yet'}
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            {comparison.normalCount > 0
              ? `${comparison.normalCount} neighbors confirmed normal flow`
              : 'No normal water reports in this area yet'}
          </p>
        </div>
      </section>

      {/* Clean Chronological List */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Step-by-Step Timeline</h2>
          <button
            type="button"
            onClick={() => onOpenReportModal(zoneFilter === 'all_affected' ? undefined : zoneFilter)}
            className="px-4 py-2 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl cursor-pointer"
          >
            Add My Report
          </button>
        </div>

        <ol className="space-y-3">
          {timelineItems.map((item) => {
            const timeStr = formatClockTime(item.timestamp);

            if (item.kind === 'utility_event') {
              return (
                <li
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 p-3.5 rounded-xl bg-sky-50 border border-sky-200"
                >
                  <div className="sm:w-20 shrink-0 font-mono text-sm font-bold text-sky-900 tabular-nums">
                    {timeStr}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Megaphone className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
                      <span>{item.title}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5 pl-6">{item.detail}</p>
                  </div>
                </li>
              );
            }

            const rep = item.report;
            const zone = zoneMap.get(rep.zoneId);
            const meta = STATUS_META[rep.status];

            return (
              <li
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5 p-3.5 rounded-xl border border-slate-200 bg-white"
              >
                <div className="sm:w-20 shrink-0 font-mono text-sm text-slate-600 tabular-nums pt-0.5">
                  {timeStr}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StatusIcon status={rep.status} className="w-4 h-4" />
                      <span className={`text-sm font-bold ${meta.textColor}`}>{meta.shortLabel}</span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-sm font-medium text-slate-800">
                        {zone ? zone.purokCode : rep.zoneId}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">{rep.reporterLabel}</span>
                  </div>
                  {rep.comment && <p className="text-sm text-slate-700 mt-1">{rep.comment}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
