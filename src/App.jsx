import React, { useState, useMemo, useEffect } from 'react';
import { useLabStore } from './hooks/useLabStore.js';
import { computeSampleOverallVerdict } from './utils/isoCalculator.js';
import { exportSamplesToCsv, exportBackupToJson } from './utils/exportData.js';
import { Header } from './components/Header.jsx';
import { SampleListView } from './components/SampleListView.jsx';
import { SampleDetailView } from './components/SampleDetailView.jsx';
import { ExpectedResultsView } from './components/ExpectedResultsView.jsx';
import { ManipulationView } from './components/ManipulationView.jsx';
import { SampleFormModal } from './components/SampleFormModal.jsx';
import { ProtocolFormModal } from './components/ProtocolFormModal.jsx';
import { ResultFormModal } from './components/ResultFormModal.jsx';
import { SettingsModal } from './components/SettingsModal.jsx';
import { ConfirmModal } from './components/ConfirmModal.jsx';
import { Toast } from './components/Toast.jsx';

function getViewFromHash() {
  if (window.location.hash === '#resultats-attendus') return 'expected';
  if (window.location.hash === '#manipulation') return 'manipulation';
  return 'samples';
}

export default function App() {
  const store = useLabStore();
  const [activeView, setActiveView] = useState(getViewFromHash);
  const [activeSampleId, setActiveSampleId] = useState(null);

  useEffect(() => {
    const syncFromHash = () => setActiveView(getViewFromHash());
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const navigateView = (nextView) => {
    setActiveView(nextView);
    if (nextView === 'expected') {
      window.history.replaceState(null, '', '#resultats-attendus');
    } else if (nextView === 'manipulation') {
      window.history.replaceState(null, '', '#manipulation');
    } else if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [verdictFilter, setVerdictFilter] = useState('all');

  const [sampleModalState, setSampleModalState] = useState({ open: false, sample: null });
  const [protocolModalState, setProtocolModalState] = useState({ open: false, analysis: null });
  const [resultModalState, setResultModalState] = useState({ open: false, analysis: null });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmState, setConfirmState] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const activeSample = useMemo(
    () => store.samples.find((s) => s.id === activeSampleId) || null,
    [store.samples, activeSampleId]
  );

  const filteredSamples = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return store.samples.filter((sample) => {
      const verdict = computeSampleOverallVerdict(sample.analyses, store.germsByCode);
      if (verdictFilter !== 'all' && verdict !== verdictFilter) return false;
      if (!normalized) return true;
      return [sample.code, sample.name, sample.commune, sample.neighborhood]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(normalized));
    });
  }, [store.samples, store.germsByCode, searchQuery, verdictFilter]);

  const nextCodeHint = useMemo(() => {
    const maxNum = store.samples.reduce((max, s) => {
      const match = String(s.code || '').match(/(\d+)$/);
      return match ? Math.max(max, Number(match[1])) : max;
    }, 0);
    return `ECH-${String(maxNum + 1).padStart(2, '0')}`;
  }, [store.samples]);

  const handleSaveSample = (payload) => {
    if (sampleModalState.sample) {
      store.updateSample(sampleModalState.sample.id, payload);
      showToast('Fiche échantillon mise à jour.');
    } else {
      const created = store.addSample(payload);
      showToast('Nouvelle carte échantillon créée.');
      if (created?.id) setActiveSampleId(created.id);
    }
  };

  const handleSaveProtocol = (payload) => {
    if (!activeSample) return;
    store.upsertAnalysis(activeSample.id, payload);
    showToast(
      protocolModalState.analysis
        ? 'Protocole d’analyse mis à jour.'
        : 'Germe ajouté : prêt pour la lecture après incubation.'
    );
  };

  const handleSaveResult = (payload) => {
    if (!activeSample || !resultModalState.analysis) return;
    store.saveAnalysisResult(activeSample.id, resultModalState.analysis.germCode, payload);
    showToast('Résultat enregistré : cartes de dénombrement et d’interprétation générées.');
  };

  const requestDeleteSample = () => {
    if (!activeSample) return;
    setConfirmState({
      title: `Supprimer ${activeSample.code} ?`,
      message: `La fiche « ${activeSample.name} » et l’ensemble de ses analyses associées seront supprimés définitivement de cet appareil.`,
      confirmLabel: 'Supprimer définitivement',
      onConfirm: () => {
        store.deleteSample(activeSample.id);
        setActiveSampleId(null);
        setConfirmState(null);
        showToast('Échantillon supprimé.', 'info');
      },
    });
  };

  const requestDeleteAnalysis = (germCode) => {
    if (!activeSample) return;
    const germ = store.germsByCode[germCode];
    setConfirmState({
      title: `Retirer ${germ?.label || germCode} ?`,
      message: 'Le protocole, le comptage et l’interprétation de ce germe seront supprimés pour cet échantillon.',
      confirmLabel: 'Retirer ce germe',
      onConfirm: () => {
        store.deleteAnalysis(activeSample.id, germCode);
        setConfirmState(null);
        showToast('Analyse retirée.', 'info');
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas">
      <Header
        activeSample={activeSample}
        activeView={activeView}
        onToggleExpected={() => {
          setActiveSampleId(null);
          navigateView(activeView === 'expected' ? 'samples' : 'expected');
        }}
        onToggleManipulation={() => {
          setActiveSampleId(null);
          navigateView(activeView === 'manipulation' ? 'samples' : 'manipulation');
        }}
        syncStatus={store.syncStatus}
        onSync={async () => {
          const ok = await store.pullFromCloud();
          showToast(
            ok
              ? 'Synchronisation MongoDB Atlas réussie.'
              : 'Mode local actif (serveur API ou MONGODB_URI non configuré).',
            ok ? 'success' : 'info'
          );
        }}
        onBack={() => {
          setActiveSampleId(null);
          navigateView('samples');
        }}
        onOpenNewSample={() => setSampleModalState({ open: true, sample: null })}
        onOpenSettings={() => setSettingsOpen(true)}
        onExportCsv={() => {
          exportSamplesToCsv(store.samples, store.germs);
          showToast('Export CSV généré.');
        }}
        hasSamples={store.samples.length > 0}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-5 sm:py-7 space-y-6">
        {activeView === 'manipulation' ? (
          <ManipulationView />
        ) : activeView === 'expected' ? (
          <ExpectedResultsView />
        ) : activeSample ? (
          <SampleDetailView
            sample={activeSample}
            germs={store.germs}
            germsByCode={store.germsByCode}
            onEditSample={() => setSampleModalState({ open: true, sample: activeSample })}
            onDeleteSample={requestDeleteSample}
            onAddProtocol={() => setProtocolModalState({ open: true, analysis: null })}
            onEditProtocol={(analysis) => setProtocolModalState({ open: true, analysis })}
            onEnterResult={(analysis) => setResultModalState({ open: true, analysis })}
            onDeleteAnalysis={requestDeleteAnalysis}
          />
        ) : (
          <SampleListView
            allSamples={store.samples}
            filteredSamples={filteredSamples}
            germs={store.germs}
            germsByCode={store.germsByCode}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            verdictFilter={verdictFilter}
            onFilterChange={setVerdictFilter}
            onSelectSample={(id) => setActiveSampleId(id)}
            onEditSample={(sample) => setSampleModalState({ open: true, sample })}
            onCreateSample={() => setSampleModalState({ open: true, sample: null })}
          />
        )}
      </main>

      <footer className="border-t border-line-subtle bg-surface-card py-4 mt-8">
        <p className="mx-auto max-w-6xl px-4 sm:px-6 text-center text-[11px] text-ink-muted">
          © {new Date().getFullYear()} BioTrack-By Kevy · Tous droits réservés — Suivi microbiologique personnel
        </p>
      </footer>

      <SampleFormModal
        open={sampleModalState.open}
        initialSample={sampleModalState.sample}
        nextCodeHint={nextCodeHint}
        onSave={handleSaveSample}
        onClose={() => setSampleModalState({ open: false, sample: null })}
      />

      <ProtocolFormModal
        open={protocolModalState.open}
        germs={store.germs}
        existingGermCodes={activeSample ? activeSample.analyses.map((a) => a.germCode) : []}
        initialAnalysis={protocolModalState.analysis}
        onSave={handleSaveProtocol}
        onClose={() => setProtocolModalState({ open: false, analysis: null })}
      />

      <ResultFormModal
        open={resultModalState.open}
        germ={resultModalState.analysis ? store.germsByCode[resultModalState.analysis.germCode] : null}
        analysis={resultModalState.analysis}
        onSave={handleSaveResult}
        onClose={() => setResultModalState({ open: false, analysis: null })}
      />

      <SettingsModal
        open={settingsOpen}
        germs={store.germs}
        onSaveGerms={(nextGerms) => {
          store.updateGerms(nextGerms);
          showToast('Seuils microbiologiques mis à jour.');
        }}
        onResetGerms={() => {
          store.resetGerms();
          showToast('Seuils par défaut rétablis.', 'info');
        }}
        onExportJson={() => {
          exportBackupToJson(store.samples, store.germs);
          showToast('Sauvegarde JSON téléchargée.');
        }}
        onImportJson={(data) => {
          const ok = store.importBackup(data);
          showToast(
            ok ? 'Sauvegarde restaurée avec succès.' : 'Fichier de sauvegarde invalide.',
            ok ? 'success' : 'info'
          );
        }}
        onClose={() => setSettingsOpen(false)}
      />

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel}
        onConfirm={() => confirmState?.onConfirm?.()}
        onCancel={() => setConfirmState(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
