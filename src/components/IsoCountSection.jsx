import React from 'react';
import { Calculator } from 'lucide-react';
import { DILUTION_PRESETS } from '../constants/microbiology.js';
import { formatUfc } from '../utils/formatters.js';

export function IsoCountSection({
  mode,
  setMode,
  dilution,
  setDilution,
  volume,
  setVolume,
  coloniesD1,
  setColoniesD1,
  coloniesD1b,
  setColoniesD1b,
  coloniesD2,
  setColoniesD2,
  coloniesD2b,
  setColoniesD2b,
  directUfc,
  setDirectUfc,
  computed,
}) {
  return (
    <div className="rounded-2xl border border-line-subtle bg-surface-subtle p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-pasteur-700">
          <Calculator className="w-4 h-4" />
          Calcul automatique ISO 7218
        </span>
        <div className="inline-flex rounded-lg border border-line-default bg-surface-card p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('colonies')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              mode === 'colonies' ? 'bg-pasteur-600 text-ink-inverted' : 'text-ink-secondary'
            }`}
          >
            Par colonies
          </button>
          <button
            type="button"
            onClick={() => setMode('direct')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              mode === 'direct' ? 'bg-pasteur-600 text-ink-inverted' : 'text-ink-secondary'
            }`}
          >
            UFC/g direct
          </button>
        </div>
      </div>

      {mode === 'colonies' ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="result-dilution" className="field-label">
                Dilution principale (d)
              </label>
              <select
                id="result-dilution"
                value={dilution}
                onChange={(e) => setDilution(Number(e.target.value))}
                className="input-field font-mono"
              >
                {DILUTION_PRESETS.map((preset) => (
                  <option key={preset.value} value={preset.value}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="result-volume" className="field-label">
                Volume ensemencé V (mL)
              </label>
              <input
                id="result-volume"
                type="number"
                step="0.1"
                min="0.1"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                className="input-field tabular-nums"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="col-d1" className="field-label">
                Boîte 1 · dilution d *
              </label>
              <input
                id="col-d1"
                type="number"
                min="0"
                value={coloniesD1}
                onChange={(e) => setColoniesD1(e.target.value)}
                placeholder="Ex. : 42"
                className="input-field tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="col-d1b" className="field-label">
                Boîte 2 · dilution d
              </label>
              <input
                id="col-d1b"
                type="number"
                min="0"
                value={coloniesD1b}
                onChange={(e) => setColoniesD1b(e.target.value)}
                placeholder="Optionnel"
                className="input-field tabular-nums"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="col-d2" className="field-label">
                Boîte 1 · dilution d/10
              </label>
              <input
                id="col-d2"
                type="number"
                min="0"
                value={coloniesD2}
                onChange={(e) => setColoniesD2(e.target.value)}
                placeholder="Optionnel"
                className="input-field tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="col-d2b" className="field-label">
                Boîte 2 · dilution d/10
              </label>
              <input
                id="col-d2b"
                type="number"
                min="0"
                value={coloniesD2b}
                onChange={(e) => setColoniesD2b(e.target.value)}
                placeholder="Optionnel"
                className="input-field tabular-nums"
              />
            </div>
          </div>
        </div>
      ) : (
        <div>
          <label htmlFor="direct-ufc" className="field-label">
            Charge mesurée (UFC/g)
          </label>
          <input
            id="direct-ufc"
            type="number"
            min="0"
            step="1"
            value={directUfc}
            onChange={(e) => setDirectUfc(e.target.value)}
            placeholder="Ex. : 420"
            className="input-field tabular-nums"
          />
        </div>
      )}

      {computed && (
        <div className="rounded-xl bg-surface-card border border-pasteur-200 px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-ink-muted truncate">
              {computed.formulaUsed}
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="block text-base font-bold text-pasteur-700 tabular-nums">
              {computed.scientificUfc}
            </span>
            <span className="block text-[10px] font-medium text-ink-muted tabular-nums">
              {formatUfc(computed.ufc)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
