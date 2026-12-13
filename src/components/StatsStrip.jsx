import React from 'react';
import { MAX_TARGET_SAMPLES } from '../constants/microbiology.js';
import { computeSampleOverallVerdict } from '../utils/isoCalculator.js';

export function StatsStrip({ samples, germsByCode }) {
  const total = samples.length;
  const progressPct = Math.min(100, Math.round((total / MAX_TARGET_SAMPLES) * 100));

  let satisfactory = 0;
  let acceptable = 0;
  let unsatisfactory = 0;
  let pending = 0;

  samples.forEach((sample) => {
    const verdict = computeSampleOverallVerdict(sample.analyses, germsByCode);
    if (verdict === 'satisfactory') satisfactory += 1;
    else if (verdict === 'acceptable') acceptable += 1;
    else if (verdict === 'unsatisfactory') unsatisfactory += 1;
    else pending += 1;
  });

  const statItems = [
    { label: 'Échantillons', value: `${total} / ${MAX_TARGET_SAMPLES}`, accent: 'text-pasteur-700' },
    { label: 'Satisfaisants', value: String(satisfactory), accent: 'text-labo-600' },
    { label: 'Acceptables', value: String(acceptable), accent: 'text-pasteur-500' },
    { label: 'Non satisfaisants', value: String(unsatisfactory), accent: 'text-pasteur-900' },
  ];

  return (
    <section aria-label="Synthèse d’avancement" className="lab-card p-4 sm:p-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statItems.map((item) => (
          <div key={item.label} className="rounded-xl bg-surface-subtle border border-line-subtle px-3.5 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              {item.label}
            </p>
            <p className={`mt-1 text-xl sm:text-2xl font-bold tabular-nums ${item.accent}`}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-ink-secondary mb-1.5">
          <span className="font-medium">Progression de la campagne de prélèvement</span>
          <span className="font-semibold tabular-nums text-pasteur-700">
            {progressPct} %{pending > 0 ? ` · ${pending} en attente` : ''}
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-surface-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-labo-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </section>
  );
}
