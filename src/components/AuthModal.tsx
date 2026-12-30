import { useState } from 'react';
import { Shield, User, X } from 'lucide-react';
import type { DemoAccountHint, Zone } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  zones: Zone[];
  demoAccounts: DemoAccountHint[];
  onLogin: (email: string, password: string) => Promise<void>;
  onDemoLogin: (demoUserId: string) => Promise<void>;
  onRegister: (input: {
    name: string;
    email: string;
    password: string;
    city: string;
    zoneId: string;
  }) => Promise<void>;
}

export function AuthModal({
  isOpen,
  onClose,
  zones,
  demoAccounts,
  onLogin,
  onDemoLogin,
  onRegister,
}: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [zoneId, setZoneId] = useState(zones[2]?.id ?? zones[0]?.id ?? 'purok-3');
  const [confirmIligan, setConfirmIligan] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const zoneMap = new Map(zones.map((z) => [z.id, z]));

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      await onLogin(email, password);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmIligan) {
      setErrorMsg('PatakWatch is only for Iligan City residents.');
      return;
    }
    setErrorMsg(null);
    setLoading(true);
    try {
      await onRegister({ name, email, password, city: 'Iligan City', zoneId });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to register.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoClick(demoId: string) {
    setErrorMsg(null);
    setLoading(true);
    try {
      await onDemoLogin(demoId);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to switch account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="auth-modal-title" className="text-lg font-bold text-slate-900">
              Sign In or Register
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">For Iligan City residents only</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Quick Try Accounts First for Easy Testing */}
          {demoAccounts.length > 0 && <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-700">Quick Tap to Try (Demo Accounts)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {demoAccounts.slice(0, 4).map((acc) => {
                const zone = zoneMap.get(acc.zoneId);
                return (
                  <button
                    key={acc.id}
                    type="button"
                    disabled={loading}
                    onClick={() => handleDemoClick(acc.id)}
                    className="flex items-center gap-2.5 p-2.5 text-left border border-slate-200 hover:border-sky-300 hover:bg-sky-50/60 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {acc.role === 'admin' ? (
                      <Shield className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
                    ) : (
                      <User className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{acc.name}</div>
                      <div className="text-[11px] text-slate-600 truncate">
                        {acc.role === 'admin' ? 'Admin (Post Notices)' : `${zone?.purokCode} Resident`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>}

          <div className="border-t border-slate-200 pt-4 space-y-4">
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setErrorMsg(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  tab === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Use Email
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setErrorMsg(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  tab === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                New Resident
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1">
                    Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-2 focus:outline-sky-700"
                  />
                </div>
                <div>
                  <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-2 focus:outline-sky-700"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl cursor-pointer"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    placeholder="Juan Dela Cruz"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-2 focus:outline-sky-700"
                  />
                </div>
                <div>
                  <label htmlFor="reg-zone" className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Purok (Barangay Tibanga, Iligan City)
                  </label>
                  <select
                    id="reg-zone"
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-2 focus:outline-sky-700"
                  >
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.purokCode} — {z.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1">
                    Email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    placeholder="juan@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-2 focus:outline-sky-700"
                  />
                </div>
                <div>
                  <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 mb-1">
                    Password
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    minLength={4}
                    placeholder="At least 4 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-2 focus:outline-sky-700"
                  />
                </div>
                <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={confirmIligan}
                    onChange={(e) => setConfirmIligan(e.target.checked)}
                    className="mt-0.5 accent-sky-700"
                  />
                  <span>I live in Iligan City (Barangay Tibanga).</span>
                </label>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl cursor-pointer"
                >
                  {loading ? 'Creating...' : 'Create Account'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
