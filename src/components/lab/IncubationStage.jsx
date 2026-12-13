import React, { useState, useEffect } from 'react';
import { Thermometer, Clock, FastForward, ArrowLeft } from 'lucide-react';
import { OVENS } from '../../constants/simulationData.js';

const TIME_PRESETS = [6, 12, 18, 24, 48];

export function IncubationStage({
  ovenTemp,
  onSelectTemp,
  incubationHours,
  onSelectHours,
  onBackToBench,
  onCompleteIncubation,
}) {
  const [simulating, setSimulating] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!simulating) return undefined;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          window.setTimeout(onCompleteIncubation, 220);
          return 100;
        }
        return prev + 10;
      });
    }, 110);
    return () => window.clearInterval(timer);
  }, [simulating, onCompleteIncubation]);

  const elapsedSimulated = Math.round((progress / 100) * incubationHours);

  return (
    <section className="lab-card p-5 sm:p-6 space-y-6 bg-pasteur-50/50 border-pasteur-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-ink-primary">
            Mise en étuve & simulation du temps
          </h3>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Choisis la température d’étuve et la durée d’incubation adaptées au germe recherché.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToBench}
          disabled={simulating}
          className="btn-ghost !min-h-[38px] !px-3 text-xs shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Paillasse
        </button>
      </div>

      {/* Sélection des 4 étuves */}
      <div className="space-y-2.5">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-pasteur-700">
          <Thermometer className="w-4 h-4" />
          1 · Sélectionne une étuve
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {OVENS.map((oven, idx) => {
            const isSelected = ovenTemp === oven.temp;
            const isLabo = idx % 2 === 1;
            return (
              <button
                key={oven.temp}
                type="button"
                disabled={simulating}
                onClick={() => onSelectTemp(oven.temp)}
                className={`rounded-2xl border p-4 text-left transition-all tap-bounce ${
                  isSelected
                    ? isLabo
                      ? 'bg-labo-500 border-labo-600 text-ink-inverted shadow-raised'
                      : 'bg-pasteur-600 border-pasteur-700 text-ink-inverted shadow-raised'
                    : 'bg-surface-card border-line-default text-ink-primary hover:bg-surface-muted'
                }`}
              >
                <p className="text-xl font-bold tabular-nums">{oven.temp} °C</p>
                <p
                  className={`text-[11px] font-medium mt-1 ${
                    isSelected ? 'text-ink-inverted/90' : 'text-ink-muted'
                  }`}
                >
                  {oven.label}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Durée d'incubation */}
      <div className="space-y-2.5">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-labo-700">
          <Clock className="w-4 h-4" />
          2 · Choisis la durée d’incubation
        </p>
        <div className="flex flex-wrap gap-2">
          {TIME_PRESETS.map((h) => (
            <button
              key={h}
              type="button"
              disabled={simulating}
              onClick={() => onSelectHours(h)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-bold tabular-nums transition-all min-h-[44px] tap-bounce ${
                incubationHours === h
                  ? 'bg-labo-500 border-labo-600 text-ink-inverted shadow-card'
                  : 'bg-surface-card border-line-default text-ink-secondary hover:bg-labo-50'
              }`}
            >
              {h} h
            </button>
          ))}
        </div>
      </div>

      {simulating ? (
        <div className="rounded-2xl bg-surface-card border border-labo-200 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-pasteur-800">
            <span>Incubation accélérée à {ovenTemp} °C…</span>
            <span className="tabular-nums">
              {elapsedSimulated} h / {incubationHours} h
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-surface-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-labo-500 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setProgress(0);
              setSimulating(true);
            }}
            className="btn-secondary"
          >
            <FastForward className="w-4 h-4" />
            Lancer & avancer le temps (+{incubationHours} h)
          </button>
        </div>
      )}
    </section>
  );
}
