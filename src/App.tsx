import { useCallback, useEffect, useState } from 'react';
import { AnnouncementsView } from './components/AnnouncementsView';
import { AuthModal } from './components/AuthModal';
import { DashboardView } from './components/DashboardView';
import { ReportModal } from './components/ReportModal';
import { RestorationTimelineView } from './components/RestorationTimelineView';
import { RulesView } from './components/RulesView';
import { type AppView, TopBar } from './components/TopBar';
import {
  addAnnouncementUpdate,
  createAnnouncement,
  deleteWaterReport,
  fetchBootstrap,
  loginWithDemoAccount,
  loginWithPassword,
  logoutUser,
  registerResident,
  resetDemoDatabase,
  submitWaterReport,
} from './lib/api';
import type { BootstrapPayload, WaterStatus } from './types';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [windowHours, setWindowHours] = useState<number>(1);
  const [selectedZoneId, setSelectedZoneId] = useState<string>('purok-3');
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [liveStatus, setLiveStatus] = useState('Connecting to live updates…');
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [reportModalOpen, setReportModalOpen] = useState<boolean>(false);
  const [reportDefaultZoneId, setReportDefaultZoneId] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadData = useCallback(async (hours: number) => {
    try {
      setLoadError(null);
      const payload = await fetchBootstrap(hours);
      setData(payload);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load community water data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData(windowHours);
  }, [loadData, windowHours]);

  useEffect(() => {
    const events = new EventSource('/api/events');
    let refreshTimer: number | undefined;
    const refresh = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => void loadData(windowHours), 100);
    };
    events.addEventListener('update', refresh);
    events.addEventListener('presence', (event: MessageEvent) => {
      const { connections } = JSON.parse(event.data) as { connections: number };
      setLiveStatus(`Live · ${connections} connected ${connections === 1 ? 'browser' : 'browsers'}`);
    });
    events.onopen = () => setLiveStatus('Live updates connected');
    events.onerror = () => setLiveStatus('Reconnecting to live updates…');
    // Refresh time-window summaries even when nobody posts a new report.
    const interval = window.setInterval(refresh, 30000);
    return () => {
      events.close();
      window.clearTimeout(refreshTimer);
      window.clearInterval(interval);
    };
  }, [loadData, windowHours]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  function handleOpenReportModal(zoneId?: string) {
    if (!data?.currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setReportDefaultZoneId(zoneId || data.currentUser.zoneId);
    setReportModalOpen(true);
  }

  function handleTopBarPrimaryAction() {
    if (data?.currentUser) {
      handleOpenReportModal(selectedZoneId);
    } else {
      setAuthModalOpen(true);
    }
  }

  async function handleLogin(email: string, password: string) {
    const res = await loginWithPassword(email, password);
    await loadData(windowHours);
    setToastMessage(`Signed in as ${res.user.name}.`);
  }

  async function handleDemoLogin(demoUserId: string) {
    const res = await loginWithDemoAccount(demoUserId);
    await loadData(windowHours);
    setToastMessage(`Switched to ${res.user.name} (${res.user.role}).`);
  }

  async function handleRegister(input: {
    name: string;
    email: string;
    password: string;
    city: string;
    zoneId: string;
  }) {
    const res = await registerResident(input);
    setSelectedZoneId(res.user.zoneId);
    await loadData(windowHours);
    setToastMessage(`Registered and signed in as ${res.user.name}.`);
  }

  async function handleLogout() {
    await logoutUser();
    await loadData(windowHours);
    setToastMessage('Signed out.');
  }

  async function handleSubmitReport(input: {
    status: WaterStatus;
    zoneId: string;
    comment: string;
  }) {
    await submitWaterReport(input);
    setSelectedZoneId(input.zoneId);
    await loadData(windowHours);
    setToastMessage('Water status report recorded.');
  }

  async function handleDeleteReport(reportId: string) {
    await deleteWaterReport(reportId);
    await loadData(windowHours);
    setToastMessage('Report removed.');
  }

  async function handleCreateAnnouncement(input: {
    title: string;
    sourceName: string;
    sourceUrl: string;
    affectedZoneIds: string[];
    scheduledInterruptionAt: string;
    expectedRestorationAt: string;
    description: string;
  }) {
    await createAnnouncement(input);
    await loadData(windowHours);
    setToastMessage('Utility announcement published.');
  }

  async function handleAddAnnouncementUpdate(
    announcementId: string,
    input: { expectedRestorationAt: string; note: string },
  ) {
    await addAnnouncementUpdate(announcementId, input);
    await loadData(windowHours);
    setToastMessage('Announcement update saved with earlier history preserved.');
  }

  async function handleResetDemo() {
    await resetDemoDatabase();
    await loadData(windowHours);
    setToastMessage('Sample demonstration data restored.');
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        onPrimaryAction={handleTopBarPrimaryAction}
        isAuthenticated={Boolean(data?.currentUser)}
      />

      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-3 text-xs text-slate-600" role="status">
        {liveStatus}
      </div>
      {toastMessage && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div
            role="status"
            className="bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl flex items-center justify-between gap-4"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-slate-300 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {loading && !data ? (
          <div className="space-y-4" aria-busy="true" aria-label="Loading PatakWatch dashboard">
            <div className="h-10 w-72 bg-slate-200 rounded-lg animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="h-24 bg-white border border-slate-200 rounded-xl animate-pulse" />
              <div className="h-24 bg-white border border-slate-200 rounded-xl animate-pulse" />
              <div className="h-24 bg-white border border-slate-200 rounded-xl animate-pulse" />
              <div className="h-24 bg-white border border-slate-200 rounded-xl animate-pulse" />
            </div>
            <div className="h-96 bg-white border border-slate-200 rounded-xl animate-pulse" />
          </div>
        ) : loadError && !data ? (
          <div className="bg-white border border-red-200 rounded-xl p-6 text-center space-y-3">
            <h1 className="text-lg font-bold text-slate-900">Unable to reach PatakWatch service</h1>
            <p className="text-sm text-slate-600">{loadError}</p>
            <button
              type="button"
              onClick={() => loadData(windowHours)}
              className="px-4 py-2 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : data ? (
          <>
            {activeView === 'dashboard' && (
              <DashboardView
                data={data}
                selectedZoneId={selectedZoneId}
                onSelectZone={setSelectedZoneId}
                windowHours={windowHours}
                onChangeWindowHours={setWindowHours}
                onOpenReportModal={handleOpenReportModal}
                onOpenAuthModal={() => setAuthModalOpen(true)}
                onLogout={handleLogout}
                onDeleteReport={handleDeleteReport}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'timeline' && (
              <RestorationTimelineView data={data} onOpenReportModal={handleOpenReportModal} />
            )}

            {activeView === 'announcements' && (
              <AnnouncementsView
                data={data}
                onCreateAnnouncement={handleCreateAnnouncement}
                onAddUpdate={handleAddAnnouncementUpdate}
                onOpenAuthModal={() => setAuthModalOpen(true)}
              />
            )}

            {activeView === 'rules' && <RulesView onResetDemo={handleResetDemo} />}
          </>
        ) : null}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>PatakWatch · Iligan City (Barangay Tibanga)</span>
          <span>Purok-level only · Exact house addresses are never shown</span>
        </div>
      </footer>

      {data && (
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          zones={data.zones}
          demoAccounts={data.demoAccounts}
          onLogin={handleLogin}
          onDemoLogin={handleDemoLogin}
          onRegister={handleRegister}
        />
      )}

      {data?.currentUser && (
        <ReportModal
          key={`${data.currentUser.id}-${reportDefaultZoneId}-${reportModalOpen}`}
          isOpen={reportModalOpen}
          onClose={() => setReportModalOpen(false)}
          user={data.currentUser}
          zones={data.zones}
          defaultZoneId={reportDefaultZoneId}
          onSubmit={handleSubmitReport}
        />
      )}
    </div>
  );
}
