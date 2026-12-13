import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { getTodayIso, getCurrentTime } from '../utils/formatters.js';

export function ProtocolFormModal({
  open,
  germs,
  existingGermCodes = [],
  initialAnalysis,
  onSave,
  onClose,
}) {
  const availableGerms = initialAnalysis
    ? germs.filter((g) => g.code === initialAnalysis.germCode)
    : germs.filter((g) => !existingGermCodes.includes(g.code));

  const [germCode, setGermCode] = useState('');
  const [medium, setMedium] = useState('');
  const [temperature, setTemperature] = useState(30);
  const [incubationDate, setIncubationDate] = useState(getTodayIso());
  const [incubationTime, setIncubationTime] = useState(getCurrentTime());
  const [operatorNotes, setOperatorNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialAnalysis) {
      setGermCode(initialAnalysis.germCode);
      setMedium(initialAnalysis.medium || '');
      setTemperature(initialAnalysis.temperature ?? 30);
      setIncubationDate(initialAnalysis.incubationDate || getTodayIso());
      setIncubationTime(initialAnalysis.incubationTime || getCurrentTime());
      setOperatorNotes(initialAnalysis.operatorNotes || '');
    } else {
      const first = availableGerms[0] || germs[0];
      if (first) {
        setGermCode(first.code);
        setMedium(first.defaultMedium);
        setTemperature(first.defaultTemp);
      }
      setIncubationDate(getTodayIso());
      setIncubationTime(getCurrentTime());
      setOperatorNotes('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialAnalysis]);

  if (!open) return null;

  const selectedGerm = germs.find((g) => g.code === germCode);

  const handleSelectGerm = (nextCode) => {
    setGermCode(nextCode);
    const match = germs.find((g) => g.code === nextCode);
    if (match) {
      setMedium(match.defaultMedium);
      setTemperature(match.defaultTemp);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!germCode || !medium.trim()) return;
    onSave({
      germCode,
      medium: medium.trim(),
      temperature: Number(temperature) || 0,
      incubationDate,
      incubationTime,
      operatorNotes: operatorNotes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-surface-overlay p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="protocol-form-title"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-surface-card border border-line-subtle shadow-raised p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 id="protocol-form-title" className="text-lg font-bold text-ink-primary">
              {initialAnalysis ? 'Modifier le protocole' : 'Ajouter un germe à rechercher'}
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Paramètres de mise en culture et d’incubation à l’étuve.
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
          <div>
            <label htmlFor="protocol-germ" className="field-label">
              Germe recherché
            </label>
            <select
              id="protocol-germ"
              value={germCode}
              onChange={(e) => handleSelectGerm(e.target.value)}
              disabled={Boolean(initialAnalysis)}
              className="input-field disabled:bg-surface-muted disabled:text-ink-secondary"
            >
              {availableGerms.map((g) => (
                <option key={g.code} value={g.code}>
                  {g.label} ({g.shortLabel}) — {g.normReference}
                </option>
              ))}
            </select>
            {selectedGerm && (
              <p className="mt-1.5 text-xs text-ink-muted leading-relaxed">
                {selectedGerm.objective}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="protocol-medium" className="field-label">
              Milieu de culture utilisé *
            </label>
            <input
              id="protocol-medium"
              type="text"
              value={medium}
              onChange={(e) => setMedium(e.target.value)}
              placeholder="Ex. : VRBL, TSC, Hektoen..."
              className="input-field"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="protocol-temp" className="field-label">
                Température (°C)
              </label>
              <input
                id="protocol-temp"
                type="number"
                step="0.5"
                min="0"
                max="80"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className="input-field tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="protocol-date" className="field-label">
                Jour d’analyse
              </label>
              <input
                id="protocol-date"
                type="date"
                value={incubationDate}
                onChange={(e) => setIncubationDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="protocol-time" className="field-label">
                Heure de mise en étuve
              </label>
              <input
                id="protocol-time"
                type="time"
                value={incubationTime}
                onChange={(e) => setIncubationTime(e.target.value)}
                className="input-field tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="protocol-notes" className="field-label">
              Note technique (optionnel)
            </label>
            <textarea
              id="protocol-notes"
              rows={2}
              value={operatorNotes}
              onChange={(e) => setOperatorNotes(e.target.value)}
              placeholder="Numéro de lot du milieu, conditions d’anaérobiose, pré-enrichissement..."
              className="input-field resize-none"
            />
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button type="button" onClick={onClose} className="btn-ghost">
              Annuler
            </button>
            <button type="submit" className="btn-primary">
              {initialAnalysis ? 'Mettre à jour le protocole' : 'Enregistrer le protocole'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
