export function setSecurityHeaders(res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
}

export function sanitizeString(value, maxLength = 300) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function parseJsonBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(req.body);
  } catch {
    return null;
  }
}

export function sanitizeSamplePayload(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = sanitizeString(raw.id, 80);
  const code = sanitizeString(raw.code, 40);
  const name = sanitizeString(raw.name, 160);
  const commune = sanitizeString(raw.commune, 80);

  if (!id || !code || !name || !commune) return null;

  const analyses = Array.isArray(raw.analyses)
    ? raw.analyses.slice(0, 10).map((item) => ({
        id: sanitizeString(item?.id, 80) || `anl-${Date.now()}`,
        germCode: sanitizeString(item?.germCode, 20),
        medium: sanitizeString(item?.medium, 220),
        temperature: Number.isFinite(Number(item?.temperature)) ? Number(item.temperature) : 37,
        incubationDate: sanitizeString(item?.incubationDate, 20),
        incubationTime: sanitizeString(item?.incubationTime, 10),
        operatorNotes: sanitizeString(item?.operatorNotes, 500),
        result: item?.result && typeof item.result === 'object' ? sanitizeResult(item.result) : null,
      })).filter((a) => Boolean(a.germCode))
    : [];

  return {
    id,
    code,
    name,
    commune,
    neighborhood: sanitizeString(raw.neighborhood, 120),
    purchaseDate: sanitizeString(raw.purchaseDate, 20),
    analysisDate: sanitizeString(raw.analysisDate, 20),
    notes: sanitizeString(raw.notes, 800),
    createdAt: sanitizeString(raw.createdAt, 40) || new Date().toISOString(),
    analyses,
  };
}

function sanitizeResult(raw) {
  const safeNumber = (v, fallback = null) => {
    if (v === null || v === undefined || v === '') return fallback;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : fallback;
  };
  return {
    readingDate: sanitizeString(raw.readingDate, 20),
    readingTime: sanitizeString(raw.readingTime, 10),
    isPositive: Boolean(raw.isPositive),
    mode: sanitizeString(raw.mode, 20) || 'colonies',
    coloniesD1: raw.coloniesD1 ?? '',
    coloniesD1b: raw.coloniesD1b ?? '',
    coloniesD2: raw.coloniesD2 ?? '',
    coloniesD2b: raw.coloniesD2b ?? '',
    volume: safeNumber(raw.volume, 1) || 1,
    dilution: safeNumber(raw.dilution, 0.1) || 0.1,
    directUfc: raw.directUfc ?? '',
    ufc: safeNumber(raw.ufc, null),
    totalColonies: safeNumber(raw.totalColonies, null),
    dilutionLabel: sanitizeString(raw.dilutionLabel, 20) || '—',
    formulaUsed: sanitizeString(raw.formulaUsed, 220),
    readingNotes: sanitizeString(raw.readingNotes, 600),
    savedAt: sanitizeString(raw.savedAt, 40) || new Date().toISOString(),
  };
}

export function sanitizeGerms(rawGerms) {
  if (!Array.isArray(rawGerms) || rawGerms.length === 0) return null;
  return rawGerms.slice(0, 12).map((g) => ({
    code: sanitizeString(g?.code, 20),
    label: sanitizeString(g?.label, 120),
    shortLabel: sanitizeString(g?.shortLabel, 40),
    type: g?.type === 'pathogen' ? 'pathogen' : 'quantitative',
    defaultMedium: sanitizeString(g?.defaultMedium, 220),
    defaultTemp: Number.isFinite(Number(g?.defaultTemp)) ? Number(g.defaultTemp) : 37,
    defaultIncubationHours: Number.isFinite(Number(g?.defaultIncubationHours))
      ? Number(g.defaultIncubationHours)
      : 24,
    normReference: sanitizeString(g?.normReference, 80),
    unit: sanitizeString(g?.unit, 30) || 'UFC/g',
    thresholdM: Math.max(0, Number(g?.thresholdM) || 0),
    colonyRangeMin: g?.colonyRangeMin === null ? null : Math.max(0, Number(g?.colonyRangeMin) || 15),
    colonyRangeMax: g?.colonyRangeMax === null ? null : Math.max(0, Number(g?.colonyRangeMax) || 150),
    objective: sanitizeString(g?.objective, 400),
  })).filter((g) => Boolean(g.code && g.label));
}
