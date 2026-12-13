import { interpretResult, computeSampleOverallVerdict } from './isoCalculator.js';
import { formatScientificUfc } from './formatters.js';
import { VERDICT_META } from '../constants/microbiology.js';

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
    'Qualité globale échantillon',
    'Germe',
    'Norme',
    'Milieu de culture',
    'Température (°C)',
    'Mise en étuve',
    'Date de lecture',
    'Heure de lecture',
    'Résultat',
    'Colonies comptées',
    'Dilution',
    'Charge (UFC/g)',
    'Écriture scientifique',
    'Classe germe',
    'Condition atteinte',
    'Synthèse d’interprétation',
  ];

  const rows = [];
  samples.forEach((sample) => {
    const overall = computeSampleOverallVerdict(sample.analyses, germsByCode);
    if (sample.analyses.length === 0) {
      rows.push([
        sample.code,
        sample.name,
        sample.commune,
        sample.neighborhood,
        sample.purchaseDate,
        sample.analysisDate,
        VERDICT_META[overall]?.shortLabel || overall,
        '—',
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
        VERDICT_META.pending.shortLabel,
        '—',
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
        VERDICT_META[overall]?.shortLabel || overall,
        germ ? `${germ.label} (${germ.code})` : analysis.germCode,
        germ?.normReference || '—',
        analysis.medium,
        analysis.temperature,
        `${analysis.incubationDate || ''} ${analysis.incubationTime || ''}`.trim(),
        analysis.result?.readingDate || '—',
        analysis.result?.readingTime || '—',
        resultText,
        analysis.result?.totalColonies ?? '—',
        analysis.result?.dilutionLabel || '—',
        germ?.type === 'pathogen' ? '—' : analysis.result?.ufc ?? '—',
        germ?.type === 'pathogen'
          ? '—'
          : analysis.result
            ? formatScientificUfc(analysis.result.ufc)
            : '—',
        VERDICT_META[interp.verdict]?.shortLabel || interp.verdict,
        interp.conditionMet || '—',
        interp.summary,
      ]);
    });
  });

  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(';'))
      .join('\r\n');

  triggerDownload(csvContent, 'biotrack_kevy_chips_abidjan.csv', 'text/csv;charset=utf-8;');
}

export function exportBackupToJson(samples, germs) {
  const payload = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'BioTrack-By Kevy',
      reference: 'Dr Kouamé N. Désiré — QMTS / QMS / QMA / QMNS / AC',
      germs,
      samples,
    },
    null,
    2
  );
  triggerDownload(payload, 'biotrack_kevy_sauvegarde.json', 'application/json;charset=utf-8;');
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
