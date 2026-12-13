import React, { useState, useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import { calculateIsoUfc, interpretResult } from '../utils/isoCalculator.js';
import { getTodayIso, getCurrentTime } from '../utils/formatters.js';
import { VerdictBadge } from './Badge.jsx';
import { IsoCountSection } from './IsoCountSection.jsx';

export function ResultFormModal({ open, germ, analysis, onSave, onClose }) {
  const isPathogen = germ?.type === 'pathogen';
  const [readingDate, setReadingDate] = useState(getTodayIso());
  const [readingTime, setReadingTime] = useState(getCurrentTime());
  const [isPositive, setIsPositive] = useState(false);
  const [mode, setMode] = useState('colonies');
  const [coloniesD1, setColoniesD1] = useState('');
  const [coloniesD1b, setColoniesD1b] = useState('');
  const [coloniesD2, setColoniesD2] = useState('');
  const [coloniesD2b, setColoniesD2b] = useState('');
  const [volume, setVolume] = useState(1);
  const [dilution, setDilution] = useState(0.1);
  const [directUfc, setDirectUfc] = useState('');
  const [readingNotes, setReadingNotes] = useState('');

  useEffect(() => {
    if (!open || !analysis) return;
    const prev = analysis.result;
    setReadingDate(prev?.readingDate || getTodayIso());
    setReadingTime(prev?.readingTime || getCurrentTime());
    setIsPositive(Boolean(prev?.isPositive));
    setMode(prev?.mode || 'colonies');
    setColoniesD1(prev?.coloniesD1 ?? '');
    setColoniesD1b(prev?.coloniesD1b ?? '');
    setColoniesD2(prev?.coloniesD2 ?? '');
    setColoniesD2b(prev?.coloniesD2b ?? '');
    setVolume(prev?.volume ?? 1);
    setDilution(prev?.dilution ?? 0.1);
    setDirectUfc(prev?.directUfc ?? '');
    setReadingNotes(prev?.readingNotes || '');
  }, [open, analysis]);

  const computed = useMemo(() => {
    if (isPathogen || !isPositive) return null;
    return calculateIsoUfc({
      mode,
      coloniesD1: coloniesD1 === '' ? 0 : coloniesD1,
      coloniesD1b,
      coloniesD2,
      coloniesD2b,
      volume,
      dilution,
      directUfc: directUfc === '' ? 0 : directUfc,
    });
  }, [
    isPathogen,
    isPositive,
    mode,
    coloniesD1,
    coloniesD1b,
    coloniesD2,
    coloniesD2b,
    volume,
    dilution,
    directUfc,
  ]);

  const previewInterpretation = useMemo(() => {
    if (!germ) return null;
    return interpretResult(germ, { isPositive, ufc: computed?.ufc ?? 0 });
  }, [germ, isPositive, computed]);

  if (!open || !germ || !analysis) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({
      readingDate,
      readingTime,
      isPositive,
      mode: isPathogen ? 'pathogen' : mode,
      coloniesD1,
      coloniesD1b,
      coloniesD2,
      coloniesD2b,
      volume: Number(volume) || 1,
      dilution: Number(dilution) || 0.1,
      directUfc,
      ufc: isPathogen ? null : isPositive ? computed?.ufc ?? 0 : 0,
      totalColonies: isPathogen ? null : isPositive ? computed?.totalColonies ?? null : 0,
      dilutionLabel: isPathogen ? '25 g' : isPositive ? computed?.dilutionLabel ?? '—' : '—',
      formulaUsed: isPathogen
        ? 'Recherche qualitative (présence / absence dans 25 g)'
        : isPositive
          ? computed?.formulaUsed ?? ''
          : 'Aucune colonie caractéristique observée',
      readingNotes: readingNotes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-surface-overlay p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-form-title"
    >
      <div className="w-full sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-surface-card border border-line-subtle shadow-raised p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 id="result-form-title" className="text-lg font-bold text-ink-primary">
              Lecture · {germ.label} ({germ.shortLabel})
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Sortie d’étuve : le calcul et l’interprétation sont mis à jour instantanément.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-2 rounded-xl text-ink-muted hover:bg-surface-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reading-date" className="field-label">
                Jour de sortie d’étuve
              </label>
              <input
                id="reading-date"
                type="date"
                value={readingDate}
                onChange={(e) => setReadingDate(e.target.value)}
                className="input-field"
                required
              />
            </div>
            <div>
              <label htmlFor="reading-time" className="field-label">
                Heure de lecture
              </label>
              <input
                id="reading-time"
                type="time"
                value={readingTime}
                onChange={(e) => setReadingTime(e.target.value)}
                className="input-field tabular-nums"
                required
              />
            </div>
          </div>

          <div>
            <span className="field-label">
              {isPathogen ? 'Résultat de recherche (dans 25 g)' : 'Résultat d’observation sur boîte'}
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIsPositive(false)}
                className={`rounded-xl border px-3 py-3 text-sm font-semibold transition-colors min-h-[44px] ${
                  !isPositive
                    ? 'border-labo-500 bg-labo-50 text-labo-700'
                    : 'border-line-default bg-surface-card text-ink-secondary hover:bg-surface-muted'
                }`}
              >
                {isPathogen ? 'Absent (Négatif)' : 'Négatif (0 colonie)'}
              </button>
              <button
                type="button"
                onClick={() => setIsPositive(true)}
                className={`rounded-xl border px-3 py-3 text-sm font-semibold transition-colors min-h-[44px] ${
                  isPositive
                    ? 'border-pasteur-700 bg-pasteur-600 text-ink-inverted'
                    : 'border-line-default bg-surface-card text-ink-secondary hover:bg-surface-muted'
                }`}
              >
                {isPathogen ? 'Présent (Positif)' : 'Positif (colonies)'}
              </button>
            </div>
          </div>

          {!isPathogen && isPositive && (
            <IsoCountSection
              mode={mode}
              setMode={setMode}
              dilution={dilution}
              setDilution={setDilution}
              volume={volume}
              setVolume={setVolume}
              coloniesD1={coloniesD1}
              setColoniesD1={setColoniesD1}
              coloniesD1b={coloniesD1b}
              setColoniesD1b={setColoniesD1b}
              coloniesD2={coloniesD2}
              setColoniesD2={setColoniesD2}
              coloniesD2b={coloniesD2b}
              setColoniesD2b={setColoniesD2b}
              directUfc={directUfc}
              setDirectUfc={setDirectUfc}
              computed={computed}
            />
          )}

          {previewInterpretation && (
            <div className="rounded-2xl border border-line-subtle bg-surface-subtle p-3.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  Aperçu de l’interprétation
                </p>
                <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                  {previewInterpretation.summary}
                </p>
              </div>
              <div className="shrink-0">
                <VerdictBadge verdict={previewInterpretation.verdict} />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="reading-notes" className="field-label">
              Remarques de lecture (optionnel)
            </label>
            <textarea
              id="reading-notes"
              rows={2}
              value={readingNotes}
              onChange={(e) => setReadingNotes(e.target.value)}
              placeholder="Morphologie des colonies, halo, confirmation biochimique..."
              className="input-field resize-none"
            />
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button type="button" onClick={onClose} className="btn-ghost">
              Annuler
            </button>
            <button type="submit" className="btn-secondary">
              Valider et générer les cartes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
