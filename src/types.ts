export type UserRole = 'resident' | 'admin';

export type WaterStatus = 'no_water' | 'weak_pressure' | 'normal_supply';

export interface Zone {
  id: string;
  purokCode: string;
  name: string;
  landmark: string;
  elevationNote: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  city: string;
  barangay: string;
  zoneId: string;
  isSample?: boolean;
  createdAt: string;
}

export interface WaterReport {
  id: string;
  userId: string;
  reporterLabel: string;
  zoneId: string;
  status: WaterStatus;
  comment: string;
  createdAt: string;
  isSample?: boolean;
  isLatestInWindow?: boolean;
}

export interface AnnouncementRevision {
  id: string;
  expectedRestorationAt: string;
  note: string;
  updatedBy: string;
  updatedAt: string;
}

export interface UtilityAnnouncement {
  id: string;
  title: string;
  sourceName: string;
  sourceUrl: string;
  affectedZoneIds: string[];
  scheduledInterruptionAt: string;
  initialExpectedRestorationAt: string;
  expectedRestorationAt: string;
  description: string;
  createdBy: string;
  createdAt: string;
  revisions: AnnouncementRevision[];
  isSample?: boolean;
}

export interface ZoneSummary {
  zoneId: string;
  totalDistinctReporters: number;
  rawReportsInWindow: number;
  noWaterCount: number;
  weakPressureCount: number;
  normalSupplyCount: number;
  latestReportAt: string | null;
  latestNormalAt: string | null;
  statusCategory: 'no_reports' | 'single_report' | 'mixed' | 'no_water' | 'weak_pressure' | 'normal_supply';
  statusText: string;
  reports: WaterReport[];
}

export interface DemoAccountHint {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  zoneId: string;
  note: string;
}

export interface BootstrapPayload {
  city: string;
  barangay: string;
  windowHours: number;
  generatedAt: string;
  zones: Zone[];
  summaries: ZoneSummary[];
  reportsInWindow: WaterReport[];
  allReports: WaterReport[];
  announcements: UtilityAnnouncement[];
  demoAccounts: DemoAccountHint[];
  currentUser: PublicUser | null;
}
