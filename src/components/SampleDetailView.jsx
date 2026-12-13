import React from 'react';
import {
  MapPin,
  Calendar,
  Plus,
  Pencil,
  Trash2,
  FlaskConical,
} from 'lucide-react';
import { formatDateFr } from '../utils/formatters.js';
import { computeSampleOverallVerdict } from '../utils/isoCalculator.js';
import { VerdictBadge } from './Badge.jsx';
import { AnalysisChainRow } from './AnalysisChainRow.jsx';

export function SampleDetailView({
  sample,
  germs,
  germsByCode,
  onEditSample,
  onDeleteSample,
  onAddProtocol,
  onEditProtocol,
  onEnterResult,
  onDeleteAnalysis,
}) {
  const overallVerdict = computeSampleOverallVerdict(sample.analyses, germsByCode);
  const allGermsAdded = sample.analyses.length >= germs.length;

  return (
    <div className="space-y-6">
      <section className="lab-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-pasteur-700 bg-pasteur-50 border border-pasteur-200 rounded-lg px-2.5 py-1">
                {sample.code}
              </span>
              <VerdictBadge verdict={overallVerdict} size="md" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-ink-primary">
              {sample.name}
            </h2>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs sm:text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-pasteur-600" />
                {sample.commune}
                {sample.neighborhood ? ` — ${sample.neighborhood}` : ''}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-pasteur-600" />
                Achat : {formatDateFr(sample.purchaseDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-labo-600" />
                Analyse : {formatDateFr(sample.analysisDate)}
              </span>
            </div>
            {sample.notes && (
              <p className="text-xs text-ink-secondary bg-surface-subtle border border-line-subtle rounded-xl px-3.5 py-2.5 mt-2">
                {sample.notes}
              </p>
            )}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEditSample}
              className="btn-ghost !min-h-[40px] !px-3"
            >
              <Pencil className="w-4 h-4" />
              <span>Modifier</span>
            </button>
            <button
              type="button"
              onClick={onDeleteSample}
              aria-label="Supprimer l’échantillon"
              className="btn-ghost !min-h-[40px] !px-3 text-pasteur-900"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-ink-primary">
            Analyses microbiologiques ({sample.analyses.length} / {germs.length})
          </h3>
          <p className="text-xs text-ink-muted">
            Chaque germe suit automatiquement la séquence : Protocole → Dénombrement → Interprétation.
          </p>
        </div>
        {!allGermsAdded && (
          <button type="button" onClick={onAddProtocol} className="btn-primary">
            <Plus className="w-4 h-4" />
            <span>Ajouter un germe</span>
          </button>
        )}
      </div>

      {sample.analyses.length === 0 ? (
        <div className="lab-card p-8 sm:p-10 text-center flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pasteur-50 text-pasteur-700">
            <FlaskConical className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-ink-primary">
            Aucun germe enregistré pour cet échantillon
          </h4>
          <p className="text-sm text-ink-secondary max-w-md">
            Ajoutez votre premier paramètre (Coliformes totaux, Coliformes thermotolérants, ASR ou Salmonella) pour initier le suivi d’incubation.
          </p>
          <button type="button" onClick={onAddProtocol} className="btn-secondary mt-1">
            <Plus className="w-4 h-4" />
            <span>Démarrer la première analyse</span>
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {sample.analyses.map((analysis) => (
            <AnalysisChainRow
              key={analysis.germCode}
              germ={germsByCode[analysis.germCode]}
              analysis={analysis}
              onEditProtocol={onEditProtocol}
              onEnterResult={onEnterResult}
              onDeleteAnalysis={onDeleteAnalysis}
            />
          ))}
        </div>
      )}
    </div>
  );
}
