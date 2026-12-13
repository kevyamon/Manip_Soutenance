import React from 'react';
import {
  FlaskConical,
  Download,
  SlidersHorizontal,
  Plus,
  ArrowLeft,
  Cloud,
  CloudOff,
  RefreshCw,
  BookOpen,
  Gamepad2,
} from 'lucide-react';

export function Header({
  activeSample,
  activeView = 'samples',
  onToggleExpected,
  onToggleManipulation,
  syncStatus = 'offline',
  onSync,
  onBack,
  onOpenNewSample,
  onOpenSettings,
  onExportCsv,
  hasSamples,
}) {
  const isExpectedView = activeView === 'expected';
  const isManipView = activeView === 'manipulation';
  const showBack = Boolean(activeSample) || isExpectedView || isManipView;

  const SyncIcon =
    syncStatus === 'synced' ? Cloud : syncStatus === 'syncing' ? RefreshCw : CloudOff;
  const syncTitle =
    syncStatus === 'synced'
      ? 'Synchronisé avec MongoDB Atlas (cliquer pour actualiser)'
      : syncStatus === 'syncing'
        ? 'Synchronisation en cours...'
        : 'Mode local hors-ligne (cliquer pour tenter la synchronisation)';

  const headerTitle = isManipView
    ? 'Manipulation · Laboratoire virtuel'
    : isExpectedView
      ? 'Résultats attendus'
      : activeSample
        ? `${activeSample.code} · ${activeSample.name}`
        : 'BioTrack-By Kevy';

  const headerSubtitle = isManipView
    ? 'Simulation d’entraînement — BioTrack-By Kevy'
    : isExpectedView
      ? 'Guide visuel & révision — BioTrack-By Kevy'
      : activeSample
        ? `${activeSample.commune}${activeSample.neighborhood ? `, ${activeSample.neighborhood}` : ''}`
        : 'Suivi microbiologique · Chips de banane plantain';

  return (
    <header className="sticky top-0 z-30 border-b border-line-subtle bg-surface-card/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {showBack ? (
            <button
              type="button"
              onClick={onBack}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-default bg-surface-card text-pasteur-700 hover:bg-pasteur-50 transition-colors tap-bounce"
              aria-label="Retour à la liste des échantillons"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pasteur-600 text-ink-inverted">
              <FlaskConical className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-ink-primary truncate">
              {headerTitle}
            </h1>
            <p className="text-[11px] sm:text-xs text-ink-muted truncate">
              {headerSubtitle}
            </p>
          </div>
        </div>

        <nav aria-label="Actions principales" className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleManipulation}
            title="Simulation de laboratoire (Manipulation)"
            aria-label="Ouvrir le laboratoire virtuel de manipulation"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 h-10 text-xs font-semibold transition-colors tap-bounce ${
              isManipView
                ? 'border-pasteur-700 bg-pasteur-600 text-ink-inverted'
                : 'border-pasteur-200 bg-pasteur-50 text-pasteur-700 hover:bg-pasteur-100'
            }`}
          >
            <Gamepad2 className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">Manipulation</span>
          </button>

          <button
            type="button"
            onClick={onToggleExpected}
            title="Guide visuel des résultats attendus"
            aria-label="Ouvrir le guide des résultats attendus"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 h-10 text-xs font-semibold transition-colors tap-bounce ${
              isExpectedView
                ? 'border-labo-600 bg-labo-500 text-ink-inverted'
                : 'border-labo-200 bg-labo-50 text-labo-700 hover:bg-labo-100'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">Résultats attendus</span>
          </button>

          <button
            type="button"
            onClick={onSync}
            title={syncTitle}
            aria-label={syncTitle}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl border px-2.5 h-10 text-xs font-semibold transition-colors tap-bounce ${
              syncStatus === 'synced'
                ? 'border-labo-200 bg-labo-50 text-labo-700 hover:bg-labo-100'
                : 'border-line-default bg-surface-card text-ink-muted hover:bg-surface-muted'
            }`}
          >
            <SyncIcon className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">
              {syncStatus === 'synced' ? 'Cloud' : syncStatus === 'syncing' ? 'Synchro' : 'Local'}
            </span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={!hasSamples}
            title="Exporter en CSV"
            aria-label="Exporter les données en CSV"
            className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border border-line-default bg-surface-card text-ink-secondary hover:bg-surface-muted hover:text-pasteur-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors tap-bounce"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Paramètres et seuils microbiologiques"
            aria-label="Ouvrir les paramètres et seuils microbiologiques"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line-default bg-surface-card text-ink-secondary hover:bg-surface-muted hover:text-pasteur-700 transition-colors tap-bounce"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          {!showBack && (
            <button
              type="button"
              onClick={onOpenNewSample}
              className="btn-primary !min-h-[40px] !px-3.5"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Nouvel échantillon</span>
              <span className="sm:hidden">Ajouter</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
