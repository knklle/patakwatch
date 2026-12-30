import { CheckCircle2, Gauge, HelpCircle, XCircle } from 'lucide-react';
import type { WaterStatus } from '../types';

interface StatusIconProps {
  status: WaterStatus | 'no_reports';
  className?: string;
}

export function StatusIcon({ status, className = 'w-4 h-4' }: StatusIconProps) {
  switch (status) {
    case 'no_water':
      return <XCircle className={`${className} text-red-600 shrink-0`} aria-hidden="true" />;
    case 'weak_pressure':
      return <Gauge className={`${className} text-amber-600 shrink-0`} aria-hidden="true" />;
    case 'normal_supply':
      return <CheckCircle2 className={`${className} text-emerald-600 shrink-0`} aria-hidden="true" />;
    case 'no_reports':
      return <HelpCircle className={`${className} text-slate-400 shrink-0`} aria-hidden="true" />;
  }
}
