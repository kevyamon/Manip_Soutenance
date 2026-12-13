import React from 'react';
import { MapPin, Calendar, ChevronRight } from 'lucide-react';
import { formatDateFr } from '../utils/formatters.js';
import { computeSampleOverallVerdict, interpretResult } from '../utils/isoCalculator.js';
import { VerdictBadge } from './Badge.jsx';

export function SampleCard({ sample, germs, germsByCode, onSelect }) {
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

      <button
        type="button"
        onClick={() => onSelect(sample.id)}
        className="flex-1 text-left p-4 sm:p-5 flex flex-col gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pasteur-600"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider text-pasteur-700 bg-pasteur-50 border border-pasteur-200 rounded-md px-2 py-0.5">
              {sample.code}
            </span>
            <h3 className="mt-2 text-base font-bold text-ink-primary leading-snug line-clamp-2">
              {sample.name}
            </h3>
          </div>
          <VerdictBadge verdict={overallVerdict} />
        </div>

        <div className="space-y-1.5 text-xs text-ink-secondary">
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
        </div>

        <div className="pt-2 border-t border-line-subtle flex items-center justify-between gap-2 mt-auto">
          <div className="flex flex-wrap gap-1.5">
            {germs.map((germ) => {
              const found = sample.analyses.find((a) => a.germCode === germ.code);
              let chipClass = 'bg-surface-muted text-ink-muted border-line-subtle';
              if (found && !found.result) {
                chipClass = 'bg-pasteur-50 text-pasteur-700 border-pasteur-200';
              } else if (found?.result) {
                const { verdict } = interpretResult(germ, found.result);
                if (verdict === 'satisfactory') {
                  chipClass = 'bg-status-satisfactoryBg text-status-satisfactoryText border-status-satisfactoryBorder';
                } else if (verdict === 'acceptable') {
                  chipClass = 'bg-status-acceptableBg text-status-acceptableText border-status-acceptableBorder';
                } else {
                  chipClass = 'bg-status-unsatisfactoryBg text-status-unsatisfactoryText border-status-unsatisfactoryBorder';
                }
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
          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-pasteur-700 shrink-0">
            Ouvrir
            <ChevronRight className="w-4 h-4" />
          </span>
        </div>
      </button>
    </article>
  );
}
