import React, { useState, useEffect, useRef } from 'react';
import { X, RotateCcw, Upload, Download } from 'lucide-react';

export function SettingsModal({
  open,
  germs,
  onSaveGerms,
  onResetGerms,
  onExportJson,
  onImportJson,
  onClose,
}) {
  const [draft, setDraft] = useState(germs);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (open) setDraft(germs.map((g) => ({ ...g })));
  }, [open, germs]);

  if (!open) return null;

  const updateField = (code, field, value) => {
    setDraft((prev) =>
      prev.map((item) => (item.code === code ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = (event) => {
    event.preventDefault();
    const cleaned = draft.map((item) => ({
      ...item,
      thresholdM: item.type === 'pathogen' ? 0 : Math.max(0, Number(item.thresholdM) || 0),
      thresholdMax: item.type === 'pathogen' ? 0 : Math.max(0, Number(item.thresholdMax) || 0),
      defaultTemp: Number(item.defaultTemp) || 37,
    }));
    onSaveGerms(cleaned);
    onClose();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImportJson(parsed);
        onClose();
      } catch {
        // Fichier JSON invalide ignoré.
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-surface-overlay p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-surface-card border border-line-subtle shadow-raised p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 id="settings-modal-title" className="text-lg font-bold text-ink-primary">
              Critères microbiologiques & sauvegardes
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Ajustez les seuils m et M selon le référentiel en vigueur à l’URECO (IPCI).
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

        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-3">
            {draft.map((germ) => (
              <div
                key={germ.code}
                className="rounded-2xl border border-line-subtle bg-surface-subtle p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-pasteur-700">
                      {germ.label} ({germ.shortLabel})
                    </h3>
                    <p className="text-[11px] text-ink-muted">
                      {germ.type === 'pathogen'
                        ? 'Germe pathogène — tolérance zéro (absence dans 25 g)'
                        : 'Plan à 3 classes : ≤ m satisfaisant · m < N ≤ M acceptable · > M non satisfaisant'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <div className="sm:col-span-2">
                    <label htmlFor={`norm-${germ.code}`} className="field-label">
                      Référence (ISO / Codex)
                    </label>
                    <input
                      id={`norm-${germ.code}`}
                      type="text"
                      value={germ.normReference}
                      onChange={(e) => updateField(germ.code, 'normReference', e.target.value)}
                      className="input-field !min-h-[40px]"
                    />
                  </div>
                  {germ.type === 'quantitative' ? (
                    <>
                      <div>
                        <label htmlFor={`m-${germ.code}`} className="field-label">
                          Seuil m (UFC/g)
                        </label>
                        <input
                          id={`m-${germ.code}`}
                          type="number"
                          min="0"
                          value={germ.thresholdM}
                          onChange={(e) => updateField(germ.code, 'thresholdM', e.target.value)}
                          className="input-field !min-h-[40px] tabular-nums"
                        />
                      </div>
                      <div>
                        <label htmlFor={`max-${germ.code}`} className="field-label">
                          Seuil M (UFC/g)
                        </label>
                        <input
                          id={`max-${germ.code}`}
                          type="number"
                          min="0"
                          value={germ.thresholdMax}
                          onChange={(e) => updateField(germ.code, 'thresholdMax', e.target.value)}
                          className="input-field !min-h-[40px] tabular-nums"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="sm:col-span-2">
                      <label htmlFor={`temp-${germ.code}`} className="field-label">
                        Température par défaut (°C)
                      </label>
                      <input
                        id={`temp-${germ.code}`}
                        type="number"
                        step="0.5"
                        value={germ.defaultTemp}
                        onChange={(e) => updateField(germ.code, 'defaultTemp', e.target.value)}
                        className="input-field !min-h-[40px] tabular-nums"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-line-subtle bg-surface-card p-4 flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-xs font-medium text-ink-secondary">
              Sauvegarde locale JSON (transfert téléphone / ordinateur)
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExportJson}
                className="btn-ghost !min-h-[38px] !py-1.5 !px-3 text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Sauvegarder JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-ghost !min-h-[38px] !py-1.5 !px-3 text-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                Restaurer JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <button
              type="button"
              onClick={() => {
                onResetGerms();
                onClose();
              }}
              className="btn-ghost text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser les seuils
            </button>
            <div className="flex flex-col-reverse sm:flex-row gap-2.5">
              <button type="button" onClick={onClose} className="btn-ghost">
                Fermer
              </button>
              <button type="submit" className="btn-primary">
                Enregistrer les paramètres
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
