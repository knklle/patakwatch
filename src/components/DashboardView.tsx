import { useState } from 'react';
import { ArrowRight, Droplets, LogOut, Megaphone, Trash2, User } from 'lucide-react';
import type { BootstrapPayload, ZoneSummary } from '../types';
import { formatClockTime, formatRelativeMinutes, STATUS_META } from '../lib/format';
import { StatusIcon } from './StatusIcon';
import { ZoneMapDiagram } from './ZoneMapDiagram';
import type { AppView } from './TopBar';

interface DashboardViewProps {
  data: BootstrapPayload;
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
  windowHours: number;
  onChangeWindowHours: (hours: number) => void;
  onOpenReportModal: (defaultZoneId?: string) => void;
  onOpenAuthModal: () => void;
  onLogout: () => void;
  onDeleteReport: (reportId: string) => void;
  onNavigate: (view: AppView) => void;
}

const WINDOW_OPTIONS = [
  { hours: 1, label: '1 hr' },
  { hours: 3, label: '3 hrs' },
  { hours: 6, label: '6 hrs' },
  { hours: 24, label: '24 hrs' },
];

export function DashboardView({
  data,
  selectedZoneId,
  onSelectZone,
  windowHours,
  onChangeWindowHours,
  onOpenReportModal,
  onOpenAuthModal,
  onLogout,
  onDeleteReport,
  onNavigate,
}: DashboardViewProps) {
  const { zones, summaries, announcements, currentUser } = data;
  const [showAllComments, setShowAllComments] = useState(false);

  const selectedZone = zones.find((z) => z.id === selectedZoneId) ?? zones[0];
  const selectedSummary: ZoneSummary =
    summaries.find((s) => s.zoneId === selectedZone.id) ?? {
      zoneId: selectedZone.id,
      totalDistinctReporters: 0,
      rawReportsInWindow: 0,
      noWaterCount: 0,
      weakPressureCount: 0,
      normalSupplyCount: 0,
      latestReportAt: null,
      latestNormalAt: null,
      statusCategory: 'no_reports',
      statusText: 'No recent reports',
      reports: [],
    };

  const primaryAnnouncement = announcements[0] ?? null;
  const zoneMap = new Map(zones.map((z) => [z.id, z]));
  const visibleReports = showAllComments ? selectedSummary.reports : selectedSummary.reports.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Calm Welcome & Primary Action Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-sky-800">
            Iligan City · {data.barangay}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Check if water is back in your area
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl">
            See real reports from neighbors in each Purok and compare them with utility advisories.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenReportModal(selectedZone.id)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <Droplets className="w-5 h-5" aria-hidden="true" />
            Report My Water
          </button>
        </div>
      </section>

      {/* Compact Account & Time Window Toolbar */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
          <User className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
          {currentUser ? (
            <>
              <span>
                Signed in as <strong className="text-slate-900">{currentUser.name}</strong> (
                {zoneMap.get(currentUser.zoneId)?.purokCode})
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="font-medium text-sky-700 hover:underline cursor-pointer"
              >
                Switch user
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 cursor-pointer ml-1"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <span>Not signed in</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="font-semibold text-sky-700 hover:underline cursor-pointer"
              >
                Sign in or create account to report
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Show reports from last:</span>
          <div
            role="group"
            aria-label="Time window"
            className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg"
          >
            {WINDOW_OPTIONS.map((opt) => {
              const active = windowHours === opt.hours;
              return (
                <button
                  key={opt.hours}
                  type="button"
                  onClick={() => onChangeWindowHours(opt.hours)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                    active ? 'bg-sky-700 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Utility Notice Summary Strip (1 concise line) */}
      {primaryAnnouncement && (
        <section className="bg-sky-50/80 border border-sky-200 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-sm text-slate-800">
            <Megaphone className="w-4 h-4 text-sky-700 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>
              <strong>Latest ICWS Notice:</strong> Water expected back at{' '}
              <strong className="font-mono tabular-nums text-sky-900">
                {formatClockTime(primaryAnnouncement.expectedRestorationAt)}
              </strong>{' '}
              ({primaryAnnouncement.title})
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('timeline')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-800 hover:text-sky-950 shrink-0 cursor-pointer"
          >
            Compare with reports <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Main Split: Zone Map (Left) + Selected Purok Card (Right) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <ZoneMapDiagram
            zones={zones}
            summaries={summaries}
            selectedZoneId={selectedZone.id}
            onSelectZone={(id) => {
              onSelectZone(id);
              setShowAllComments(false);
            }}
          />
        </div>

        {/* Selected Purok Simple Breakdown */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <p className="text-xs font-medium text-slate-500">Selected Area · Last {windowHours}h</p>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                {selectedZone.purokCode} — {selectedZone.name}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{selectedZone.landmark}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenReportModal(selectedZone.id)}
              className="px-3.5 py-2 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Report here
            </button>
          </div>

          {selectedSummary.totalDistinctReporters === 0 ? (
            <div className="py-8 px-4 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-2">
              <p className="text-base font-semibold text-slate-800">No recent reports</p>
              <p className="text-sm text-slate-600">
                Nobody in {selectedZone.purokCode} has reported in the last {windowHours}{' '}
                {windowHours === 1 ? 'hour' : 'hours'}.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {selectedSummary.totalDistinctReporters === 1 && (
                <p className="text-xs font-medium text-slate-600 bg-slate-100 px-3 py-2 rounded-lg">
                  Only 1 recent report so far — not enough to confirm the whole Purok.
                </p>
              )}

              {/* 3 Big Clear Status Rows */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-3 rounded-xl bg-red-50 border border-red-200">
                  <div className="flex justify-center mb-1">
                    <StatusIcon status="no_water" className="w-5 h-5" />
                  </div>
                  <div className="text-2xl font-bold text-red-700 tabular-nums">
                    {selectedSummary.noWaterCount}
                  </div>
                  <div className="text-xs font-semibold text-red-800 mt-0.5">No water</div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="flex justify-center mb-1">
                    <StatusIcon status="weak_pressure" className="w-5 h-5" />
                  </div>
                  <div className="text-2xl font-bold text-amber-800 tabular-nums">
                    {selectedSummary.weakPressureCount}
                  </div>
                  <div className="text-xs font-semibold text-amber-900 mt-0.5">Weak</div>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="flex justify-center mb-1">
                    <StatusIcon status="normal_supply" className="w-5 h-5" />
                  </div>
                  <div className="text-2xl font-bold text-emerald-700 tabular-nums">
                    {selectedSummary.normalSupplyCount}
                  </div>
                  <div className="text-xs font-semibold text-emerald-800 mt-0.5">Normal</div>
                </div>
              </div>
            </div>
          )}

          {/* Clean Recent Notes List */}
          <div className="pt-2 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 mb-2">
              Latest Neighbor Updates
            </h3>

            {selectedSummary.reports.length === 0 ? (
              <p className="text-sm text-slate-500 py-2">
                Tap "Report here" to share what your water looks like right now.
              </p>
            ) : (
              <div className="space-y-3">
                {visibleReports.map((rep) => {
                  const meta = STATUS_META[rep.status];
                  const canDelete =
                    currentUser && (currentUser.role === 'admin' || currentUser.id === rep.userId);
                  return (
                    <div
                      key={rep.id}
                      className="py-2.5 border-b border-slate-100 last:border-b-0 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <StatusIcon status={rep.status} className="w-4 h-4" />
                          <span className={`text-sm font-semibold ${meta.textColor}`}>
                            {meta.shortLabel}
                          </span>
                          <span className="text-slate-300" aria-hidden="true">·</span>
                          <span className="text-xs text-slate-600 truncate">{rep.reporterLabel}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-mono text-slate-500 tabular-nums">
                            {formatRelativeMinutes(rep.createdAt)}
                          </span>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => onDeleteReport(rep.id)}
                              title="Delete report"
                              aria-label="Delete report"
                              className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      {rep.comment && (
                        <p className="text-sm text-slate-700 pl-6">{rep.comment}</p>
                      )}
                    </div>
                  );
                })}

                {selectedSummary.reports.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setShowAllComments((v) => !v)}
                    className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer pt-1"
                  >
                    {showAllComments
                      ? 'Show fewer updates'
                      : `Show all ${selectedSummary.reports.length} updates`}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Simple All-Puroks Overview Table */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">All Puroks at a Glance</h2>
          <span className="text-xs text-slate-500">Tap any row to view</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Area</th>
                <th className="py-3 px-4">Situation</th>
                <th className="py-3 px-4 text-right">No Water</th>
                <th className="py-3 px-4 text-right">Weak</th>
                <th className="py-3 px-4 text-right">Normal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {zones.map((zone) => {
                const s = summaries.find((x) => x.zoneId === zone.id);
                if (!s) return null;
                const isSelected = zone.id === selectedZone.id;
                return (
                  <tr
                    key={zone.id}
                    onClick={() => onSelectZone(zone.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {zone.purokCode} · {zone.name}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{s.statusText}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-red-700 font-semibold">
                      {s.noWaterCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-700 font-semibold">
                      {s.weakPressureCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                      {s.normalSupplyCount}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
