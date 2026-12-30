import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  AnnouncementRevision,
  BootstrapPayload,
  DemoAccountHint,
  PublicUser,
  UserRole,
  UtilityAnnouncement,
  WaterReport,
  WaterStatus,
  Zone,
  ZoneSummary,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const CITY_NAME = 'Iligan City';
const BARANGAY_NAME = 'Barangay Tibanga';
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const liveClients = new Set<express.Response>();
const DEMO_MODE = process.env.DEMO_MODE === 'true' || process.env.NODE_ENV !== 'production';
const DB_FILE = path.join(DATA_DIR, 'patakwatch-db.json');

interface StoredUser extends PublicUser {
  passwordHash: string;
}

interface SessionRecord {
  token: string;
  userId: string;
  createdAt: string;
}

interface DatabaseSchema {
  city: string;
  barangay: string;
  zones: Zone[];
  users: StoredUser[];
  reports: WaterReport[];
  announcements: UtilityAnnouncement[];
  sessions: SessionRecord[];
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(`patakwatch:${password}`).digest('hex');
}

function toPublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _ignored, ...rest } = user;
  return rest;
}

function minutesAgo(mins: number, baseTime = Date.now()): string {
  return new Date(baseTime - mins * 60 * 1000).toISOString();
}

function createInitialSeedData(): DatabaseSchema {
  const now = Date.now();

  const zones: Zone[] = [
    {
      id: 'purok-1',
      purokCode: 'Purok 1',
      name: 'Upper Tibanga',
      landmark: 'Elevated Reservoir & Upper Ridge Road',
      elevationNote: 'Upper ICWS feeder line',
    },
    {
      id: 'purok-2',
      purokCode: 'Purok 2',
      name: 'MSU-IIT / Bonifacio Ave.',
      landmark: 'MSU-IIT Campus & Andres Bonifacio Ave.',
      elevationNote: 'National highway trunk line',
    },
    {
      id: 'purok-3',
      purokCode: 'Purok 3',
      name: 'Tibanga Proper & Hall',
      landmark: 'Tibanga Barangay Hall & Gymnasium',
      elevationNote: 'Central residential branch',
    },
    {
      id: 'purok-4',
      purokCode: 'Purok 4',
      name: 'Canaway North',
      landmark: 'Canaway Road & Santiago Side',
      elevationNote: 'Western residential pocket',
    },
    {
      id: 'purok-5',
      purokCode: 'Purok 5',
      name: 'Canaway South',
      landmark: 'Saray-Tibanga Boundary & Coastal Spur',
      elevationNote: 'Tail-end western line',
    },
    {
      id: 'purok-6',
      purokCode: 'Purok 6',
      name: 'San Miguel Side',
      landmark: 'Adventist Medical Center & San Miguel Border',
      elevationNote: 'Southeastern spur',
    },
  ];

  const defaultResHash = hashPassword('water123');
  const adminHash = hashPassword('admin123');

  const users: StoredUser[] = [
    {
      id: 'usr-admin-1',
      name: 'Engr. Mateo Villanueva',
      email: 'admin@patakwatch.local',
      role: 'admin',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-2',
      isSample: true,
      createdAt: minutesAgo(600, now),
      passwordHash: adminHash,
    },
    {
      id: 'usr-res-1',
      name: 'Elena Cruz',
      email: 'elena@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-3',
      isSample: true,
      createdAt: minutesAgo(580, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-2',
      name: 'Marco Bautista',
      email: 'marco@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-3',
      isSample: true,
      createdAt: minutesAgo(570, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-3',
      name: 'Teresa Mendoza',
      email: 'teresa@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-3',
      isSample: true,
      createdAt: minutesAgo(560, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-4',
      name: 'Ramon Aquino',
      email: 'ramon@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-3',
      isSample: true,
      createdAt: minutesAgo(550, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-5',
      name: 'Lorna Navarro',
      email: 'lorna@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-3',
      isSample: true,
      createdAt: minutesAgo(540, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-6',
      name: 'Danilo Reyes',
      email: 'danilo@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-3',
      isSample: true,
      createdAt: minutesAgo(530, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-7',
      name: 'Grace Tolentino',
      email: 'grace@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-3',
      isSample: true,
      createdAt: minutesAgo(520, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-8',
      name: 'Noel Pangilinan',
      email: 'noel@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-3',
      isSample: true,
      createdAt: minutesAgo(510, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-9',
      name: 'Carla Santos',
      email: 'carla@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-2',
      isSample: true,
      createdAt: minutesAgo(500, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-10',
      name: 'Paolo Mercado',
      email: 'paolo@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-2',
      isSample: true,
      createdAt: minutesAgo(495, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-11',
      name: 'Bea Dizon',
      email: 'bea@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-1',
      isSample: true,
      createdAt: minutesAgo(490, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-12',
      name: 'Arnel Castillo',
      email: 'arnel@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-1',
      isSample: true,
      createdAt: minutesAgo(485, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-13',
      name: 'Jose Lim',
      email: 'jose@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-4',
      isSample: true,
      createdAt: minutesAgo(480, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-14',
      name: 'Maricel Ocampo',
      email: 'maricel@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-4',
      isSample: true,
      createdAt: minutesAgo(475, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-15',
      name: 'Kevin Soriano',
      email: 'kevin@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-4',
      isSample: true,
      createdAt: minutesAgo(470, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-16',
      name: 'Myrna Velasco',
      email: 'myrna@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-5',
      isSample: true,
      createdAt: minutesAgo(465, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-17',
      name: 'Rico Fernandez',
      email: 'rico@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-6',
      isSample: true,
      createdAt: minutesAgo(460, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-18',
      name: 'Hannah Sarmiento',
      email: 'hannah@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-3',
      isSample: true,
      createdAt: minutesAgo(455, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-19',
      name: 'Victor Alcantara',
      email: 'victor@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-3',
      isSample: true,
      createdAt: minutesAgo(450, now),
      passwordHash: defaultResHash,
    },
    {
      id: 'usr-res-20',
      name: 'Jessa Magno',
      email: 'jessa@resident.local',
      role: 'resident',
      city: CITY_NAME,
      barangay: BARANGAY_NAME,
      zoneId: 'purok-1',
      isSample: true,
      createdAt: minutesAgo(445, now),
      passwordHash: defaultResHash,
    },
  ];

  // Sample Utility Announcement:
  // Scheduled interruption 240m (4h) ago; originally expected restoration 90m ago;
  // Admin posted a revision 55m ago moving expected restoration to 45m ago.
  const announcements: UtilityAnnouncement[] = [
    {
      id: 'ann-1',
      title: 'Emergency Gate Valve Replacement — Tibanga Mainline (Iligan City)',
      sourceName: 'Iligan City Waterworks System (ICWS) Advisory #2026-41',
      sourceUrl: 'https://icws.iligancity.example.gov.ph/advisories/2026-41',
      affectedZoneIds: ['purok-1', 'purok-2', 'purok-3', 'purok-4', 'purok-5'],
      scheduledInterruptionAt: minutesAgo(240, now),
      initialExpectedRestorationAt: minutesAgo(90, now),
      expectedRestorationAt: minutesAgo(45, now),
      description:
        'Unplanned isolation of the 200mm primary distribution valve along Upper Tibanga Feeder (Iligan City) to repair a leaking flange. Gradual line repressurization will follow completion.',
      createdBy: 'Engr. Mateo Villanueva',
      createdAt: minutesAgo(250, now),
      isSample: true,
      revisions: [
        {
          id: 'rev-1',
          expectedRestorationAt: minutesAgo(45, now),
          note: 'ICWS valve seating took longer than planned; crew started flushing and slow repressurization from Purok 1 Upper Tibanga downward.',
          updatedBy: 'Engr. Mateo Villanueva',
          updatedAt: minutesAgo(55, now),
        },
      ],
    },
    {
      id: 'ann-2',
      title: 'Scheduled Hydrant Flushing Notice (San Miguel Border Spur, Iligan City)',
      sourceName: 'Barangay Tibanga Water Committee Bulletin #18',
      sourceUrl: 'https://tibanga.iligancity.example.gov.ph/water-bulletin-18',
      affectedZoneIds: ['purok-6'],
      scheduledInterruptionAt: minutesAgo(360, now),
      initialExpectedRestorationAt: minutesAgo(270, now),
      expectedRestorationAt: minutesAgo(270, now),
      description:
        'Routine morning sediment flushing near Adventist Medical Center & San Miguel border in Barangay Tibanga, Iligan City. Normal flow expected to stabilize shortly after flushing.',
      createdBy: 'Engr. Mateo Villanueva',
      createdAt: minutesAgo(420, now),
      isSample: true,
      revisions: [],
    },
  ];

  const reports: WaterReport[] = [
    // Purok 6 older report (5h ago -> outside 1h and 3h windows)
    {
      id: 'rep-1',
      userId: 'usr-res-17',
      reporterLabel: 'Rico F. (Sample)',
      zoneId: 'purok-6',
      status: 'normal_supply',
      comment: 'Flushing finished and pressure looks normal near Adventist Medical Center.',
      createdAt: minutesAgo(255, now),
      isSample: true,
    },
    // Early outage confirmations right after interruption & after initial 90m-ago expected restoration
    {
      id: 'rep-2',
      userId: 'usr-res-2',
      reporterLabel: 'Marco B. (Sample)',
      zoneId: 'purok-3',
      status: 'no_water',
      comment: 'Still completely dry near Tibanga Gym past the expected restoration window.',
      createdAt: minutesAgo(82, now),
      isSample: true,
    },
    {
      id: 'rep-3',
      userId: 'usr-res-11',
      reporterLabel: 'Bea D. (Sample)',
      zoneId: 'purok-1',
      status: 'weak_pressure',
      comment: 'Slow trickle starting near Upper Ridge Road.',
      createdAt: minutesAgo(52, now),
      isSample: true,
    },
    // Purok 3 — Within last hour (mixed reports!)
    {
      id: 'rep-4',
      userId: 'usr-res-1',
      reporterLabel: 'Elena C. (Sample)',
      zoneId: 'purok-3',
      status: 'no_water',
      comment: 'Tap still dry near Barangay Hall alley.',
      createdAt: minutesAgo(42, now),
      isSample: true,
    },
    {
      id: 'rep-5',
      userId: 'usr-res-2',
      reporterLabel: 'Marco B. (Sample)',
      zoneId: 'purok-3',
      status: 'weak_pressure',
      comment: 'Update: hearing air in pipes and getting a thin trickle now.',
      createdAt: minutesAgo(28, now),
      isSample: true,
    },
    {
      id: 'rep-6',
      userId: 'usr-res-3',
      reporterLabel: 'Teresa M. (Sample)',
      zoneId: 'purok-3',
      status: 'no_water',
      comment: 'No water yet on inner street behind Tibanga Hall.',
      createdAt: minutesAgo(36, now),
      isSample: true,
    },
    {
      id: 'rep-7',
      userId: 'usr-res-4',
      reporterLabel: 'Ramon A. (Sample)',
      zoneId: 'purok-3',
      status: 'no_water',
      comment: 'Still dry as of check.',
      createdAt: minutesAgo(31, now),
      isSample: true,
    },
    {
      id: 'rep-8',
      userId: 'usr-res-5',
      reporterLabel: 'Lorna N. (Sample)',
      zoneId: 'purok-3',
      status: 'no_water',
      comment: 'Only air when opening the faucet.',
      createdAt: minutesAgo(24, now),
      isSample: true,
    },
    {
      id: 'rep-9',
      userId: 'usr-res-6',
      reporterLabel: 'Danilo R. (Sample)',
      zoneId: 'purok-3',
      status: 'no_water',
      comment: 'No supply at all in Block 4.',
      createdAt: minutesAgo(14, now),
      isSample: true,
    },
    {
      id: 'rep-10',
      userId: 'usr-res-7',
      reporterLabel: 'Grace T. (Sample)',
      zoneId: 'purok-3',
      status: 'weak_pressure',
      comment: 'Weak flow, taking ~5 mins to fill a pail.',
      createdAt: minutesAgo(19, now),
      isSample: true,
    },
    {
      id: 'rep-11',
      userId: 'usr-res-8',
      reporterLabel: 'Noel P. (Sample)',
      zoneId: 'purok-3',
      status: 'weak_pressure',
      comment: 'Water came back slowly with low pressure.',
      createdAt: minutesAgo(9, now),
      isSample: true,
    },
    {
      id: 'rep-12',
      userId: 'usr-res-18',
      reporterLabel: 'Hannah S. (Sample)',
      zoneId: 'purok-3',
      status: 'normal_supply',
      comment: 'Water returned at normal pressure near the lower main.',
      createdAt: minutesAgo(16, now),
      isSample: true,
    },
    {
      id: 'rep-13',
      userId: 'usr-res-19',
      reporterLabel: 'Victor A. (Sample)',
      zoneId: 'purok-3',
      status: 'normal_supply',
      comment: 'Steady normal water supply returned around 10 mins ago.',
      createdAt: minutesAgo(6, now),
      isSample: true,
    },
    // Purok 1 — Upstream recovering
    {
      id: 'rep-14',
      userId: 'usr-res-11',
      reporterLabel: 'Bea D. (Sample)',
      zoneId: 'purok-1',
      status: 'normal_supply',
      comment: 'Pressure stabilized back to normal near Upper Ridge Road.',
      createdAt: minutesAgo(34, now),
      isSample: true,
    },
    {
      id: 'rep-15',
      userId: 'usr-res-12',
      reporterLabel: 'Arnel C. (Sample)',
      zoneId: 'purok-1',
      status: 'normal_supply',
      comment: 'Clear, steady water flow.',
      createdAt: minutesAgo(21, now),
      isSample: true,
    },
    {
      id: 'rep-16',
      userId: 'usr-res-20',
      reporterLabel: 'Jessa M. (Sample)',
      zoneId: 'purok-1',
      status: 'weak_pressure',
      comment: 'Water is back, though upper floor still weak.',
      createdAt: minutesAgo(12, now),
      isSample: true,
    },
    // Purok 2 — MSU-IIT / Andres Bonifacio Ave.
    {
      id: 'rep-17',
      userId: 'usr-res-9',
      reporterLabel: 'Carla S. (Sample)',
      zoneId: 'purok-2',
      status: 'normal_supply',
      comment: 'Normal supply restored near MSU-IIT main gate.',
      createdAt: minutesAgo(25, now),
      isSample: true,
    },
    {
      id: 'rep-18',
      userId: 'usr-res-10',
      reporterLabel: 'Paolo M. (Sample)',
      zoneId: 'purok-2',
      status: 'weak_pressure',
      comment: 'Usable flow along Andres Bonifacio Ave., pressure still building up.',
      createdAt: minutesAgo(11, now),
      isSample: true,
    },
    // Purok 4 — Canaway North
    {
      id: 'rep-19',
      userId: 'usr-res-13',
      reporterLabel: 'Jose L. (Sample)',
      zoneId: 'purok-4',
      status: 'no_water',
      comment: 'Boarding houses in Canaway North still without water.',
      createdAt: minutesAgo(38, now),
      isSample: true,
    },
    {
      id: 'rep-20',
      userId: 'usr-res-14',
      reporterLabel: 'Maricel O. (Sample)',
      zoneId: 'purok-4',
      status: 'no_water',
      comment: 'Nothing coming out near Canaway corner.',
      createdAt: minutesAgo(22, now),
      isSample: true,
    },
    {
      id: 'rep-21',
      userId: 'usr-res-15',
      reporterLabel: 'Kevin S. (Sample)',
      zoneId: 'purok-4',
      status: 'weak_pressure',
      comment: 'Slight trickle just started on ground floor tap.',
      createdAt: minutesAgo(7, now),
      isSample: true,
    },
    // Purok 5 — Canaway South (exactly 1 recent report -> tests "1 recent report" rule)
    {
      id: 'rep-22',
      userId: 'usr-res-16',
      reporterLabel: 'Myrna V. (Sample)',
      zoneId: 'purok-5',
      status: 'no_water',
      comment: 'Canaway South near Saray border is still dry.',
      createdAt: minutesAgo(18, now),
      isSample: true,
    },
  ];

  return {
    city: CITY_NAME,
    barangay: BARANGAY_NAME,
    zones,
    users,
    reports,
    announcements,
    sessions: [],
  };
}

function loadDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = createInitialSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    if (
      !parsed.zones ||
      !parsed.users ||
      !parsed.reports ||
      !parsed.announcements ||
      parsed.city !== CITY_NAME ||
      parsed.zones.some((z) => z.name === 'Tambo-Tibanga Boundary')
    ) {
      throw new Error('Migrate or reseed for authentic Barangay Tibanga purok map');
    }
    return parsed;
  } catch {
    const seed = createInitialSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

function saveDatabase(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const temporaryFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(temporaryFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(temporaryFile, DB_FILE);
  for (const client of liveClients) client.write('event: update\ndata: {}\n\n');
}

function formatReporterLabel(name: string, isSample?: boolean): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0] || 'Resident';
  const lastInitial = parts.length > 1 ? ` ${parts[parts.length - 1][0]}.` : '';
  return isSample ? `${first}${lastInitial} (Sample)` : `${first}${lastInitial}`;
}

function computeSummaries(
  zones: Zone[],
  allReports: WaterReport[],
  windowHours: number,
  nowMs = Date.now(),
): { summaries: ZoneSummary[]; reportsInWindow: WaterReport[] } {
  const cutoffMs = nowMs - windowHours * 60 * 60 * 1000;

  // Filter reports inside the time window, sorted newest first
  const inWindow = allReports
    .filter((r) => new Date(r.createdAt).getTime() >= cutoffMs)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Enforce deduplication rule:
  // If a reporter submits multiple times in the window, count only their latest report in the window.
  const latestByUser = new Map<string, string>();
  for (const r of inWindow) {
    if (!latestByUser.has(r.userId)) {
      latestByUser.set(r.userId, r.id);
    }
  }

  const annotatedWindowReports: WaterReport[] = inWindow.map((r) => ({
    ...r,
    isLatestInWindow: latestByUser.get(r.userId) === r.id,
  }));

  const summaries: ZoneSummary[] = zones.map((zone) => {
    const zoneRaw = annotatedWindowReports.filter((r) => r.zoneId === zone.id);
    const zoneDeduplicated = zoneRaw.filter((r) => r.isLatestInWindow);

    const noWaterCount = zoneDeduplicated.filter((r) => r.status === 'no_water').length;
    const weakPressureCount = zoneDeduplicated.filter((r) => r.status === 'weak_pressure').length;
    const normalSupplyCount = zoneDeduplicated.filter((r) => r.status === 'normal_supply').length;
    const totalDistinctReporters = zoneDeduplicated.length;

    const latestReportAt = zoneRaw.length > 0 ? zoneRaw[0].createdAt : null;
    const normalReports = zoneDeduplicated.filter((r) => r.status === 'normal_supply');
    const latestNormalAt = normalReports.length > 0 ? normalReports[0].createdAt : null;

    const activeStatuses = [noWaterCount > 0, weakPressureCount > 0, normalSupplyCount > 0].filter(Boolean).length;

    let statusCategory: ZoneSummary['statusCategory'] = 'no_reports';
    let statusText = 'No recent reports';

    if (totalDistinctReporters === 0) {
      statusCategory = 'no_reports';
      statusText = 'No recent reports';
    } else if (totalDistinctReporters === 1) {
      statusCategory = 'single_report';
      const only = zoneDeduplicated[0];
      const label =
        only.status === 'no_water'
          ? 'No water'
          : only.status === 'weak_pressure'
            ? 'Weak pressure'
            : 'Normal supply';
      statusText = `1 recent report (${label})`;
    } else if (activeStatuses > 1) {
      statusCategory = 'mixed';
      statusText = 'Mixed reports';
    } else if (noWaterCount > 0) {
      statusCategory = 'no_water';
      statusText = 'All reporting no water';
    } else if (weakPressureCount > 0) {
      statusCategory = 'weak_pressure';
      statusText = 'All reporting weak pressure';
    } else {
      statusCategory = 'normal_supply';
      statusText = 'All reporting normal supply';
    }

    return {
      zoneId: zone.id,
      totalDistinctReporters,
      rawReportsInWindow: zoneRaw.length,
      noWaterCount,
      weakPressureCount,
      normalSupplyCount,
      latestReportAt,
      latestNormalAt,
      statusCategory,
      statusText,
      reports: zoneRaw,
    };
  });

  return { summaries, reportsInWindow: annotatedWindowReports };
}

function getDemoAccountHints(users: StoredUser[]): DemoAccountHint[] {
  const preferredIds = ['usr-admin-1', 'usr-res-1', 'usr-res-9', 'usr-res-16', 'usr-res-17'];
  const hints: DemoAccountHint[] = [];
  for (const id of preferredIds) {
    const u = users.find((x) => x.id === id);
    if (!u) continue;
    let note = 'Resident reporter';
    if (u.role === 'admin') note = 'Manage utility announcements & updates';
    else if (u.zoneId === 'purok-3') note = 'Purok 3 (Mixed-status zone)';
    else if (u.zoneId === 'purok-2') note = 'Purok 2 (Recovering zone)';
    else if (u.zoneId === 'purok-5') note = 'Purok 5 (Single-report zone)';
    else if (u.zoneId === 'purok-6') note = 'Purok 6 (No recent reports in 1h)';
    hints.push({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      zoneId: u.zoneId,
      note,
    });
  }
  return hints;
}

let db = loadDatabase();

function getAuthenticatedUser(req: express.Request): StoredUser | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;
  return db.users.find((u) => u.id === session.userId) ?? null;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/events', (req, res) => {
    res.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
      Connection: 'keep-alive',
    });
    res.flushHeaders();
    liveClients.add(res);
    const announcePresence = () => {
      for (const client of liveClients) {
        client.write(`event: presence\ndata: ${JSON.stringify({ connections: liveClients.size })}\n\n`);
      }
    };
    res.write('retry: 3000\nevent: update\ndata: {}\n\n');
    announcePresence();
    const heartbeat = setInterval(() => res.write(': heartbeat\n\n'), 20000);
    req.on('close', () => {
      clearInterval(heartbeat);
      liveClients.delete(res);
      announcePresence();
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, city: db.city, barangay: db.barangay });
  });

  app.get('/api/bootstrap', (req, res) => {
    const rawHours = Number(req.query.windowHours);
    const windowHours = [1, 3, 6, 24].includes(rawHours) ? rawHours : 1;
    const authUser = getAuthenticatedUser(req);

    const sortedReports = [...db.reports].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    const { summaries, reportsInWindow } = computeSummaries(db.zones, sortedReports, windowHours);
    const sortedAnnouncements = [...db.announcements].sort(
      (a, b) => new Date(b.scheduledInterruptionAt).getTime() - new Date(a.scheduledInterruptionAt).getTime(),
    );

    const payload: BootstrapPayload = {
      city: db.city,
      barangay: db.barangay,
      windowHours,
      generatedAt: new Date().toISOString(),
      zones: db.zones,
      summaries,
      reportsInWindow,
      allReports: sortedReports,
      announcements: sortedAnnouncements,
      demoAccounts: DEMO_MODE ? getDemoAccountHints(db.users) : [],
      currentUser: authUser ? toPublicUser(authUser) : null,
    };

    res.json(payload);
  });

  app.post('/api/auth/register', (req, res) => {
    const { name, email, password, city, zoneId } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      city?: string;
      zoneId?: string;
    };

    if (!name || !name.trim() || !email || !email.trim() || !password || password.length < 4) {
      res.status(400).json({ error: 'Name, valid email, and password (min 4 characters) are required.' });
      return;
    }

    if ((city || '').trim().toLowerCase() !== CITY_NAME.toLowerCase()) {
      res.status(400).json({ error: 'PatakWatch is exclusively available for Iligan City residents only.' });
      return;
    }

    const validZone = db.zones.find((z) => z.id === zoneId);
    if (!validZone) {
      res.status(400).json({ error: 'Please select a valid Purok/Zone in Barangay Tibanga, Iligan City.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      email: normalizedEmail,
      role: 'resident',
      city: db.city,
      barangay: db.barangay,
      zoneId: validZone.id,
      isSample: false,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(password),
    };

    const token = crypto.randomBytes(24).toString('hex');
    db.users.push(newUser);
    db.sessions.push({ token, userId: newUser.id, createdAt: new Date().toISOString() });
    saveDatabase(db);

    res.status(201).json({ token, user: toPublicUser(newUser) });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password, demoUserId } = req.body as {
      email?: string;
      password?: string;
      demoUserId?: string;
    };

    let matchedUser: StoredUser | undefined;

    if (demoUserId) {
      if (!DEMO_MODE) {
        res.status(403).json({ error: 'Demo accounts are disabled.' });
        return;
      }
      matchedUser = db.users.find((u) => u.id === demoUserId && u.isSample);
      if (!matchedUser) {
        res.status(404).json({ error: 'Sample account not found.' });
        return;
      }
    } else {
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }
      const normalized = email.trim().toLowerCase();
      matchedUser = db.users.find((u) => u.email.toLowerCase() === normalized);
      if (!matchedUser || (!DEMO_MODE && matchedUser.isSample) || matchedUser.passwordHash !== hashPassword(password)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
    }

    const token = crypto.randomBytes(24).toString('hex');
    db.sessions.push({ token, userId: matchedUser.id, createdAt: new Date().toISOString() });
    saveDatabase(db);

    res.json({ token, user: toPublicUser(matchedUser) });
  });

  app.post('/api/auth/logout', (req, res) => {
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) {
      const token = header.slice('Bearer '.length).trim();
      db.sessions = db.sessions.filter((s) => s.token !== token);
      saveDatabase(db);
    }
    res.json({ ok: true });
  });

  app.patch('/api/auth/profile', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const { name, zoneId } = req.body as { name?: string; zoneId?: string };
    if (zoneId) {
      const validZone = db.zones.find((z) => z.id === zoneId);
      if (!validZone) {
        res.status(400).json({ error: 'Invalid Purok/Zone selected.' });
        return;
      }
      user.zoneId = validZone.id;
    }
    if (name && name.trim()) {
      user.name = name.trim();
    }

    saveDatabase(db);
    res.json({ user: toPublicUser(user) });
  });

  app.post('/api/reports', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Please sign in before submitting a water-status report.' });
      return;
    }

    const { status, zoneId, comment } = req.body as {
      status?: WaterStatus;
      zoneId?: string;
      comment?: string;
    };

    const allowedStatuses: WaterStatus[] = ['no_water', 'weak_pressure', 'normal_supply'];
    if (!status || !allowedStatuses.includes(status)) {
      res.status(400).json({ error: 'Please select a valid water status.' });
      return;
    }

    const targetZoneId = zoneId || user.zoneId;
    const validZone = db.zones.find((z) => z.id === targetZoneId);
    if (!validZone) {
      res.status(400).json({ error: 'Please select a valid Purok/Zone.' });
      return;
    }

    // Keep user's zone updated if they changed it during submission
    user.zoneId = validZone.id;

    const newReport: WaterReport = {
      id: `rep-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      reporterLabel: formatReporterLabel(user.name, user.isSample),
      zoneId: validZone.id,
      status,
      comment: (comment || '').trim().slice(0, 280),
      createdAt: new Date().toISOString(),
      isSample: false,
    };

    db.reports.push(newReport);
    saveDatabase(db);

    res.status(201).json({ report: newReport, user: toPublicUser(user) });
  });

  app.delete('/api/reports/:id', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const target = db.reports.find((r) => r.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    if (user.role !== 'admin' && target.userId !== user.id) {
      res.status(403).json({ error: 'Only administrators or the original reporter can remove this entry.' });
      return;
    }

    db.reports = db.reports.filter((r) => r.id !== req.params.id);
    saveDatabase(db);
    res.json({ ok: true });
  });

  app.post('/api/announcements', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access is required to post utility announcements.' });
      return;
    }

    const {
      title,
      sourceName,
      sourceUrl,
      affectedZoneIds,
      scheduledInterruptionAt,
      expectedRestorationAt,
      description,
    } = req.body as {
      title?: string;
      sourceName?: string;
      sourceUrl?: string;
      affectedZoneIds?: string[];
      scheduledInterruptionAt?: string;
      expectedRestorationAt?: string;
      description?: string;
    };

    if (!title || !title.trim() || !sourceName || !sourceName.trim()) {
      res.status(400).json({ error: 'Announcement title and utility source name are required.' });
      return;
    }

    if (!affectedZoneIds || !Array.isArray(affectedZoneIds) || affectedZoneIds.length === 0) {
      res.status(400).json({ error: 'Select at least one affected Purok/Zone.' });
      return;
    }

    if (!scheduledInterruptionAt || !expectedRestorationAt) {
      res.status(400).json({ error: 'Both scheduled interruption time and expected restoration time are required.' });
      return;
    }

    const parsedStart = new Date(scheduledInterruptionAt);
    const parsedExpected = new Date(expectedRestorationAt);
    if (Number.isNaN(parsedStart.getTime()) || Number.isNaN(parsedExpected.getTime())) {
      res.status(400).json({ error: 'Invalid date/time format provided.' });
      return;
    }

    const validZoneIds = affectedZoneIds.filter((id) => db.zones.some((z) => z.id === id));
    if (validZoneIds.length === 0) {
      res.status(400).json({ error: 'No valid affected Puroks selected.' });
      return;
    }

    const newAnnouncement: UtilityAnnouncement = {
      id: `ann-${crypto.randomUUID().slice(0, 8)}`,
      title: title.trim(),
      sourceName: sourceName.trim(),
      sourceUrl: (sourceUrl || '').trim(),
      affectedZoneIds: validZoneIds,
      scheduledInterruptionAt: parsedStart.toISOString(),
      initialExpectedRestorationAt: parsedExpected.toISOString(),
      expectedRestorationAt: parsedExpected.toISOString(),
      description: (description || '').trim(),
      createdBy: user.name,
      createdAt: new Date().toISOString(),
      revisions: [],
      isSample: false,
    };

    db.announcements.push(newAnnouncement);
    saveDatabase(db);

    res.status(201).json({ announcement: newAnnouncement });
  });

  app.post('/api/announcements/:id/updates', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access is required to post announcement updates.' });
      return;
    }

    const announcement = db.announcements.find((a) => a.id === req.params.id);
    if (!announcement) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }

    const { expectedRestorationAt, note } = req.body as {
      expectedRestorationAt?: string;
      note?: string;
    };

    if (!expectedRestorationAt || !note || !note.trim()) {
      res.status(400).json({ error: 'Updated expected restoration time and update note are required.' });
      return;
    }

    const parsedExpected = new Date(expectedRestorationAt);
    if (Number.isNaN(parsedExpected.getTime())) {
      res.status(400).json({ error: 'Invalid expected restoration date/time.' });
      return;
    }

    const revision: AnnouncementRevision = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      expectedRestorationAt: parsedExpected.toISOString(),
      note: note.trim(),
      updatedBy: user.name,
      updatedAt: new Date().toISOString(),
    };

    // Preserve initialExpectedRestorationAt and earlier revisions while updating current expectedRestorationAt
    announcement.revisions.push(revision);
    announcement.expectedRestorationAt = parsedExpected.toISOString();
    saveDatabase(db);

    res.status(201).json({ announcement });
  });

  app.post('/api/demo/reset', (_req, res) => {
    if (!DEMO_MODE) {
      res.status(403).json({ error: 'Demo reset is disabled.' });
      return;
    }
    db = createInitialSeedData();
    saveDatabase(db);
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PatakWatch server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PatakWatch server:', err);
  process.exit(1);
});
