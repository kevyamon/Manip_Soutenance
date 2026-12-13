import React, { useState } from 'react';
import { MapPin, Calendar, ChevronRight, Pencil } from 'lucide-react';
import { formatDateFr } from '../utils/formatters.js';
import { computeSampleOverallVerdict, interpretResult } from '../utils/isoCalculator.js';
import { VerdictBadge } from './Badge.jsx';

const CHIP_CLASS_BY_VERDICT = {
  QMTS: 'bg-status-qmtsBg text-status-qmtsText border-status-qmtsBorder',
  QMS: 'bg-status-qmsBg text-status-qmsText border-status-qmsBorder',
  QMA: 'bg-status-qmaBg text-status-qmaText border-status-qmaBorder',
  QMNS: 'bg-status-qmnsBg text-status-qmnsText border-status-qmnsBorder',
  AC: 'bg-status-acBg text-status-acText border-status-acBorder',
};

export function SampleCard({ sample, index = 0, germs, germsByCode, onSelect, onEdit }) {
  const [bouncing, setBouncing] = useState(false);
  const overallVerdict = computeSampleOverallVerdict(sample.analyses, germsByCode);
  const completedCount = sample.analyses.filter((a) => Boolean(a.result)).length;
  const isLaboTone = index % 2 === 1;

  const cardSurface = isLaboTone
    ? 'bg-labo-50/80 border-labo-200 hover:border-labo-300'
    : 'bg-pasteur-50/80 border-pasteur-200 hover:border-pasteur-300';
  const topBarBg = isLaboTone ? 'bg-labo-500' : 'bg-pasteur-600';
  const topBarFill = isLaboTone ? 'bg-pasteur-600' : 'bg-labo-500';
  const codeBadgeClass = isLaboTone
    ? 'text-labo-700 bg-surface-card border-labo-200'
    : 'text-pasteur-700 bg-surface-card border-pasteur-200';
  const iconColor = isLaboTone ? 'text-labo-600' : 'text-pasteur-600';
  const dividerColor = isLaboTone ? 'border-labo-200/80' : 'border-pasteur-200/80';

  const triggerBounceAndSelect = () => {
    setBouncing(true);
    window.setTimeout(() => {
      onSelect(sample.id);
    }, 110);
  };

  return (
    <article
      className={`lab-card-interactive overflow-hidden flex flex-col ${cardSurface} ${
        bouncing ? 'animate-soft-bounce' : ''
      }`}
    >
      <div className={`h-1.5 w-full ${topBarBg}`}>
        <div
          className={`h-full transition-all duration-300 ${topBarFill}`}
          style={{
            width: `${germs.length > 0 ? Math.round((completedCount / germs.length) * 100) : 0}%`,
          }}
        />
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-3.5">
        <div className="flex items-start justify-between gap-2.5">
          <button
            type="button"
            onClick={triggerBounceAndSelect}
            className="min-w-0 text-left flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-pasteur-600 rounded-lg tap-bounce"
          >
            <span
              className={`inline-block font-mono text-[11px] font-semibold uppercase tracking-wider border rounded-md px-2 py-0.5 ${codeBadgeClass}`}
            >
              {sample.code}
            </span>
            <h3 className="mt-2 text-base font-bold text-ink-primary leading-snug line-clamp-2">
              {sample.name}
            </h3>
          </button>
          <div className="flex items-center gap-1.5 shrink-0">
            <VerdictBadge verdict={overallVerdict} />
            <button
              type="button"
              onClick={() => onEdit(sample)}
              title="Modifier les informations de l’échantillon"
              aria-label={`Modifier ${sample.code}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line-subtle bg-surface-card text-ink-muted hover:text-pasteur-700 hover:border-pasteur-300 transition-colors tap-bounce"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={triggerBounceAndSelect}
          className="space-y-1.5 text-xs text-ink-secondary text-left tap-bounce"
        >
          <p className="flex items-center gap-1.5 min-w-0">
            <MapPin className={`w-3.5 h-3.5 shrink-0 ${iconColor}`} />
            <span className="truncate">
              {sample.commune}
              {sample.neighborhood ? ` — ${sample.neighborhood}` : ''}
            </span>
          </p>
          <p className="flex items-center gap-1.5">
            <Calendar className={`w-3.5 h-3.5 shrink-0 ${iconColor}`} />
            <span>
              Acheté le {formatDateFr(sample.purchaseDate)} · Analysé le {formatDateFr(sample.analysisDate)}
            </span>
          </p>
        </button>

        <div className={`pt-2.5 border-t ${dividerColor} flex items-center justify-between gap-2 mt-auto`}>
          <div className="flex flex-wrap gap-1.5">
            {germs.map((germ) => {
              const found = sample.analyses.find((a) => a.germCode === germ.code);
              let chipClass = 'bg-surface-card/90 text-ink-muted border-line-subtle';
              if (found && !found.result) {
                chipClass = 'bg-pasteur-100 text-pasteur-700 border-pasteur-200';
              } else if (found?.result) {
                const { verdict } = interpretResult(germ, found.result);
                chipClass = CHIP_CLASS_BY_VERDICT[verdict] || chipClass;
              }
              return (
                <span
                  key={germ.code}
                  className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${chipClass}`}
                >
                  {germ.shortLabel === 'Salmonella' ? 'Salm' : germ.shortLabel}
                </span>
              );
            })}
          </div>
          <button
            type="button"
            onClick={triggerBounceAndSelect}
            className={`inline-flex items-center gap-0.5 text-xs font-bold shrink-0 transition-colors tap-bounce ${
              isLaboTone ? 'text-labo-700 hover:text-labo-800' : 'text-pasteur-700 hover:text-pasteur-800'
            }`}
          >
            Ouvrir
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
