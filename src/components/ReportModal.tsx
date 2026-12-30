import { useState } from 'react';
import { X } from 'lucide-react';
import type { PublicUser, WaterStatus, Zone } from '../types';
import { STATUS_META } from '../lib/format';
import { StatusIcon } from './StatusIcon';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: PublicUser;
  zones: Zone[];
  defaultZoneId: string;
  onSubmit: (input: { status: WaterStatus; zoneId: string; comment: string }) => Promise<void>;
}

const SIMPLE_LABELS: Record<WaterStatus, { title: string; hint: string }> = {
  no_water: {
    title: 'No water',
    hint: 'Nothing comes out of the tap',
  },
  weak_pressure: {
    title: 'Weak water',
    hint: 'Slow trickle or low pressure',
  },
  normal_supply: {
    title: 'Normal water',
    hint: 'Strong, steady water flow',
  },
};

const STATUS_CHOICES: WaterStatus[] = ['no_water', 'weak_pressure', 'normal_supply'];

export function ReportModal({
  isOpen,
  onClose,
  user,
  zones,
  defaultZoneId,
  onSubmit,
}: ReportModalProps) {
  const [status, setStatus] = useState<WaterStatus>('no_water');
  const [zoneId, setZoneId] = useState<string>(defaultZoneId || user.zoneId);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onSubmit({ status, zoneId, comment });
      setComment('');
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send report.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="report-modal-title" className="text-lg font-bold text-slate-900">
              Do you have water right now?
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {user.name} · {user.city}
            </p>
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="report-zone" className="block text-sm font-semibold text-slate-800 mb-1.5">
              1. Pick your Purok
            </label>
            <select
              id="report-zone"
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

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-slate-800 mb-1">
              2. Tap your water status
            </legend>
            {STATUS_CHOICES.map((choice) => {
              const meta = STATUS_META[choice];
              const copy = SIMPLE_LABELS[choice];
              const selected = status === choice;
              return (
                <label
                  key={choice}
                  className={`flex items-center gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                    selected
                      ? `${meta.surfaceBg} ${meta.borderColor}`
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="waterStatus"
                    value={choice}
                    checked={selected}
                    onChange={() => setStatus(choice)}
                    className="w-4 h-4 accent-sky-700 shrink-0"
                  />
                  <StatusIcon status={choice} className="w-6 h-6" />
                  <div>
                    <div className={`text-base font-bold ${selected ? meta.textColor : 'text-slate-900'}`}>
                      {copy.title}
                    </div>
                    <div className="text-xs text-slate-600">{copy.hint}</div>
                  </div>
                </label>
              );
            })}
          </fieldset>

          <div>
            <label htmlFor="report-comment" className="block text-sm font-semibold text-slate-800 mb-1">
              3. Short note (optional)
            </label>
            <input
              id="report-comment"
              type="text"
              maxLength={280}
              placeholder="Example: Water came back at 4:15 PM"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-2 focus:outline-sky-700"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 text-base font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-xl cursor-pointer"
          >
            {submitting ? 'Sending...' : 'Send Water Report'}
          </button>
        </form>
      </div>
    </div>
  );
}
