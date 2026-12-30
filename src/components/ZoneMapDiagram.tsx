import { useMemo, useState } from 'react';
import { WebGLZoneLayer } from './WebGLZoneLayer';
import type { Zone, ZoneSummary } from '../types';
import { getZoneVisualStyle } from '../lib/format';

interface ZoneMapDiagramProps {
  zones: Zone[];
  summaries: ZoneSummary[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
}

interface ZonePolygonConfig {
  zoneId: string;
  shortName: string;
  path: string;
  labelX: number;
  labelY: number;
}

// Organic Purok polygons modeled after Barangay Tibanga (Canaway), Iligan City:
// - West/NW edges border Brgy. Saray & Iligan Bay coastal corridor
// - Andres Bonifacio Ave. (National Highway) runs NE-to-SW through the center
// - MSU-IIT Campus anchors the center-east side of Bonifacio Ave.
// - East/SE borders Brgy. San Miguel & upland ridge; North borders Brgy. Santiago; South borders Brgy. Pala-o
const ZONE_LAYOUT: ZonePolygonConfig[] = [
  {
    zoneId: 'purok-4',
    shortName: 'Canaway North',
    path: 'M 142 96 L 350 66 L 318 228 L 112 246 L 96 168 Z',
    labelX: 222,
    labelY: 162,
  },
  {
    zoneId: 'purok-1',
    shortName: 'Upper Tibanga',
    path: 'M 358 66 L 568 88 L 638 186 L 462 214 L 326 226 Z',
    labelX: 472,
    labelY: 148,
  },
  {
    zoneId: 'purok-5',
    shortName: 'Canaway South',
    path: 'M 112 254 L 314 236 L 266 408 L 144 396 L 98 326 Z',
    labelX: 204,
    labelY: 322,
  },
  {
    zoneId: 'purok-2',
    shortName: 'MSU-IIT / Highway',
    path: 'M 322 234 L 462 222 L 642 194 L 664 298 L 486 332 L 296 322 Z',
    labelX: 484,
    labelY: 274,
  },
  {
    zoneId: 'purok-3',
    shortName: 'Tibanga Proper',
    path: 'M 294 330 L 474 340 L 434 454 L 272 414 Z',
    labelX: 372,
    labelY: 392,
  },
  {
    zoneId: 'purok-6',
    shortName: 'San Miguel Side',
    path: 'M 482 340 L 664 306 L 648 416 L 522 454 L 442 454 Z',
    labelX: 558,
    labelY: 390,
  },
];

export function ZoneMapDiagram({
  zones,
  summaries,
  selectedZoneId,
  onSelectZone,
}: ZoneMapDiagramProps) {
  const [webglReady, setWebglReady] = useState(false);
  const polygons = useMemo(() => ZONE_LAYOUT.flatMap((config) => {
    const summary = summaries.find((item) => item.zoneId === config.zoneId);
    if (!summary || !zones.some((zone) => zone.id === config.zoneId)) return [];
    return [{
      points: (config.path.match(/\d+/g) || []).map(Number),
      fill: getZoneVisualStyle(summary).fill,
    }];
  }), [zones, summaries]);
  const summaryMap = new Map(summaries.map((s) => [s.zoneId, s]));
  const zoneMap = new Map(zones.map((z) => [z.id, z]));

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Barangay Tibanga Purok Map</h2>
          <p className="text-sm text-slate-600">
            Tap any area around Andres Bonifacio Ave., MSU-IIT, or Canaway
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-500 mb-2" role="status">
        {webglReady ? 'WebGL map renderer active' : 'SVG map fallback · WebGL unavailable or initializing'}
      </p>
      <div className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-[#F4F7FA]">
        <WebGLZoneLayer polygons={polygons} onReady={setWebglReady} />
        <svg
          viewBox="0 0 760 510"
          className="relative w-full h-auto block select-none"
          role="img"
          aria-label="Map of Barangay Tibanga (Canaway), Iligan City showing Puroks 1 to 6 around Andres Bonifacio Avenue and MSU-IIT"
        >
          {/* Iligan Bay water edge hint on far left */}
          <path
            d="M 0 0 L 76 0 Q 52 180 62 340 Q 68 430 48 510 L 0 510 Z"
            fill="#E0F2FE"
          />
          <text
            x="28"
            y="255"
            textAnchor="middle"
            transform="rotate(-90 28 255)"
            className="fill-sky-700 font-semibold"
            style={{ fontSize: '12px', fontFamily: 'DM Sans, sans-serif', letterSpacing: '0.06em' }}
          >
            ILIGAN BAY
          </text>

          {/* Neighboring Iligan City barangay context labels */}
          <text
            x="455"
            y="34"
            textAnchor="middle"
            className="fill-slate-400 font-semibold"
            style={{ fontSize: '11px', fontFamily: 'DM Sans, sans-serif' }}
          >
            Brgy. Santiago
          </text>
          <text
            x="92"
            y="436"
            textAnchor="middle"
            className="fill-slate-400 font-semibold"
            style={{ fontSize: '11px', fontFamily: 'DM Sans, sans-serif' }}
          >
            Brgy. Saray
          </text>
          <text
            x="385"
            y="490"
            textAnchor="middle"
            className="fill-slate-400 font-semibold"
            style={{ fontSize: '11px', fontFamily: 'DM Sans, sans-serif' }}
          >
            Brgy. Pala-o / Villaverde
          </text>
          <text
            x="704"
            y="255"
            textAnchor="middle"
            transform="rotate(90 704 255)"
            className="fill-slate-400 font-semibold"
            style={{ fontSize: '11px', fontFamily: 'DM Sans, sans-serif' }}
          >
            Brgy. San Miguel
          </text>

          {/* Compass Indicator (North) */}
          <g transform="translate(706, 44)">
            <circle cx="0" cy="0" r="16" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
            <path d="M 0 -10 L 4 2 L 0 -1 L -4 2 Z" fill="#0369A1" />
            <text
              x="0"
              y="11"
              textAnchor="middle"
              className="fill-slate-700 font-bold"
              style={{ fontSize: '9px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              N
            </text>
          </g>

          {/* Clickable Purok Polygons */}
          {ZONE_LAYOUT.map((cfg) => {
            const zone = zoneMap.get(cfg.zoneId);
            const summary = summaryMap.get(cfg.zoneId);
            if (!zone || !summary) return null;

            const style = getZoneVisualStyle(summary);
            const isSelected = selectedZoneId === cfg.zoneId;

            let statusHeadline = 'No reports';
            if (summary.statusCategory === 'mixed') statusHeadline = 'Mixed status';
            else if (summary.statusCategory === 'no_water') statusHeadline = 'No water';
            else if (summary.statusCategory === 'weak_pressure') statusHeadline = 'Weak water';
            else if (summary.statusCategory === 'normal_supply') statusHeadline = 'Water is back';
            else if (summary.statusCategory === 'single_report') statusHeadline = '1 report only';

            let countsLine = 'No updates';
            if (summary.totalDistinctReporters === 1) {
              if (summary.noWaterCount === 1) countsLine = '1 No water';
              else if (summary.weakPressureCount === 1) countsLine = '1 Weak';
              else countsLine = '1 Normal';
            } else if (summary.totalDistinctReporters > 1) {
              countsLine = `${summary.noWaterCount} No · ${summary.weakPressureCount} Weak · ${summary.normalSupplyCount} OK`;
            }

            return (
              <g
                key={cfg.zoneId}
                role="button"
                tabIndex={0}
                aria-label={`${zone.purokCode} ${zone.name}: ${statusHeadline}. ${countsLine}`}
                aria-pressed={isSelected}
                onClick={() => onSelectZone(cfg.zoneId)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectZone(cfg.zoneId);
                  }
                }}
                className="cursor-pointer outline-none group"
              >
                <path
                  d={cfg.path}
                  fill={webglReady ? 'transparent' : style.fill}
                  stroke={isSelected ? '#0369A1' : style.stroke}
                  strokeWidth={isSelected ? 4 : 2}
                  strokeLinejoin="round"
                  className="transition-opacity duration-150 group-hover:opacity-90"
                />

                <text
                  x={cfg.labelX}
                  y={cfg.labelY - 14}
                  textAnchor="middle"
                  className="fill-slate-900 font-bold"
                  style={{ fontSize: '14px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  {zone.purokCode} · {cfg.shortName}
                </text>

                <text
                  x={cfg.labelX}
                  y={cfg.labelY + 6}
                  textAnchor="middle"
                  className="fill-slate-800 font-semibold"
                  style={{ fontSize: '12.5px', fontFamily: 'DM Sans, sans-serif' }}
                >
                  {statusHeadline}
                </text>

                <text
                  x={cfg.labelX}
                  y={cfg.labelY + 24}
                  textAnchor="middle"
                  className="fill-slate-700"
                  style={{ fontSize: '11.5px', fontFamily: 'DM Sans, sans-serif' }}
                >
                  {countsLine}
                </text>
              </g>
            );
          })}

          {/* Major Real Road Overlay: Andres Bonifacio Ave. (National Highway) */}
          <path
            id="bonifacio-road"
            d="M 358 46 L 318 228 L 266 432"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="10"
            strokeLinecap="round"
            pointerEvents="none"
          />
          <path
            d="M 358 46 L 318 228 L 266 432"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="2"
            strokeDasharray="6 4"
            pointerEvents="none"
          />

          {/* Secondary Arterial: Canaway / Coastal Connector & Upper Tibanga Road */}
          <path
            d="M 88 248 L 318 228 L 656 188"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.85"
            pointerEvents="none"
          />
          <path
            d="M 88 248 L 318 228 L 656 188"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1.5"
            pointerEvents="none"
          />

          {/* Highway Label Pill */}
          <g transform="translate(246, 214)" pointerEvents="none">
            <rect width="136" height="20" rx="4" fill="#0F172A" fillOpacity="0.82" />
            <text
              x="68"
              y="13.5"
              textAnchor="middle"
              className="fill-white font-semibold"
              style={{ fontSize: '9.5px', fontFamily: 'DM Sans, sans-serif' }}
            >
              Andres Bonifacio Ave.
            </text>
          </g>

          {/* Key Landmarks on the Actual Map */}
          {/* MSU-IIT Campus Marker */}
          <g transform="translate(362, 236)" pointerEvents="none">
            <rect width="92" height="20" rx="4" fill="#FFFFFF" stroke="#0369A1" strokeWidth="1" />
            <text
              x="46"
              y="13.5"
              textAnchor="middle"
              className="fill-sky-900 font-bold"
              style={{ fontSize: '9.5px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              MSU-IIT Campus
            </text>
          </g>

          {/* Barangay Hall Marker */}
          <g transform="translate(318, 336)" pointerEvents="none">
            <rect width="110" height="20" rx="4" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
            <text
              x="55"
              y="13.5"
              textAnchor="middle"
              className="fill-slate-800 font-semibold"
              style={{ fontSize: '9.5px', fontFamily: 'DM Sans, sans-serif' }}
            >
              Tibanga Brgy. Hall
            </text>
          </g>

          {/* Adventist Medical Center Marker */}
          <g transform="translate(514, 424)" pointerEvents="none">
            <rect width="118" height="20" rx="4" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
            <text
              x="59"
              y="13.5"
              textAnchor="middle"
              className="fill-slate-800 font-semibold"
              style={{ fontSize: '9.5px', fontFamily: 'DM Sans, sans-serif' }}
            >
              Adventist Medical Ctr
            </text>
          </g>
        </svg>
      </div>

      {/* Simple Color Key */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-700">
        <span className="inline-flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-sm bg-red-100 border border-red-600 inline-block" aria-hidden="true" />
          No water
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-sm bg-amber-100 border border-amber-600 inline-block" aria-hidden="true" />
          Weak or Mixed
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-sm bg-emerald-100 border border-emerald-600 inline-block" aria-hidden="true" />
          Water is back
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-sm bg-slate-100 border border-slate-400 inline-block" aria-hidden="true" />
          No reports yet
        </span>
      </div>
    </div>
  );
}
