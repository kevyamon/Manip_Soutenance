import React, { useState } from 'react';
import {
  Flame,
  Package,
  Droplets,
  Pipette,
  FlaskConical,
  TestTube2,
  X,
  ArrowRight,
  Hand,
} from 'lucide-react';
import { LAB_EQUIPMENT, BENCH_ZONES } from '../../constants/simulationData.js';

const ICON_BY_ID = {
  bunsen: Flame,
  bag: Package,
  ept: Droplets,
  ts: TestTube2,
  pipette: Pipette,
  vrbl: FlaskConical,
  tsn: TestTube2,
  hektoen: FlaskConical,
};

const EPT_VOLUMES = [90, 150, 225, 300];

export function LabBench({
  benchImage,
  trayIds,
  placedTools,
  bunsenLit,
  onToggleBunsen,
  eptVolume,
  onChangeEptVolume,
  onPlaceTool,
  onRemoveTool,
  onOpenCabinet,
  onGoToIncubation,
}) {
  const [selectedToolId, setSelectedToolId] = useState(null);
  const [draggedToolId, setDraggedToolId] = useState(null);

  const placedFlat = Object.values(placedTools).flat();
  const availableTray = LAB_EQUIPMENT.filter(
    (item) => trayIds.includes(item.id) && !placedFlat.includes(item.id)
  );

  const handleZoneDrop = (zoneId, toolId) => {
    const id = toolId || draggedToolId || selectedToolId;
    if (!id) return;
    onPlaceTool(zoneId, id);
    setSelectedToolId(null);
    setDraggedToolId(null);
  };

  const hasAnyMedium = (placedTools.seeding || []).length > 0;

  return (
    <div className="space-y-4">
      {/* Paillasse 2.5D illustrée */}
      <div className="lab-card overflow-hidden border-pasteur-200">
        <div
          className={`relative p-4 sm:p-5 bg-gradient-to-br from-pasteur-700 via-pasteur-600 to-labo-600 bg-cover bg-center`}
          style={
            benchImage
              ? { backgroundImage: `linear-gradient(rgba(6, 32, 39, 0.28), rgba(6, 32, 39, 0.42)), url(${benchImage})` }
              : undefined
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-pasteur-900/80 px-3 py-1.5 text-[11px] font-bold text-ink-inverted backdrop-blur">
              <Hand className="w-3.5 h-3.5" />
              Glisse un outil ou touche-le puis touche sa zone
            </span>
            <button
              type="button"
              onClick={onOpenCabinet}
              className="btn-secondary !min-h-[38px] !py-1.5 !px-3.5 text-xs shadow-card"
            >
              <Package className="w-3.5 h-3.5" />
              Ouvrir l’armoire
            </button>
          </div>

          {/* 4 zones de dépôt interactives */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {BENCH_ZONES.map((zone, idx) => {
              const itemsHere = (placedTools[zone.id] || [])
                .map((id) => LAB_EQUIPMENT.find((e) => e.id === id))
                .filter(Boolean);
              const isLabo = idx % 2 === 1;
              const isHighlighted =
                Boolean(selectedToolId && zone.accepts.includes(selectedToolId)) ||
                Boolean(draggedToolId && zone.accepts.includes(draggedToolId));

              return (
                <div
                  key={zone.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleZoneDrop(zone.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') handleZoneDrop(zone.id);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleZoneDrop(zone.id, e.dataTransfer.getData('text/plain'));
                  }}
                  className={`min-h-[150px] rounded-2xl border-2 p-3 flex flex-col gap-2 backdrop-blur-md transition-all cursor-pointer ${
                    isHighlighted
                      ? 'border-labo-400 bg-labo-50/95 shadow-raised scale-[1.01]'
                      : isLabo
                        ? 'border-labo-200/90 bg-surface-card/90'
                        : 'border-pasteur-200/90 bg-surface-card/90'
                  }`}
                >
                  <p
                    className={`text-[10px] font-bold uppercase tracking-wide ${
                      isLabo ? 'text-labo-700' : 'text-pasteur-700'
                    }`}
                  >
                    {zone.label}
                  </p>

                  {itemsHere.length === 0 ? (
                    <p className="text-[11px] text-ink-muted my-auto text-center">
                      Zone libre — dépose ton matériel ici
                    </p>
                  ) : (
                    <div className="space-y-1.5 flex-1">
                      {itemsHere.map((tool) => {
                        const Icon = ICON_BY_ID[tool.id] || FlaskConical;
                        return (
                          <div
                            key={tool.id}
                            className={`rounded-xl border px-2.5 py-2 flex items-center justify-between gap-2 text-xs font-semibold ${
                              isLabo
                                ? 'bg-labo-50 border-labo-200 text-labo-800'
                                : 'bg-pasteur-50 border-pasteur-200 text-pasteur-800'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                              <Icon className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{tool.name}</span>
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemoveTool(zone.id, tool.id);
                              }}
                              aria-label={`Retirer ${tool.name}`}
                              className="p-0.5 rounded hover:bg-surface-card transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Contrôle interactif Bec Bunsen */}
                  {zone.id === 'asepsie' && (placedTools.asepsie || []).includes('bunsen') && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBunsen();
                      }}
                      className={`mt-auto rounded-xl px-2.5 py-1.5 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all tap-bounce ${
                        bunsenLit
                          ? 'bg-labo-500 text-ink-inverted'
                          : 'bg-surface-muted border border-line-default text-ink-secondary'
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      {bunsenLit ? 'Flamme allumée' : 'Allumer le bec'}
                    </button>
                  )}

                  {/* Contrôle interactif Volume EPT */}
                  {zone.id === 'sm' && (placedTools.sm || []).includes('ept') && (
                    <div
                      className="mt-auto space-y-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <p className="text-[10px] font-semibold text-ink-muted">Volume EPT (mL)</p>
                      <div className="grid grid-cols-4 gap-1">
                        {EPT_VOLUMES.map((vol) => (
                          <button
                            key={vol}
                            type="button"
                            onClick={() => onChangeEptVolume(vol)}
                            className={`rounded-lg py-1 text-[10px] font-bold tabular-nums transition-colors tap-bounce ${
                              eptVolume === vol
                                ? 'bg-pasteur-600 text-ink-inverted'
                                : 'bg-surface-muted text-ink-secondary hover:bg-pasteur-100'
                            }`}
                          >
                            {vol}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Plateau inférieur des outils sortis */}
        <div className="p-4 bg-surface-card border-t border-line-subtle space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
              Plateau de paillasse ({availableTray.length} disponible{availableTray.length > 1 ? 's' : ''})
            </p>
            <button
              type="button"
              onClick={onGoToIncubation}
              disabled={!hasAnyMedium}
              className="btn-primary !min-h-[40px] text-xs"
            >
              <span>Passer à l’étuve</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {availableTray.length === 0 ? (
            <p className="text-xs text-ink-muted py-1">
              Tout ton matériel est déposé sur la paillasse. Ouvre l’armoire pour sortir d’autres outils si besoin.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {availableTray.map((tool) => {
                const Icon = ICON_BY_ID[tool.id] || FlaskConical;
                const isSelected = selectedToolId === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      setDraggedToolId(tool.id);
                      e.dataTransfer.setData('text/plain', tool.id);
                    }}
                    onDragEnd={() => setDraggedToolId(null)}
                    onClick={() =>
                      setSelectedToolId((prev) => (prev === tool.id ? null : tool.id))
                    }
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all tap-bounce ${
                      isSelected
                        ? 'bg-labo-500 border-labo-600 text-ink-inverted shadow-card'
                        : 'bg-pasteur-50 border-pasteur-200 text-pasteur-800 hover:bg-pasteur-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tool.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
