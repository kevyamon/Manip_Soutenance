import React from 'react';
import { CheckCircle2, AlertCircle, ShieldAlert, Clock } from 'lucide-react';
import { VERDICT_LABELS } from '../constants/microbiology.js';

const VARIANT_CLASSES = {
  satisfactory:
    'bg-status-satisfactoryBg text-status-satisfactoryText border-status-satisfactoryBorder',
  acceptable:
    'bg-status-acceptableBg text-status-acceptableText border-status-acceptableBorder',
  unsatisfactory:
    'bg-status-unsatisfactoryBg text-status-unsatisfactoryText border-status-unsatisfactoryBorder',
  pending:
    'bg-status-pendingBg text-status-pendingText border-status-pendingBorder',
};

const VARIANT_ICONS = {
  satisfactory: CheckCircle2,
  acceptable: AlertCircle,
  unsatisfactory: ShieldAlert,
  pending: Clock,
};

export function VerdictBadge({ verdict = 'pending', size = 'sm', customLabel }) {
  const Icon = VARIANT_ICONS[verdict] || Clock;
  const styleClass = VARIANT_CLASSES[verdict] || VARIANT_CLASSES.pending;
  const label = customLabel || VERDICT_LABELS[verdict] || VERDICT_LABELS.pending;
  const sizeClass =
    size === 'md' ? 'px-3 py-1.5 text-xs font-semibold gap-1.5' : 'px-2.5 py-1 text-[11px] font-semibold gap-1';

  return (
    <span
      className={`inline-flex items-center rounded-full border whitespace-nowrap ${styleClass} ${sizeClass}`}
    >
      <Icon className={size === 'md' ? 'w-3.5 h-3.5 shrink-0' : 'w-3 h-3 shrink-0'} />
      <span>{label}</span>
    </span>
  );
}
