import type { WaterStatus, ZoneSummary } from '../types';

export function formatClockTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeMinutes(iso: string | null, nowMs = Date.now()): string {
  if (!iso) return 'No timestamp';
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) return '—';
  const diffMins = Math.round((nowMs - ms) / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const hrs = Math.floor(diffMins / 60);
  const rem = diffMins % 60;
  if (hrs < 24) return rem > 0 ? `${hrs}h ${rem}m ago` : `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function toLocalDateTimeInputValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const offsetMs = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
}

export const STATUS_META: Record<
  WaterStatus,
  {
    label: string;
    shortLabel: string;
    description: string;
    textColor: string;
    surfaceBg: string;
    borderColor: string;
    dotColor: string;
  }
> = {
  no_water: {
    label: 'No water',
    shortLabel: 'No water',
    description: 'Tap is completely dry with no running flow.',
    textColor: 'text-red-700',
    surfaceBg: 'bg-red-50',
    borderColor: 'border-red-200',
    dotColor: 'bg-red-600',
  },
  weak_pressure: {
    label: 'Weak water pressure',
    shortLabel: 'Weak pressure',
    description: 'Slow trickle or intermittent low-pressure flow.',
    textColor: 'text-amber-800',
    surfaceBg: 'bg-amber-50',
    borderColor: 'border-amber-200',
    dotColor: 'bg-amber-500',
  },
  normal_supply: {
    label: 'Normal water supply',
    shortLabel: 'Normal supply',
    description: 'Steady water pressure restored at normal flow.',
    textColor: 'text-emerald-700',
    surfaceBg: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    dotColor: 'bg-emerald-600',
  },
};

export function getZoneVisualStyle(summary: ZoneSummary): {
  fill: string;
  stroke: string;
  textClass: string;
  badgeLabel: string;
} {
  switch (summary.statusCategory) {
    case 'no_reports':
      return {
        fill: '#F1F5F9',
        stroke: '#CBD5E1',
        textClass: 'text-slate-600',
        badgeLabel: 'No recent reports',
      };
    case 'single_report':
      return {
        fill: '#F8FAFC',
        stroke: '#94A3B8',
        textClass: 'text-slate-700',
        badgeLabel: summary.statusText,
      };
    case 'mixed':
      return {
        fill: '#FEF3C7',
        stroke: '#D97706',
        textClass: 'text-amber-800',
        badgeLabel: 'Mixed reports',
      };
    case 'no_water':
      return {
        fill: '#FEE2E2',
        stroke: '#DC2626',
        textClass: 'text-red-700',
        badgeLabel: 'No water reported',
      };
    case 'weak_pressure':
      return {
        fill: '#FEF3C7',
        stroke: '#D97706',
        textClass: 'text-amber-800',
        badgeLabel: 'Weak pressure reported',
      };
    case 'normal_supply':
      return {
        fill: '#DCFCE7',
        stroke: '#16A34A',
        textClass: 'text-emerald-700',
        badgeLabel: 'Normal supply reported',
      };
  }
}
