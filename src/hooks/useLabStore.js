import { useState, useEffect, useCallback, useMemo } from 'react';
import { DEFAULT_GERMS } from '../constants/microbiology.js';
import {
  fetchRemoteSamples,
  upsertRemoteSample,
  syncAllRemoteSamples,
  deleteRemoteSample,
  fetchRemoteSettings,
  saveRemoteSettings,
} from '../api/labApi.js';

const STORAGE_KEY_SAMPLES = 'unerco_chips_samples_v1';
const STORAGE_KEY_GERMS = 'unerco_chips_germs_v1';
const LEGACY_KEY_SAMPLES = 'ureco_chips_samples_v1';
const LEGACY_KEY_GERMS = 'ureco_chips_germs_v1';

function loadJson(key, fallback, legacyKey = null) {
  try {
    let raw = window.localStorage.getItem(key);
    if (!raw && legacyKey) {
      raw = window.localStorage.getItem(legacyKey);
      if (raw) window.localStorage.setItem(key, raw);
    }
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatSampleCode(samples) {
  const existingNumbers = samples
    .map((s) => {
      const match = String(s.code || '').match(/(\d+)$/);
      return match ? Number(match[1]) : 0;
    })
    .filter((n) => Number.isFinite(n));
  const nextNumber = (existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0) + 1;
  return `ECH-${String(nextNumber).padStart(2, '0')}`;
}

export function useLabStore() {
  const [samples, setSamples] = useState(() =>
    loadJson(STORAGE_KEY_SAMPLES, [], LEGACY_KEY_SAMPLES)
  );
  const [germs, setGerms] = useState(() => {
    const saved = loadJson(STORAGE_KEY_GERMS, null, LEGACY_KEY_GERMS);
    return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_GERMS;
  });
  // 'syncing' | 'synced' | 'offline'
  const [syncStatus, setSyncStatus] = useState('offline');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_SAMPLES, JSON.stringify(samples));
    } catch {
      // Stockage local indisponible ou plein.
    }
  }, [samples]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_GERMS, JSON.stringify(germs));
    } catch {
      // Stockage local indisponible ou plein.
    }
  }, [germs]);

  const pullFromCloud = useCallback(async () => {
    setSyncStatus('syncing');
    try {
      const [samplesRes, settingsRes] = await Promise.all([
        fetchRemoteSamples(),
        fetchRemoteSettings(),
      ]);

      const remoteSamples = Array.isArray(samplesRes.samples) ? samplesRes.samples : [];
      if (remoteSamples.length > 0) {
        setSamples(remoteSamples);
      } else {
        const localSamples = loadJson(STORAGE_KEY_SAMPLES, [], LEGACY_KEY_SAMPLES);
        if (localSamples.length > 0) {
          await syncAllRemoteSamples(localSamples);
        }
      }

      if (Array.isArray(settingsRes.germs) && settingsRes.germs.length > 0) {
        setGerms(settingsRes.germs);
      }
      setSyncStatus('synced');
      return true;
    } catch {
      setSyncStatus('offline');
      return false;
    }
  }, []);

  useEffect(() => {
    pullFromCloud();
  }, [pullFromCloud]);

  const pushSample = useCallback((sample) => {
    if (!sample) return;
    setSyncStatus('syncing');
    upsertRemoteSample(sample)
      .then(() => setSyncStatus('synced'))
      .catch(() => setSyncStatus('offline'));
  }, []);

  const germsByCode = useMemo(
    () => Object.fromEntries(germs.map((g) => [g.code, g])),
    [germs]
  );

  const addSample = useCallback(
    (payload) => {
      let created = null;
      setSamples((prev) => {
        created = {
          id: generateId('smp'),
          code: payload.code?.trim() || formatSampleCode(prev),
          name: payload.name.trim(),
          commune: payload.commune.trim(),
          neighborhood: payload.neighborhood.trim(),
          purchaseDate: payload.purchaseDate,
          analysisDate: payload.analysisDate,
          notes: payload.notes?.trim() || '',
          createdAt: new Date().toISOString(),
          analyses: [],
        };
        pushSample(created);
        return [created, ...prev];
      });
      return created;
    },
    [pushSample]
  );

  const updateSample = useCallback(
    (sampleId, payload) => {
      setSamples((prev) =>
        prev.map((sample) => {
          if (sample.id !== sampleId) return sample;
          const updated = {
            ...sample,
            code: payload.code?.trim() || sample.code,
            name: payload.name.trim(),
            commune: payload.commune.trim(),
            neighborhood: payload.neighborhood.trim(),
            purchaseDate: payload.purchaseDate,
            analysisDate: payload.analysisDate,
            notes: payload.notes?.trim() || '',
          };
          pushSample(updated);
          return updated;
        })
      );
    },
    [pushSample]
  );

  const deleteSample = useCallback((sampleId) => {
    setSamples((prev) => prev.filter((sample) => sample.id !== sampleId));
    setSyncStatus('syncing');
    deleteRemoteSample(sampleId)
      .then(() => setSyncStatus('synced'))
      .catch(() => setSyncStatus('offline'));
  }, []);

  const upsertAnalysis = useCallback(
    (sampleId, analysisPayload) => {
      setSamples((prev) =>
        prev.map((sample) => {
          if (sample.id !== sampleId) return sample;
          const exists = sample.analyses.find((a) => a.germCode === analysisPayload.germCode);
          const nextAnalyses = exists
            ? sample.analyses.map((a) =>
                a.germCode === analysisPayload.germCode ? { ...a, ...analysisPayload } : a
              )
            : [
                ...sample.analyses,
                { id: generateId('anl'), result: null, ...analysisPayload },
              ];
          const updated = { ...sample, analyses: nextAnalyses };
          pushSample(updated);
          return updated;
        })
      );
    },
    [pushSample]
  );

  const saveAnalysisResult = useCallback(
    (sampleId, germCode, resultPayload) => {
      setSamples((prev) =>
        prev.map((sample) => {
          if (sample.id !== sampleId) return sample;
          const nextAnalyses = sample.analyses.map((analysis) =>
            analysis.germCode === germCode
              ? {
                  ...analysis,
                  result: { ...resultPayload, savedAt: new Date().toISOString() },
                }
              : analysis
          );
          const updated = { ...sample, analyses: nextAnalyses };
          pushSample(updated);
          return updated;
        })
      );
    },
    [pushSample]
  );

  const deleteAnalysis = useCallback(
    (sampleId, germCode) => {
      setSamples((prev) =>
        prev.map((sample) => {
          if (sample.id !== sampleId) return sample;
          const updated = {
            ...sample,
            analyses: sample.analyses.filter((a) => a.germCode !== germCode),
          };
          pushSample(updated);
          return updated;
        })
      );
    },
    [pushSample]
  );

  const updateGerms = useCallback((nextGerms) => {
    setGerms(nextGerms);
    saveRemoteSettings(nextGerms)
      .then(() => setSyncStatus('synced'))
      .catch(() => setSyncStatus('offline'));
  }, []);

  const resetGerms = useCallback(() => {
    setGerms(DEFAULT_GERMS);
    saveRemoteSettings(DEFAULT_GERMS)
      .then(() => setSyncStatus('synced'))
      .catch(() => setSyncStatus('offline'));
  }, []);

  const importBackup = useCallback((data) => {
    if (!data || !Array.isArray(data.samples)) return false;
    setSamples(data.samples);
    syncAllRemoteSamples(data.samples)
      .then(() => setSyncStatus('synced'))
      .catch(() => setSyncStatus('offline'));
    if (Array.isArray(data.germs) && data.germs.length > 0) {
      setGerms(data.germs);
      saveRemoteSettings(data.germs).catch(() => {});
    }
    return true;
  }, []);

  return {
    samples,
    germs,
    germsByCode,
    syncStatus,
    pullFromCloud,
    addSample,
    updateSample,
    deleteSample,
    upsertAnalysis,
    saveAnalysisResult,
    deleteAnalysis,
    updateGerms,
    resetGerms,
    importBackup,
  };
}
