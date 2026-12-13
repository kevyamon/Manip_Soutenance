import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { VERDICT_META } from '../constants/microbiology.js';
import { getSolidThresholds } from '../utils/isoCalculator.js';
import { VerdictBadge } from './Badge.jsx';

export function NormsReferencePanel({ germs }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="lab-card overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-surface-subtle transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <BookOpen className="w-4 h-4 text-pasteur-600 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-ink-primary truncate">
              Grille de référence · QMTS, QMS, QMA, QMNS, AC (milieu solide)
            </p>
            <p className="text-[11px] text-ink-muted truncate">
              D’après Dr Kouamé N. Désiré — Méthodologie d’analyse microbiologique (ISO 4832, 15213, 6579)
            </p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-ink-muted shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-ink-muted shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="border-t border-line-subtle p-4 sm:p-5 space-y-5 bg-surface-subtle">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {['QMTS', 'QMS', 'QMA', 'QMNS', 'AC'].map((code) => {
              const meta = VERDICT_META[code];
              return (
                <div
                  key={code}
                  className="rounded-xl bg-surface-card border border-line-subtle p-3 space-y-1.5"
                >
                  <VerdictBadge verdict={code} />
                  <p className="text-[11px] font-bold text-ink-primary leading-snug">
                    {meta.label}
                  </p>
                  <p className="text-[11px] text-ink-secondary leading-relaxed">
                    {meta.condition}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="overflow-x-auto rounded-xl border border-line-subtle bg-surface-card">
            <table className="w-full text-left text-xs min-w-[640px]">
              <thead className="bg-pasteur-50 text-pasteur-800">
                <tr>
                  <th className="px-3.5 py-2.5 font-bold">Germe & norme</th>
                  <th className="px-3.5 py-2.5 font-bold">QMTS (≤ m)</th>
                  <th className="px-3.5 py-2.5 font-bold">QMS (≤ 3m)</th>
                  <th className="px-3.5 py-2.5 font-bold">QMA (≤ M = 10m)</th>
                  <th className="px-3.5 py-2.5 font-bold">QMNS (&gt; M)</th>
                  <th className="px-3.5 py-2.5 font-bold">AC (≥ S = 1 000m)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {germs.map((germ) => {
                  if (germ.type === 'pathogen') {
                    return (
                      <tr key={germ.code}>
                        <td className="px-3.5 py-2.5 font-semibold text-ink-primary">
                          {germ.label}
                          <span className="block text-[10px] font-normal text-ink-muted">
                            {germ.normReference} · plan à 2 classes
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 font-medium text-labo-700">
                          Absence dans 25 g
                        </td>
                        <td className="px-3.5 py-2.5 text-ink-muted">—</td>
                        <td className="px-3.5 py-2.5 text-ink-muted">—</td>
                        <td className="px-3.5 py-2.5 text-ink-muted">—</td>
                        <td className="px-3.5 py-2.5 font-semibold text-pasteur-900">
                          Présence dans 25 g
                        </td>
                      </tr>
                    );
                  }
                  const { m, sat, max, cor } = getSolidThresholds(germ);
                  return (
                    <tr key={germ.code}>
                      <td className="px-3.5 py-2.5 font-semibold text-ink-primary">
                        {germ.label} ({germ.shortLabel})
                        <span className="block text-[10px] font-normal text-ink-muted">
                          {germ.normReference} · {germ.defaultTemp} °C
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 tabular-nums">≤ {m.toLocaleString('fr-FR')}</td>
                      <td className="px-3.5 py-2.5 tabular-nums">
                        {m.toLocaleString('fr-FR')} – {sat.toLocaleString('fr-FR')}
                      </td>
                      <td className="px-3.5 py-2.5 tabular-nums">
                        {sat.toLocaleString('fr-FR')} – {max.toLocaleString('fr-FR')}
                      </td>
                      <td className="px-3.5 py-2.5 tabular-nums">
                        &gt; {max.toLocaleString('fr-FR')}
                      </td>
                      <td className="px-3.5 py-2.5 tabular-nums font-semibold text-pasteur-900">
                        ≥ {cor.toLocaleString('fr-FR')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-ink-secondary leading-relaxed">
            <strong>Règle de conclusion globale :</strong> le pire résultat prédomine. Un seul résultat <strong>AC</strong> (ou présence de <em>Salmonella</em>) classe l’échantillon en <strong>AC</strong>. Plus de 2 résultats <strong>QMNS</strong> entraînent la mention <strong>AC</strong>. Plusieurs résultats <strong>QMA</strong> entraînent la mention <strong>QMNS</strong>.
          </p>
        </div>
      )}
    </section>
  );
}
