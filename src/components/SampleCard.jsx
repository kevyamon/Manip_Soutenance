import React from 'react';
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

export function SampleCard({ sample, germs, germsByCode, onSelect, onEdit }) {
  const overallVerdict = computeSampleOverallVerdict(sample.analyses, germsByCode);
  const completedCount = sample.analyses.filter((a) => Boolean(a.result)).length;

  return (
    <article className="lab-card-interactive overflow-hidden flex flex-col">
      <div className="h-1.5 w-full bg-pasteur-600">
        <div
          className="h-full bg-labo-500 transition-all duration-300"
          style={{
            width: `${germs.length > 0 ? Math.round((completedCount / germs.length) * 100) : 0}%`,
          }}
        />
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-3.5">
        <div className="flex items-start justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onSelect(sample.id)}
            className="min-w-0 text-left flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-pasteur-600 rounded-lg"
          >
            <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider text-pasteur-700 bg-pasteur-50 border border-pasteur-200 rounded-md px-2 py-0.5">
              {sample.code}
            </span>
            <h3 className="mt-2 text-base font-bold text-ink-primary leading-snug line-clamp-2 hover:text-pasteur-700 transition-colors">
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
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line-subtle text-ink-muted hover:bg-pasteur-50 hover:text-pasteur-700 hover:border-pasteur-200 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelect(sample.id)}
          className="space-y-1.5 text-xs text-ink-secondary text-left"
        >
          <p className="flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-pasteur-500" />
            <span className="truncate">
              {sample.commune}
              {sample.neighborhood ? ` — ${sample.neighborhood}` : ''}
            </span>
          </p>
          <p className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 shrink-0 text-pasteur-500" />
            <span>
              Acheté le {formatDateFr(sample.purchaseDate)} · Analysé le {formatDateFr(sample.analysisDate)}
            </span>
          </p>
        </button>

        <div className="pt-2 border-t border-line-subtle flex items-center justify-between gap-2 mt-auto">
          <div className="flex flex-wrap gap-1.5">
            {germs.map((germ) => {
              const found = sample.analyses.find((a) => a.germCode === germ.code);
              let chipClass = 'bg-surface-muted text-ink-muted border-line-subtle';
              if (found && !found.result) {
                chipClass = 'bg-pasteur-50 text-pasteur-700 border-pasteur-200';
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
            onClick={() => onSelect(sample.id)}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-pasteur-700 hover:text-labo-600 shrink-0 transition-colors"
          >
            Ouvrir
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
