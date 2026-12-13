import React from 'react';
import {
  CheckCircle2,
  XCircle,
  FlaskConical,
  RotateCcw,
  Award,
} from 'lucide-react';
import { VERDICT_OPTIONS } from '../../constants/simulationData.js';
import { SelectModal } from '../SelectModal.jsx';
import { VerdictBadge } from '../Badge.jsx';

export function ReadingDebriefStage({
  sample,
  confirmationDone,
  onRunConfirmation,
  chosenVerdict,
  onChooseVerdict,
  evaluation,
  onSubmitVerdict,
  onNewSimulation,
}) {
  return (
    <div className="space-y-5">
      {/* Sortie d'étuve : observation visuelle */}
      <section className="lab-card p-5 sm:p-6 border-t-4 border-t-labo-500 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-labo-700">
              Sortie d’étuve · {sample.code}
            </p>
            <h3 className="text-lg font-bold text-ink-primary">
              Lecture de tes boîtes / tubes
            </h3>
          </div>
          {sample.isTrap && evaluation && (
            <span className="rounded-full bg-pasteur-600 text-ink-inverted px-3 py-1 text-[11px] font-bold">
              Échantillon piégé
            </span>
          )}
        </div>

        <div className={`grid grid-cols-1 ${sample.altImg ? 'md:grid-cols-2' : 'max-w-lg'} gap-4`}>
          <img
            src={sample.plateImg}
            alt={`Résultat visuel pour ${sample.name}`}
            className="w-full aspect-[4/3] object-cover rounded-2xl border border-line-subtle bg-surface-muted"
          />
          {sample.altImg && (
            <img
              src={sample.altImg}
              alt={`Milieu complémentaire pour ${sample.name}`}
              className="w-full aspect-[4/3] object-cover rounded-2xl border border-line-subtle bg-surface-muted"
            />
          )}
        </div>

        <div className="rounded-xl bg-pasteur-50 border border-pasteur-200 p-3.5 text-xs text-ink-primary leading-relaxed">
          <span className="font-bold text-pasteur-800">Observation brute : </span>
          {sample.resultSummary}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            type="button"
            onClick={onRunConfirmation}
            className={confirmationDone ? 'btn-ghost !min-h-[42px] text-xs' : 'btn-secondary !min-h-[42px] text-xs'}
          >
            <FlaskConical className="w-4 h-4" />
            {confirmationDone
              ? 'Test de confirmation réalisé'
              : 'Faire le test de confirmation biochimique'}
          </button>
          {confirmationDone && (
            <p className="text-xs font-medium text-labo-800 bg-labo-50 border border-labo-200 rounded-xl px-3.5 py-2 flex-1">
              {sample.confirmationTest}
            </p>
          )}
        </div>
      </section>

      {/* Diagnostic joueur */}
      {!evaluation && (
        <section className="lab-card p-5 sm:p-6 bg-pasteur-50/60 border-pasteur-200 space-y-4">
          <h4 className="text-base font-bold text-ink-primary">
            Ton diagnostic microbiologique
          </h4>
          <SelectModal
            id="sim-verdict"
            label="Quelle classe attribues-tu à cet échantillon ?"
            value={chosenVerdict}
            onChange={onChooseVerdict}
            placeholder="Choisis QMTS, QMS, QMA, QMNS ou AC..."
            options={VERDICT_OPTIONS}
          />
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!chosenVerdict}
              onClick={onSubmitVerdict}
              className="btn-primary"
            >
              Valider mon diagnostic
            </button>
          </div>
        </section>
      )}

      {/* Score & Débriefing détaillé */}
      {evaluation && (
        <section className="lab-card p-5 sm:p-6 border-t-4 border-t-pasteur-600 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-labo-500 text-ink-inverted">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Score de manipulation
                </p>
                <p className="text-2xl font-bold text-pasteur-800 tabular-nums">
                  {evaluation.score} / 100{' '}
                  <span className="text-sm font-medium text-ink-muted">
                    ({evaluation.passed} / {evaluation.total} critères)
                  </span>
                </p>
              </div>
            </div>
            <VerdictBadge verdict={sample.trueVerdict} size="md" />
          </div>

          <p className="rounded-xl bg-labo-50 border border-labo-200 px-3.5 py-2.5 text-xs text-labo-800 font-medium leading-relaxed">
            {sample.trapNote}
          </p>

          <ul className="space-y-2">
            {evaluation.checks.map((item) => (
              <li
                key={item.label}
                className={`rounded-xl border px-3.5 py-2.5 flex items-start gap-2.5 text-xs ${
                  item.ok
                    ? 'bg-labo-50/70 border-labo-200 text-labo-900'
                    : 'bg-pasteur-50 border-pasteur-300 text-pasteur-900'
                }`}
              >
                {item.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-labo-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-pasteur-800 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold">{item.label}</p>
                  <p className="text-ink-secondary mt-0.5 leading-snug">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex justify-end">
            <button type="button" onClick={onNewSimulation} className="btn-primary">
              <RotateCcw className="w-4 h-4" />
              Nouvel échantillon mystère
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
