import { interpretResult } from './isoCalculator.js';
import { VERDICT_LABELS } from '../constants/microbiology.js';

function escapeCsvCell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  if (/[;"\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function exportSamplesToCsv(samples, germs) {
  const germsByCode = Object.fromEntries(germs.map((g) => [g.code, g]));
  const headers = [
    'Code échantillon',
    'Nom',
    'Commune',
    'Quartier',
    'Date d’achat',
    'Date d’analyse',
    'Germe',
    'Milieu de culture',
    'Température (°C)',
    'Mise en étuve',
    'Date de lecture',
    'Heure de lecture',
    'Résultat',
    'Colonies comptées',
    'Dilution',
    'Charge (UFC/g)',
    'Formule appliquée',
    'Verdict',
    'Synthèse d’interprétation',
  ];

  const rows = [];
  samples.forEach((sample) => {
    if (sample.analyses.length === 0) {
      rows.push([
        sample.code,
        sample.name,
        sample.commune,
        sample.neighborhood,
        sample.purchaseDate,
        sample.analysisDate,
        '—',
        '—',
        '—',
        '—',
        '—',
        '—',
        'En attente',
        '—',
        '—',
        '—',
        '—',
        VERDICT_LABELS.pending,
        'Aucun germe saisi',
      ]);
      return;
    }

    sample.analyses.forEach((analysis) => {
      const germ = germsByCode[analysis.germCode];
      const interp = interpretResult(germ, analysis.result);
      const resultText = analysis.result
        ? germ?.type === 'pathogen'
          ? analysis.result.isPositive
            ? 'Présent dans 25 g'
            : 'Absent dans 25 g'
          : analysis.result.isPositive
            ? 'Positif'
            : 'Négatif'
        : 'En attente';

      rows.push([
        sample.code,
        sample.name,
        sample.commune,
        sample.neighborhood,
        sample.purchaseDate,
        sample.analysisDate,
        germ ? `${germ.label} (${germ.code})` : analysis.germCode,
        analysis.medium,
        analysis.temperature,
        `${analysis.incubationDate || ''} ${analysis.incubationTime || ''}`.trim(),
        analysis.result?.readingDate || '—',
        analysis.result?.readingTime || '—',
        resultText,
        analysis.result?.totalColonies ?? '—',
        analysis.result?.dilutionLabel || '—',
        germ?.type === 'pathogen' ? '—' : analysis.result?.ufc ?? '—',
        analysis.result?.formulaUsed || '—',
        VERDICT_LABELS[interp.verdict],
        interp.summary,
      ]);
    });
  });

  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(';'))
      .join('\r\n');

  triggerDownload(csvContent, 'ureco_chips_abidjan.csv', 'text/csv;charset=utf-8;');
}

export function exportBackupToJson(samples, germs) {
  const payload = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      unit: 'IPCI — URECO',
      germs,
      samples,
    },
    null,
    2
  );
  triggerDownload(payload, 'ureco_sauvegarde.json', 'application/json;charset=utf-8;');
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
