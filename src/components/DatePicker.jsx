import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { formatDateFr, getTodayIso } from '../utils/formatters.js';

const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

const WEEKDAYS_FR = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'];

function parseIso(dateStr) {
  if (!dateStr) return new Date();
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
}

function toIso(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function DatePicker({ id, value, onChange, label, required = false }) {
  const [open, setOpen] = useState(false);
  const initialDate = useMemo(() => parseIso(value), [value]);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const base = parseIso(value);
    setViewYear(base.getFullYear());
    setViewMonth(base.getMonth());
  }, [open, value]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Lundi = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells = [];
    for (let i = startWeekday - 1; i >= 0; i -= 1) {
      const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1;
      const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({
        day: daysInPrevMonth - i,
        iso: toIso(prevYear, prevMonth, daysInPrevMonth - i),
        outside: true,
      });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({
        day: d,
        iso: toIso(viewYear, viewMonth, d),
        outside: false,
      });
    }
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d += 1) {
      const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;
      const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({
        day: d,
        iso: toIso(nextYear, nextMonth, d),
        outside: true,
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const todayIso = getTodayIso();

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelect = (iso) => {
    onChange(iso);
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
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="input-field flex items-center justify-between gap-2 text-left hover:border-pasteur-400"
      >
        <span className={value ? 'text-ink-primary font-medium tabular-nums' : 'text-ink-muted'}>
          {value ? formatDateFr(value) : 'Choisir une date'}
        </span>
        <Calendar className="w-4 h-4 text-pasteur-600 shrink-0" />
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
          className="fixed inset-0 z-[60] flex items-center justify-center bg-surface-overlay p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Sélection de date — ${label || 'calendrier'}`}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xs sm:max-w-sm rounded-3xl bg-surface-card border border-line-subtle shadow-raised overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* En-tête immersif Bleu Pasteur */}
            <div className="bg-pasteur-600 text-ink-inverted px-5 py-4 flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-pasteur-100">
                  {label || 'Date sélectionnée'}
                </p>
                <p className="mt-1 text-lg font-bold capitalize tabular-nums">
                  {value ? formatDateFr(value) : 'Aucune date'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer le calendrier"
                className="p-1.5 rounded-xl bg-pasteur-700/60 hover:bg-pasteur-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Barre de navigation mois / année */}
            <div className="px-4 pt-4 pb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Mois précédent"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-line-subtle bg-surface-subtle text-pasteur-700 hover:bg-pasteur-50 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <p className="text-sm font-bold text-ink-primary">
                {MONTHS_FR[viewMonth]} {viewYear}
              </p>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Mois suivant"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-line-subtle bg-surface-subtle text-pasteur-700 hover:bg-pasteur-50 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Jours de la semaine */}
            <div className="px-4 grid grid-cols-7 gap-1 text-center mt-1">
              {WEEKDAYS_FR.map((dayName) => (
                <span
                  key={dayName}
                  className="text-[11px] font-bold uppercase tracking-wide text-ink-muted py-1"
                >
                  {dayName}
                </span>
              ))}
            </div>

            {/* Grille des dates */}
            <div className="px-4 pb-3 grid grid-cols-7 gap-1">
              {calendarDays.map((cell) => {
                const isSelected = cell.iso === value;
                const isToday = cell.iso === todayIso;
                let cellClass =
                  'text-ink-primary hover:bg-labo-50 hover:text-labo-700';
                if (cell.outside) {
                  cellClass = 'text-ink-muted/50 hover:bg-surface-muted';
                }
                if (isToday && !isSelected) {
                  cellClass =
                    'bg-labo-50 text-labo-700 border border-labo-300 font-bold hover:bg-labo-100';
                }
                if (isSelected) {
                  cellClass =
                    'bg-pasteur-600 text-ink-inverted font-bold shadow-card hover:bg-pasteur-700';
                }

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => handleSelect(cell.iso)}
                    className={`h-9 w-full rounded-xl text-xs tabular-nums transition-all flex items-center justify-center ${cellClass}`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            {/* Raccourcis */}
            <div className="px-4 py-3 border-t border-line-subtle bg-surface-subtle flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleSelect(todayIso)}
                className="rounded-xl px-3 py-2 text-xs font-semibold text-labo-700 bg-labo-50 border border-labo-200 hover:bg-labo-100 transition-colors"
              >
                Aujourd’hui
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-muted transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
