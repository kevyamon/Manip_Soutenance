import React from 'react';
import {
  Thermometer,
  Clock,
  FlaskConical,
  Calculator,
  FileText,
  Pencil,
  Trash2,
  ClipboardCheck,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import {
  formatDateFr,
  formatTime,
  formatUfc,
  formatScientificUfc,
  formatDurationHours,
} from '../utils/formatters.js';
import { interpretResult } from '../utils/isoCalculator.js';
import { VerdictBadge } from './Badge.jsx';

export function AnalysisChainRow({
  germ,
  analysis,
  onEditProtocol,
  onEnterResult,
  onDeleteAnalysis,
}) {
  if (!germ) return null;

  const isPathogen = germ.type === 'pathogen';
  const hasResult = Boolean(analysis.result);
  const interpretation = hasResult ? interpretResult(germ, analysis.result) : null;
  const duration = hasResult
    ? formatDurationHours(
        analysis.incubationDate,
        analysis.incubationTime,
        analysis.result.readingDate,
        analysis.result.readingTime
      )
    : null;

  const totalColonies = analysis.result?.totalColonies;
  const outsideRange =
    !isPathogen &&
    hasResult &&
    analysis.result.isPositive &&
    totalColonies !== null &&
    totalColonies !== undefined &&
    germ.colonyRangeMin &&
    germ.colonyRangeMax &&
    (totalColonies < germ.colonyRangeMin || totalColonies > germ.colonyRangeMax);

  return (
    <section aria-label={`Chaîne d’analyse pour ${germ.label}`} className="space-y-3">
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 min-w-0">
          <span className="rounded-lg bg-pasteur-600 text-ink-inverted px-2.5 py-1 text-xs font-bold shrink-0">
            {germ.shortLabel}
          </span>
          <h3 className="text-sm sm:text-base font-bold text-ink-primary truncate">
            {germ.label}
          </h3>
          <span className="hidden sm:inline text-xs text-ink-muted">· {germ.normReference}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEditProtocol(analysis)}
            aria-label={`Modifier le protocole de ${germ.label}`}
            className="p-2 rounded-lg text-ink-muted hover:bg-surface-muted hover:text-pasteur-700 transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteAnalysis(analysis.germCode)}
            aria-label={`Supprimer ${germ.label}`}
            className="p-2 rounded-lg text-ink-muted hover:bg-surface-muted hover:text-pasteur-900 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 items-stretch">
        {/* Carte 1 : Protocole & Mise en incubation (Teinte X : Bleu Pasteur) */}
        <article className="lab-card p-4 sm:p-5 flex flex-col border-t-4 border-t-pasteur-600 bg-pasteur-50/60 border-pasteur-200 tap-bounce-card">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-pasteur-700">
              <FlaskConical className="w-3.5 h-3.5" />
              1 · Protocole
            </span>
            <span className="text-[11px] font-medium text-ink-muted">
              {isPathogen ? 'Plan à 2 classes' : 'Plan à 3 classes'}
            </span>
          </div>

          <dl className="space-y-2.5 text-xs flex-1">
            <div>
              <dt className="text-ink-muted font-medium">Milieu de culture</dt>
              <dd className="text-ink-primary font-semibold mt-0.5 leading-snug">
                {analysis.medium}
              </dd>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-surface-subtle border border-line-subtle p-2.5">
                <dt className="flex items-center gap-1 text-ink-muted">
                  <Thermometer className="w-3 h-3 text-pasteur-600" />
                  Incubation
                </dt>
                <dd className="text-sm font-bold text-ink-primary mt-0.5 tabular-nums">
                  {analysis.temperature} °C
                </dd>
              </div>
              <div className="rounded-xl bg-surface-subtle border border-line-subtle p-2.5">
                <dt className="flex items-center gap-1 text-ink-muted">
                  <Clock className="w-3 h-3 text-pasteur-600" />
                  Mise en étuve
                </dt>
                <dd className="text-xs font-bold text-ink-primary mt-0.5 tabular-nums">
                  {formatDateFr(analysis.incubationDate)}
                  <span className="block text-[11px] font-medium text-ink-secondary">
                    à {formatTime(analysis.incubationTime)}
                  </span>
                </dd>
              </div>
            </div>
            {analysis.operatorNotes && (
              <div className="text-[11px] text-ink-secondary bg-surface-subtle rounded-lg px-2.5 py-2 border border-line-subtle">
                {analysis.operatorNotes}
              </div>
            )}
          </dl>

          <button
            type="button"
            onClick={() => onEnterResult(analysis)}
            className={`mt-4 w-full ${hasResult ? 'btn-ghost !min-h-[40px]' : 'btn-secondary !min-h-[42px]'}`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>{hasResult ? 'Modifier la lecture' : 'Saisir les résultats'}</span>
          </button>
        </article>

        {/* Carte 2 : Dénombrement / Résultat (Teinte Y : Vert Émeraude Labo) */}
        {hasResult ? (
          <article className="lab-card p-4 sm:p-5 flex flex-col border-t-4 border-t-labo-500 bg-labo-50/70 border-labo-200 tap-bounce-card">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-labo-700">
                <Calculator className="w-3.5 h-3.5" />
                2 · Dénombrement
              </span>
              <span className="text-[11px] font-medium text-ink-muted">
                {duration ? `Durée : ${duration}` : 'Lu'}
              </span>
            </div>

            <div className="rounded-xl bg-labo-50 border border-labo-200 p-3.5 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-labo-700">
                {isPathogen
                  ? 'Résultat dans 25 g'
                  : analysis.result.isPositive
                    ? 'Écriture scientifique (2 ch. sign.)'
                    : 'Résultat observé'}
              </p>
              <p className="mt-1 text-xl sm:text-2xl font-bold text-pasteur-800 tabular-nums">
                {isPathogen
                  ? analysis.result.isPositive
                    ? 'Présent'
                    : 'Absent'
                  : analysis.result.isPositive
                    ? formatScientificUfc(analysis.result.ufc)
                    : 'Négatif'}
              </p>
              {!isPathogen && analysis.result.isPositive && (
                <p className="mt-0.5 text-[11px] font-medium text-ink-secondary tabular-nums">
                  {formatUfc(analysis.result.ufc)}
                </p>
              )}
            </div>

            <dl className="mt-3.5 space-y-2 text-xs flex-1">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-muted">Sortie d’étuve</dt>
                <dd className="font-semibold text-ink-primary tabular-nums">
                  {formatDateFr(analysis.result.readingDate)} à {formatTime(analysis.result.readingTime)}
                </dd>
              </div>
              {!isPathogen && analysis.result.isPositive && totalColonies !== null && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">Colonies comptées</dt>
                  <dd className="font-semibold text-ink-primary tabular-nums">
                    {totalColonies} ({analysis.result.dilutionLabel})
                  </dd>
                </div>
              )}
              <div className="rounded-lg bg-surface-subtle border border-line-subtle px-2.5 py-2 font-mono text-[11px] text-ink-secondary leading-relaxed">
                {analysis.result.formulaUsed}
              </div>
              {outsideRange && (
                <p className="flex items-start gap-1.5 text-[11px] text-pasteur-800 bg-pasteur-50 border border-pasteur-200 rounded-lg px-2.5 py-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    Comptage hors plage significative ({germ.colonyRangeMin}–{germ.colonyRangeMax} colonies).
                  </span>
                </p>
              )}
            </dl>
          </article>
        ) : (
          <div className="rounded-2xl border border-dashed border-line-strong bg-surface-subtle p-5 flex flex-col items-center justify-center text-center gap-2">
            <Calculator className="w-6 h-6 text-ink-muted" />
            <p className="text-xs font-semibold text-ink-secondary">
              Carte de comptage générée automatiquement
            </p>
            <p className="text-[11px] text-ink-muted max-w-[240px] leading-relaxed">
              Dès la saisie des colonies après sortie d’étuve, le dénombrement ISO 7218 apparaîtra ici.
            </p>
          </div>
        )}

        {/* Carte 3 : Interprétation & Synthèse (Teinte X : Bleu Pasteur) */}
        {hasResult && interpretation ? (
          <article className="lab-card p-4 sm:p-5 flex flex-col border-t-4 border-t-pasteur-700 bg-pasteur-50/80 border-pasteur-200 tap-bounce-card">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-pasteur-800">
                <FileText className="w-3.5 h-3.5" />
                3 · Interprétation
              </span>
              <VerdictBadge verdict={interpretation.verdict} />
            </div>

            <h4 className="text-sm font-bold text-ink-primary">{interpretation.title}</h4>
            <p className="mt-1 text-[11px] font-mono text-pasteur-700 bg-surface-card border border-pasteur-200 rounded-lg px-2 py-1">
              Condition : {interpretation.conditionMet}
            </p>
            <p className="mt-2 text-xs text-ink-secondary leading-relaxed">
              {interpretation.summary}
            </p>

            <div className="mt-3 rounded-xl bg-surface-card border border-line-subtle p-3 space-y-1 text-[11px]">
              <p className="font-semibold uppercase tracking-wide text-pasteur-700">
                Synthèse & recommandation
              </p>
              <p className="text-ink-secondary leading-relaxed">
                {interpretation.recommendation}
              </p>
            </div>

            {interpretation.thresholds && (
              <div className="mt-auto pt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-ink-muted tabular-nums">
                <span>m : {interpretation.thresholds.m.toLocaleString('fr-FR')}</span>
                <span>3m : {interpretation.thresholds.sat.toLocaleString('fr-FR')}</span>
                <span>M (10m) : {interpretation.thresholds.max.toLocaleString('fr-FR')}</span>
                <span>S (1 000m) : {interpretation.thresholds.cor.toLocaleString('fr-FR')}</span>
              </div>
            )}
          </article>
        ) : (
          <div className="rounded-2xl border border-dashed border-line-strong bg-surface-subtle p-5 flex flex-col items-center justify-center text-center gap-2">
            <ArrowRight className="w-6 h-6 text-ink-muted" />
            <p className="text-xs font-semibold text-ink-secondary">
              Carte d’interprétation & synthèse
            </p>
            <p className="text-[11px] text-ink-muted max-w-[240px] leading-relaxed">
              La classe (QMTS, QMS, QMA, QMNS ou AC) et la synthèse pour le rapport s’afficheront ici.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
