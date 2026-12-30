import type { BootstrapPayload, PublicUser, UtilityAnnouncement, WaterReport, WaterStatus } from '../types';

const TOKEN_KEY = 'patakwatch_auth_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchBootstrap(windowHours: number): Promise<BootstrapPayload> {
  return apiFetch<BootstrapPayload>(`/api/bootstrap?windowHours=${windowHours}`);
}

export async function loginWithPassword(email: string, password: string): Promise<{ token: string; user: PublicUser }> {
  const result = await apiFetch<{ token: string; user: PublicUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setStoredToken(result.token);
  return result;
}

export async function loginWithDemoAccount(demoUserId: string): Promise<{ token: string; user: PublicUser }> {
  const result = await apiFetch<{ token: string; user: PublicUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ demoUserId }),
  });
  setStoredToken(result.token);
  return result;
}

export async function registerResident(input: {
  name: string;
  email: string;
  password: string;
  city: string;
  zoneId: string;
}): Promise<{ token: string; user: PublicUser }> {
  const result = await apiFetch<{ token: string; user: PublicUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  setStoredToken(result.token);
  return result;
}

export async function logoutUser(): Promise<void> {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } finally {
    setStoredToken(null);
  }
}

export async function updateProfile(input: { name?: string; zoneId?: string }): Promise<{ user: PublicUser }> {
  return apiFetch<{ user: PublicUser }>('/api/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function submitWaterReport(input: {
  status: WaterStatus;
  zoneId: string;
  comment: string;
}): Promise<{ report: WaterReport; user: PublicUser }> {
  return apiFetch<{ report: WaterReport; user: PublicUser }>('/api/reports', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function deleteWaterReport(reportId: string): Promise<{ ok: boolean }> {
  return apiFetch<{ ok: boolean }>(`/api/reports/${reportId}`, {
    method: 'DELETE',
  });
}

export async function createAnnouncement(input: {
  title: string;
  sourceName: string;
  sourceUrl: string;
  affectedZoneIds: string[];
  scheduledInterruptionAt: string;
  expectedRestorationAt: string;
  description: string;
}): Promise<{ announcement: UtilityAnnouncement }> {
  return apiFetch<{ announcement: UtilityAnnouncement }>('/api/announcements', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function addAnnouncementUpdate(
  announcementId: string,
  input: { expectedRestorationAt: string; note: string },
): Promise<{ announcement: UtilityAnnouncement }> {
  return apiFetch<{ announcement: UtilityAnnouncement }>(`/api/announcements/${announcementId}/updates`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function resetDemoDatabase(): Promise<{ ok: boolean }> {
  return apiFetch<{ ok: boolean }>('/api/demo/reset', {
    method: 'POST',
  });
}
