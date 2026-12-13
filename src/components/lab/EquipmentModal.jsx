import React from 'react';
import { X, Check, Package } from 'lucide-react';
import { LAB_EQUIPMENT } from '../../constants/simulationData.js';

export function EquipmentModal({ open, selectedIds = [], onToggle, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-surface-overlay p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Armoire d’équipements et réactifs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-surface-card border border-line-subtle shadow-raised overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-pasteur-600 text-ink-inverted px-5 py-4 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Package className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-pasteur-100">
                Armoire virtuelle
              </p>
              <h2 className="text-base font-bold truncate">
                Équipements & réactifs ({selectedIds.length} sorti{selectedIds.length > 1 ? 's' : ''})
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer l’armoire"
            className="p-1.5 rounded-xl bg-pasteur-700/60 hover:bg-pasteur-800 transition-colors tap-bounce"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {LAB_EQUIPMENT.map((item) => {
            const isSelected = selectedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggle(item.id)}
                className={`rounded-2xl border px-3.5 py-3 text-left flex items-center justify-between gap-2.5 transition-all tap-bounce ${
                  isSelected
                    ? 'bg-labo-50 border-labo-400 text-labo-800 shadow-card'
                    : 'bg-surface-subtle border-line-subtle text-ink-primary hover:bg-pasteur-50 hover:border-pasteur-200'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold leading-snug">{item.name}</p>
                  <p className="text-[11px] text-ink-muted mt-0.5 leading-snug">
                    {item.detail}
                  </p>
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? 'bg-labo-500 border-labo-500 text-ink-inverted'
                      : 'border-line-default bg-surface-card'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="px-4 py-3 border-t border-line-subtle bg-surface-subtle flex justify-end">
          <button type="button" onClick={onClose} className="btn-primary !min-h-[40px]">
            Déposer sur la paillasse
          </button>
        </div>
      </div>
    </div>
  );
}
