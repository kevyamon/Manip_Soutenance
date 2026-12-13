import React from 'react';
import { Plus, Search, FlaskConical } from 'lucide-react';
import { StatsStrip } from './StatsStrip.jsx';
import { NormsReferencePanel } from './NormsReferencePanel.jsx';
import { SampleCard } from './SampleCard.jsx';

const FILTER_TABS = [
  { id: 'all', label: 'Tous' },
  { id: 'QMTS', label: 'QMTS' },
  { id: 'QMS', label: 'QMS' },
  { id: 'QMA', label: 'QMA' },
  { id: 'QMNS', label: 'QMNS' },
  { id: 'AC', label: 'AC' },
  { id: 'pending', label: 'En attente' },
];

export function SampleListView({
  allSamples,
  filteredSamples,
  germs,
  germsByCode,
  searchQuery,
  onSearchChange,
  verdictFilter,
  onFilterChange,
  onSelectSample,
  onEditSample,
  onCreateSample,
}) {
  return (
    <>
      <StatsStrip samples={allSamples} germsByCode={germsByCode} />
      <NormsReferencePanel germs={germs} />

      <section className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Rechercher par code, nom, commune ou quartier..."
            aria-label="Rechercher un échantillon"
            className="input-field pl-10"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange(tab.id)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors min-h-[38px] tap-bounce ${
                verdictFilter === tab.id
                  ? 'bg-pasteur-600 text-ink-inverted'
                  : 'bg-surface-card border border-line-subtle text-ink-secondary hover:bg-surface-muted'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {filteredSamples.length === 0 ? (
        <div className="lab-card p-10 text-center flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pasteur-50 text-pasteur-700">
            <FlaskConical className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-ink-primary">
            {allSamples.length === 0
              ? 'Aucun échantillon enregistré'
              : 'Aucun échantillon ne correspond à votre filtre'}
          </h2>
          <p className="text-sm text-ink-secondary max-w-md leading-relaxed">
            {allSamples.length === 0
              ? 'Créez votre première carte échantillon pour démarrer le suivi microbiologique de vos 15 sachets de chips de banane plantain prélevés à Abidjan.'
              : 'Modifiez la recherche ou réinitialisez le filtre pour afficher vos autres prélèvements.'}
          </p>
          {allSamples.length === 0 && (
            <button type="button" onClick={onCreateSample} className="btn-primary mt-2">
              <Plus className="w-4 h-4" />
              <span>Créer la première carte</span>
            </button>
          )}
        </div>
      ) : (
        <section
          aria-label="Liste des échantillons"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filteredSamples.map((sample, index) => (
            <SampleCard
              key={sample.id}
              sample={sample}
              index={index}
              germs={germs}
              germsByCode={germsByCode}
              onSelect={onSelectSample}
              onEdit={onEditSample}
            />
          ))}
        </section>
      )}
    </>
  );
}
