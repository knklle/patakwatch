import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface RulesViewProps {
  onResetDemo: () => Promise<void>;
}

const SIMPLE_QA = [
  {
    q: 'Why do numbers differ in the same Purok?',
    a: 'Neighbors on different streets or elevations get water at different times. We show all statuses honestly side-by-side.',
  },
  {
    q: 'What if I report more than once?',
    a: 'You can update your status anytime. Only your newest report in the selected time window is counted so one person is not counted twice.',
  },
  {
    q: 'What does "No recent reports" mean?',
    a: 'Nobody in that Purok reported recently. It does not mean water is back.',
  },
  {
    q: 'What does "1 recent report" mean?',
    a: 'Only one neighbor reported so far. Wait for more reports before assuming the whole Purok has the same status.',
  },
  {
    q: 'What happens when a notice time changes?',
    a: 'Admins can update the expected return time while keeping the earlier time visible in the notice history.',
  },
  {
    q: 'Who can use PatakWatch?',
    a: 'PatakWatch is exclusively for Iligan City residents, starting with Barangay Tibanga. Only your Purok is shown publicly—never your house number.',
  },
];

export function RulesView({ onResetDemo }: RulesViewProps) {
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  async function handleReset() {
    setResetting(true);
    setResetMessage(null);
    try {
      await onResetDemo();
      setResetMessage('Sample demo data restored.');
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          How PatakWatch Works
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">
          Simple rules that keep water updates fair and easy to understand for everyone in Iligan City.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SIMPLE_QA.map((item) => (
          <div key={item.q} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5">
            <h2 className="text-base font-bold text-slate-900">{item.q}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Demo Reset</h2>
          <p className="text-sm text-slate-600">
            Restore the starting sample data for a clean presentation.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {resetMessage && <span className="text-xs text-emerald-700 font-semibold">{resetMessage}</span>}
          <button
            type="button"
            disabled={resetting}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            {resetting ? 'Resetting...' : 'Reset Sample Data'}
          </button>
        </div>
      </section>
    </div>
  );
}
