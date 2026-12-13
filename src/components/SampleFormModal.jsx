import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { COMMUNES_ABIDJAN } from '../constants/microbiology.js';
import { getTodayIso } from '../utils/formatters.js';

export function SampleFormModal({ open, initialSample, nextCodeHint, onSave, onClose }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [commune, setCommune] = useState(COMMUNES_ABIDJAN[3]);
  const [neighborhood, setNeighborhood] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(getTodayIso());
  const [analysisDate, setAnalysisDate] = useState(getTodayIso());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialSample) {
      setCode(initialSample.code || '');
      setName(initialSample.name || '');
      setCommune(initialSample.commune || COMMUNES_ABIDJAN[3]);
      setNeighborhood(initialSample.neighborhood || '');
      setPurchaseDate(initialSample.purchaseDate || getTodayIso());
      setAnalysisDate(initialSample.analysisDate || getTodayIso());
      setNotes(initialSample.notes || '');
    } else {
      setCode(nextCodeHint || '');
      setName('');
      setCommune(COMMUNES_ABIDJAN[3]);
      setNeighborhood('');
      setPurchaseDate(getTodayIso());
      setAnalysisDate(getTodayIso());
      setNotes('');
    }
    setError('');
  }, [open, initialSample, nextCodeHint]);

  if (!open) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Veuillez renseigner le nom ou la désignation de l’échantillon.');
      return;
    }
    if (!commune.trim()) {
      setError('Veuillez sélectionner la commune de prélèvement.');
      return;
    }
    onSave({
      code,
      name,
      commune,
      neighborhood,
      purchaseDate,
      analysisDate,
      notes,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-surface-overlay p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-form-title"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-surface-card border border-line-subtle shadow-raised p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 id="sample-form-title" className="text-lg font-bold text-ink-primary">
              {initialSample ? 'Modifier l’échantillon' : 'Nouvel échantillon'}
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Enregistrement de la fiche de prélèvement — chips de banane plantain.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le formulaire"
            className="p-2 rounded-xl text-ink-muted hover:bg-surface-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="sample-code" className="field-label">
                Code
              </label>
              <input
                id="sample-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ECH-01"
                className="input-field font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sample-name" className="field-label">
                Nom de l’échantillon *
              </label>
              <input
                id="sample-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. : Chips sucrées sachet 100 g"
                className="input-field"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="sample-commune" className="field-label">
                Commune (Abidjan) *
              </label>
              <select
                id="sample-commune"
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                className="input-field"
              >
                {COMMUNES_ABIDJAN.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sample-neighborhood" className="field-label">
                Quartier / lieu précis
              </label>
              <input
                id="sample-neighborhood"
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="Ex. : Marché d’Angré"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="sample-purchase-date" className="field-label">
                Date d’achat
              </label>
              <input
                id="sample-purchase-date"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="sample-analysis-date" className="field-label">
                Date d’analyse
              </label>
              <input
                id="sample-analysis-date"
                type="date"
                value={analysisDate}
                onChange={(e) => setAnalysisDate(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sample-notes" className="field-label">
              Observations de prélèvement
            </label>
            <textarea
              id="sample-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Aspect du sachet, étanchéité, étiquetage, conditionnement..."
              className="input-field resize-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-pasteur-900 bg-pasteur-50 border border-pasteur-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button type="button" onClick={onClose} className="btn-ghost">
              Annuler
            </button>
            <button type="submit" className="btn-primary">
              {initialSample ? 'Enregistrer les modifications' : 'Créer la carte échantillon'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
