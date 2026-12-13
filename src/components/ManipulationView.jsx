import React, { useState, useCallback } from 'react';
import { Shuffle, FlaskConical, Thermometer, ClipboardCheck } from 'lucide-react';
import {
  MYSTERY_SAMPLES,
  TARGET_PROTOCOLS,
  evaluateSimulation,
} from '../constants/simulationData.js';
import { EquipmentModal } from './lab/EquipmentModal.jsx';
import { LabBench } from './lab/LabBench.jsx';
import { IncubationStage } from './lab/IncubationStage.jsx';
import { ReadingDebriefStage } from './lab/ReadingDebriefStage.jsx';

const EMPTY_ZONES = {
  asepsie: [],
  sm: [],
  dilution: [],
  seeding: [],
};

const STEPS = [
  { id: 'bench', label: 'Paillasse', icon: FlaskConical },
  { id: 'oven', label: 'Étuve', icon: Thermometer },
  { id: 'read', label: 'Lecture', icon: ClipboardCheck },
];

function pickRandomSample(excludeId = null) {
  const pool = MYSTERY_SAMPLES.filter((s) => s.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)] || MYSTERY_SAMPLES[0];
}

export function ManipulationView() {
  const [sample, setSample] = useState(() => pickRandomSample());
  const [stage, setStage] = useState('bench');
  const [cabinetOpen, setCabinetOpen] = useState(false);
  const [trayIds, setTrayIds] = useState(['bunsen', 'bag', 'ept', 'pipette']);
  const [placedTools, setPlacedTools] = useState(EMPTY_ZONES);
  const [bunsenLit, setBunsenLit] = useState(false);
  const [eptVolume, setEptVolume] = useState(225);
  const [ovenTemp, setOvenTemp] = useState(37);
  const [incubationHours, setIncubationHours] = useState(24);
  const [confirmationDone, setConfirmationDone] = useState(false);
  const [chosenVerdict, setChosenVerdict] = useState('');
  const [evaluation, setEvaluation] = useState(null);

  const protocol = TARGET_PROTOCOLS[sample.targetGerm];

  const startNewSimulation = useCallback(() => {
    setSample((prev) => pickRandomSample(prev.id));
    setStage('bench');
    setTrayIds(['bunsen', 'bag', 'ept', 'pipette']);
    setPlacedTools(EMPTY_ZONES);
    setBunsenLit(false);
    setEptVolume(225);
    setOvenTemp(37);
    setIncubationHours(24);
    setConfirmationDone(false);
    setChosenVerdict('');
    setEvaluation(null);
  }, []);

  const handleToggleEquipment = (id) => {
    setTrayIds((prev) => {
      if (prev.includes(id)) {
        setPlacedTools((zones) => ({
          asepsie: zones.asepsie.filter((x) => x !== id),
          sm: zones.sm.filter((x) => x !== id),
          dilution: zones.dilution.filter((x) => x !== id),
          seeding: zones.seeding.filter((x) => x !== id),
        }));
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  };

  const handlePlaceTool = (zoneId, toolId) => {
    setPlacedTools((prev) => {
      const cleaned = {
        asepsie: prev.asepsie.filter((x) => x !== toolId),
        sm: prev.sm.filter((x) => x !== toolId),
        dilution: prev.dilution.filter((x) => x !== toolId),
        seeding: prev.seeding.filter((x) => x !== toolId),
      };
      return {
        ...cleaned,
        [zoneId]: [...cleaned[zoneId], toolId],
      };
    });
  };

  const handleRemoveTool = (zoneId, toolId) => {
    setPlacedTools((prev) => ({
      ...prev,
      [zoneId]: prev[zoneId].filter((x) => x !== toolId),
    }));
    if (toolId === 'bunsen') setBunsenLit(false);
  };

  const handleSubmitVerdict = () => {
    const result = evaluateSimulation({
      sample,
      placedTools,
      bunsenLit,
      eptVolume,
      ovenTemp,
      incubationHours,
      confirmationDone,
      chosenVerdict,
    });
    setEvaluation(result);
  };

  return (
    <div className="space-y-5">
      {/* Bandeau mission échantillon mystère */}
      <section className="lab-card p-4 sm:p-5 bg-pasteur-50/70 border-pasteur-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold bg-pasteur-600 text-ink-inverted rounded-md px-2 py-0.5">
              {sample.code}
            </span>
            <span className="rounded-full bg-labo-50 border border-labo-200 px-2.5 py-0.5 text-[11px] font-bold text-labo-700">
              Mode simulation · hors base réelle
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-ink-primary">
            Mission : rechercher <span className="text-pasteur-700">{protocol.label} ({protocol.code})</span>
          </h2>
          <p className="text-xs text-ink-secondary">
            Échantillon mystère : <strong>{sample.name}</strong> ({sample.origin}). Prépare ta paillasse, incube puis pose ton verdict.
          </p>
        </div>
        <button
          type="button"
          onClick={startNewSimulation}
          className="btn-ghost !min-h-[40px] !px-3.5 text-xs shrink-0"
        >
          <Shuffle className="w-4 h-4" />
          Autre échantillon
        </button>
      </section>

      {/* Indicateur d'étapes */}
      <nav aria-label="Étapes de la simulation" className="grid grid-cols-3 gap-2">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isActive = stage === step.id;
          return (
            <div
              key={step.id}
              className={`rounded-2xl border px-3 py-2.5 flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                isActive
                  ? idx % 2 === 1
                    ? 'bg-labo-500 border-labo-600 text-ink-inverted shadow-card'
                    : 'bg-pasteur-600 border-pasteur-700 text-ink-inverted shadow-card'
                  : 'bg-surface-card border-line-subtle text-ink-muted'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>
                {idx + 1} · {step.label}
              </span>
            </div>
          );
        })}
      </nav>

      {/* Contenu de l'étape active */}
      {stage === 'bench' && (
        <LabBench
          benchImage={null}
          trayIds={trayIds}
          placedTools={placedTools}
          bunsenLit={bunsenLit}
          onToggleBunsen={() => setBunsenLit((prev) => !prev)}
          eptVolume={eptVolume}
          onChangeEptVolume={setEptVolume}
          onPlaceTool={handlePlaceTool}
          onRemoveTool={handleRemoveTool}
          onOpenCabinet={() => setCabinetOpen(true)}
          onGoToIncubation={() => setStage('oven')}
        />
      )}

      {stage === 'oven' && (
        <IncubationStage
          ovenTemp={ovenTemp}
          onSelectTemp={setOvenTemp}
          incubationHours={incubationHours}
          onSelectHours={setIncubationHours}
          onBackToBench={() => setStage('bench')}
          onCompleteIncubation={() => setStage('read')}
        />
      )}

      {stage === 'read' && (
        <ReadingDebriefStage
          sample={sample}
          confirmationDone={confirmationDone}
          onRunConfirmation={() => setConfirmationDone(true)}
          chosenVerdict={chosenVerdict}
          onChooseVerdict={setChosenVerdict}
          evaluation={evaluation}
          onSubmitVerdict={handleSubmitVerdict}
          onNewSimulation={startNewSimulation}
        />
      )}

      <EquipmentModal
        open={cabinetOpen}
        selectedIds={trayIds}
        onToggle={handleToggleEquipment}
        onClose={() => setCabinetOpen(false)}
      />
    </div>
  );
}
