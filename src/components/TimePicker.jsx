import React, { useState, useEffect, useRef } from 'react';
import { Clock, X } from 'lucide-react';
import { formatTime, getCurrentTime } from '../utils/formatters.js';

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES_STEP = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));

export function TimePicker({ id, label, value, onChange, required = false }) {
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState('08');
  const [minute, setMinute] = useState('00');
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const base = value || getCurrentTime();
    const [h = '08', m = '00'] = base.split(':');
    setHour(h.padStart(2, '0').slice(0, 2));
    setMinute(m.padStart(2, '0').slice(0, 2));
  }, [open, value]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const confirmTime = (nextHour = hour, nextMinute = minute) => {
    onChange(`${nextHour}:${nextMinute}`);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const applyNow = () => {
    const now = getCurrentTime();
    const [h, m] = now.split(':');
    setHour(h);
    setMinute(m);
    confirmTime(h, m);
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
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="input-field flex items-center justify-between gap-2 text-left hover:border-pasteur-400 tap-bounce"
      >
        <span className={value ? 'text-ink-primary font-medium tabular-nums' : 'text-ink-muted'}>
          {value ? formatTime(value) : 'Choisir l’heure'}
        </span>
        <Clock className="w-4 h-4 text-pasteur-600 shrink-0" />
      </button>
      {required && (
        <input
          type="text"
          value={value || ''}
          onChange={() => {}}
          required
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />
      )}

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-surface-overlay p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Sélection de l’heure — ${label || 'horloge'}`}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-surface-card border border-line-subtle shadow-raised overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-pasteur-600 text-ink-inverted px-5 py-4 flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-pasteur-100">
                  {label || 'Heure sélectionnée'}
                </p>
                <p className="mt-1 text-3xl font-bold font-mono tabular-nums tracking-wider">
                  {hour}:{minute}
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

            <div className="p-4 space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-ink-muted mb-2">
                  Heure
                </p>
                <div className="grid grid-cols-6 gap-1.5">
                  {HOURS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setHour(h)}
                      className={`h-9 rounded-xl text-xs font-semibold tabular-nums transition-all tap-bounce ${
                        hour === h
                          ? 'bg-pasteur-600 text-ink-inverted shadow-card'
                          : 'bg-surface-subtle border border-line-subtle text-ink-primary hover:bg-pasteur-50'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-ink-muted mb-2">
                  Minutes
                </p>
                <div className="grid grid-cols-6 gap-1.5">
                  {MINUTES_STEP.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMinute(m)}
                      className={`h-9 rounded-xl text-xs font-semibold tabular-nums transition-all tap-bounce ${
                        minute === m
                          ? 'bg-labo-500 text-ink-inverted shadow-card'
                          : 'bg-surface-subtle border border-line-subtle text-ink-primary hover:bg-labo-50'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-line-subtle bg-surface-subtle flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={applyNow}
                className="rounded-xl px-3 py-2 text-xs font-semibold text-labo-700 bg-labo-50 border border-labo-200 hover:bg-labo-100 transition-colors tap-bounce"
              >
                Maintenant
              </button>
              <button
                type="button"
                onClick={() => confirmTime()}
                className="btn-primary !min-h-[38px] !py-1.5 !px-4 text-xs"
              >
                Valider {hour}:{minute}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
