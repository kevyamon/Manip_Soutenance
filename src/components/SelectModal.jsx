import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';

export function SelectModal({
  id,
  label,
  value,
  options = [],
  onChange,
  disabled = false,
  placeholder = 'Sélectionner...',
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const selected = options.find((opt) => String(opt.value) === String(value));

  const handleSelect = (nextValue) => {
    onChange(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className="relative">
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(true)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="input-field flex items-center justify-between gap-2 text-left hover:border-pasteur-400 disabled:bg-surface-muted disabled:text-ink-secondary disabled:cursor-not-allowed tap-bounce"
      >
        <span className={`truncate ${selected ? 'text-ink-primary font-medium' : 'text-ink-muted'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown className="w-4 h-4 text-pasteur-600 shrink-0" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-surface-overlay p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={label || 'Sélection'}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full sm:max-w-md max-h-[82vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-surface-card border border-line-subtle shadow-raised overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-pasteur-600 text-ink-inverted px-5 py-4 flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-pasteur-100">
                  Sélection
                </p>
                <p className="text-base font-bold truncate">
                  {label || 'Choisir une option'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer"
                className="p-1.5 rounded-xl bg-pasteur-700/60 hover:bg-pasteur-800 transition-colors tap-bounce"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div role="listbox" className="p-3 overflow-y-auto space-y-2">
              {options.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full rounded-2xl border px-4 py-3 text-left flex items-center justify-between gap-3 transition-all tap-bounce ${
                      isSelected
                        ? 'bg-labo-50 border-labo-400 text-labo-800 shadow-card'
                        : 'bg-surface-subtle border-line-subtle text-ink-primary hover:bg-pasteur-50 hover:border-pasteur-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-snug">{opt.label}</p>
                      {opt.sublabel && (
                        <p className="text-[11px] text-ink-muted mt-0.5 leading-snug">
                          {opt.sublabel}
                        </p>
                      )}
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
          </div>
        </div>
      )}
    </div>
  );
}
