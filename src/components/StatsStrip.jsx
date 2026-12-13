import React from 'react';
import { MAX_TARGET_SAMPLES } from '../constants/microbiology.js';
import { computeSampleOverallVerdict } from '../utils/isoCalculator.js';

export function StatsStrip({ samples, germsByCode }) {
  const total = samples.length;
  const progressPct = Math.min(100, Math.round((total / MAX_TARGET_SAMPLES) * 100));

  const counts = { QMTS: 0, QMS: 0, QMA: 0, QMNS: 0, AC: 0, pending: 0 };
  samples.forEach((sample) => {
    const verdict = computeSampleOverallVerdict(sample.analyses, germsByCode);
    counts[verdict] = (counts[verdict] || 0) + 1;
  });

  const statItems = [
    { label: 'Échantillons', value: `${total} / ${MAX_TARGET_SAMPLES}`, accent: 'text-pasteur-700' },
    { label: 'QMTS', value: String(counts.QMTS), accent: 'text-labo-600' },
    { label: 'QMS', value: String(counts.QMS), accent: 'text-labo-700' },
    { label: 'QMA', value: String(counts.QMA), accent: 'text-pasteur-500' },
    { label: 'QMNS', value: String(counts.QMNS), accent: 'text-pasteur-700' },
    { label: 'AC (corrompu)', value: String(counts.AC), accent: 'text-pasteur-900' },
  ];

  return (
    <section aria-label="Synthèse d’avancement" className="lab-card p-4 sm:p-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {statItems.map((item, idx) => {
          const isLabo = idx % 2 === 1;
          return (
            <div
              key={item.label}
              className={`rounded-xl border px-3 py-2.5 tap-bounce ${
                isLabo
                  ? 'bg-labo-50/70 border-labo-200'
                  : 'bg-pasteur-50/70 border-pasteur-200'
              }`}
            >
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
                {item.label}
              </p>
              <p className={`mt-1 text-lg sm:text-xl font-bold tabular-nums ${item.accent}`}>
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-ink-secondary mb-1.5">
          <span className="font-medium">Progression de la campagne de prélèvement</span>
          <span className="font-semibold tabular-nums text-pasteur-700">
            {progressPct} %{counts.pending > 0 ? ` · ${counts.pending} en attente` : ''}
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
