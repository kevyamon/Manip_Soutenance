import React from 'react';
import {
  CheckCircle2,
  Check,
  AlertCircle,
  AlertTriangle,
  ShieldAlert,
  Clock,
} from 'lucide-react';
import { VERDICT_META } from '../constants/microbiology.js';

const VARIANT_CLASSES = {
  QMTS: 'bg-status-qmtsBg text-status-qmtsText border-status-qmtsBorder',
  QMS: 'bg-status-qmsBg text-status-qmsText border-status-qmsBorder',
  QMA: 'bg-status-qmaBg text-status-qmaText border-status-qmaBorder',
  QMNS: 'bg-status-qmnsBg text-status-qmnsText border-status-qmnsBorder',
  AC: 'bg-status-acBg text-status-acText border-status-acBorder',
  pending: 'bg-status-pendingBg text-status-pendingText border-status-pendingBorder',
};

const VARIANT_ICONS = {
  QMTS: CheckCircle2,
  QMS: Check,
  QMA: AlertCircle,
  QMNS: AlertTriangle,
  AC: ShieldAlert,
  pending: Clock,
};

export function VerdictBadge({ verdict = 'pending', size = 'sm', customLabel }) {
  const Icon = VARIANT_ICONS[verdict] || Clock;
  const styleClass = VARIANT_CLASSES[verdict] || VARIANT_CLASSES.pending;
  const meta = VERDICT_META[verdict] || VERDICT_META.pending;
  const label = customLabel || meta.shortLabel;
  const sizeClass =
    size === 'md'
      ? 'px-3 py-1.5 text-xs font-bold gap-1.5'
      : 'px-2.5 py-1 text-[11px] font-bold gap-1';

  return (
    <span
      title={meta.label}
      className={`inline-flex items-center rounded-full border whitespace-nowrap ${styleClass} ${sizeClass}`}
    >
      <Icon className={size === 'md' ? 'w-3.5 h-3.5 shrink-0' : 'w-3 h-3 shrink-0'} />
      <span>{label}</span>
    </span>
  );
}
