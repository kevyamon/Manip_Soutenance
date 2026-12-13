import { MULTIPLIERS_SOLID, VERDICT_META } from '../constants/microbiology.js';
import { formatScientificUfc, toSuperscript } from './formatters.js';

const roundTwoSigFigs = (value) => {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value < 10) return Math.round(value * 10) / 10;
  const exp = Math.floor(Math.log10(value));
  const factor = 10 ** (exp - 1);
  return Math.round(value / factor) * factor;
};

/**
 * Retourne les 4 seuils dérivés pour un germe quantitatif en milieu solide :
 * m (critère), Sat = 3m, M = 10m, S = 1 000m.
 */
export function getSolidThresholds(germ) {
  const m = Math.max(0, Number(germ?.thresholdM) || 0);
  return {
    m,
    sat: m * MULTIPLIERS_SOLID.SAT,
    max: m * MULTIPLIERS_SOLID.MAX,
    cor: m * MULTIPLIERS_SOLID.COR,
  };
}

/**
 * Calcule N (UFC/g) selon la norme ISO 7218 :
 *   N = sum(C) / ((n1 + 0,1 × n2) × V × d)
 * Rend le résultat arrondi à 2 chiffres significatifs.
 */
export function calculateIsoUfc({
  mode = 'colonies',
  coloniesD1 = 0,
  coloniesD1b = '',
  coloniesD2 = '',
  coloniesD2b = '',
  volume = 1,
  dilution = 0.1,
  directUfc = 0,
}) {
  if (mode === 'direct') {
    const parsed = Number(directUfc);
    const safe = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    const rounded = roundTwoSigFigs(safe);
    return {
      ufc: rounded,
      scientificUfc: formatScientificUfc(rounded),
      formulaUsed: 'Saisie directe du dénombrement en UFC/g',
      totalColonies: null,
      dilutionLabel: '—',
      isBelowDetection: safe === 0,
    };
  }

  const v = Number(volume) > 0 ? Number(volume) : 1;
  const d = Number(dilution) > 0 ? Number(dilution) : 0.1;

  const d1List = [coloniesD1, coloniesD1b]
    .filter((val) => val !== '' && val !== null && val !== undefined)
    .map((val) => Number(val))
    .filter((val) => Number.isFinite(val) && val >= 0);

  const d2List = [coloniesD2, coloniesD2b]
    .filter((val) => val !== '' && val !== null && val !== undefined)
    .map((val) => Number(val))
    .filter((val) => Number.isFinite(val) && val >= 0);

  const n1 = d1List.length || 1;
  const n2 = d2List.length;
  const totalColonies =
    d1List.reduce((acc, item) => acc + item, 0) +
    d2List.reduce((acc, item) => acc + item, 0);

  const denominator = (n1 + 0.1 * n2) * v * d;
  const rawUfc = denominator > 0 ? totalColonies / denominator : 0;
  const ufc = roundTwoSigFigs(rawUfc);

  const exponent = Math.round(Math.log10(d));
  const dilutionLabel = exponent === 0 ? '10⁰' : `10${toSuperscript(exponent)}`;
  const formulaUsed =
    n2 > 0
      ? `N = ${totalColonies} / ((${n1} + 0,1 × ${n2}) × ${v} × ${dilutionLabel})`
      : `N = ${totalColonies} / (${n1} × ${v} × ${dilutionLabel})`;

  return {
    ufc,
    scientificUfc: formatScientificUfc(ufc),
    formulaUsed,
    totalColonies,
    dilutionLabel,
    isBelowDetection: totalColonies === 0,
  };
}

/**
 * Interprète un résultat microbiologique selon la méthodologie Dr KOUAME N. Désiré :
 *  - Plan à 2 classes (Salmonella) : Absence -> QMTS | Présence -> AC (aliment corrompu).
 *  - Plan à 3 classes en milieu solide (CT, CTH, ASR) :
 *      N ≤ m          -> QMTS
 *      m < N ≤ 3m     -> QMS
 *      3m < N ≤ 10m   -> QMA (M = 10m)
 *      10m < N < S    -> QMNS
 *      N ≥ S (1 000m) -> AC (aliment corrompu)
 */
export function interpretResult(germ, result) {
  if (!germ || !result) {
    return {
      verdict: 'pending',
      title: VERDICT_META.pending.label,
      summary: 'Saisissez la lecture après sortie d’étuve pour générer l’interprétation.',
      recommendation: 'Conservez l’échantillon et vérifiez le temps d’incubation réglementaire.',
      conditionMet: VERDICT_META.pending.condition,
      thresholds: germ?.type === 'quantitative' ? getSolidThresholds(germ) : null,
    };
  }

  if (germ.type === 'pathogen') {
    if (result.isPositive) {
      return {
        verdict: 'AC',
        title: VERDICT_META.AC.label,
        summary: `Présence confirmée de ${germ.label} dans 25 g (${germ.normReference}). Critère impératif violé : selon le plan à 2 classes, un seul germe pathogène rend le produit impropre à la consommation.`,
        recommendation:
          'Rejet immédiat du lot (aliment corrompu, risque de TIAC). Documenter la commune, le point de vente et les conditions de conditionnement.',
        conditionMet: 'Présence de Salmonella dans 25 g (plan à 2 classes)',
        thresholds: null,
      };
    }

    return {
      verdict: 'QMTS',
      title: VERDICT_META.QMTS.label,
      summary: `Absence de ${germ.label} dans 25 g. L’échantillon satisfait au critère de sécurité alimentaire impératif (${germ.normReference}).`,
      recommendation:
        'Maintenir les bonnes pratiques d’hygiène (BPH) et la protection contre les contaminations croisées après cuisson.',
      conditionMet: 'Absence de Salmonella dans 25 g',
      thresholds: null,
    };
  }

  const thresholds = getSolidThresholds(germ);
  const { m, sat, max, cor } = thresholds;
  const ufc = result.isPositive ? Number(result.ufc) || 0 : 0;
  const valueText = result.isPositive
    ? `${formatScientificUfc(ufc)} (${ufc.toLocaleString('fr-FR')} UFC/g)`
    : 'absence / inférieur au seuil de détection';

  if (!result.isPositive || ufc <= m) {
    return {
      verdict: 'QMTS',
      title: VERDICT_META.QMTS.label,
      summary: `La charge en ${germ.label} (${valueText}) est inférieure ou égale au critère m (${m.toLocaleString('fr-FR')} UFC/g) selon ${germ.normReference}.`,
      recommendation: 'Hygiène maîtrisée pour ce paramètre. Aucune action corrective requise.',
      conditionMet: `N ≤ m (≤ ${m.toLocaleString('fr-FR')} UFC/g)`,
      thresholds,
    };
  }

  if (ufc <= sat) {
    return {
      verdict: 'QMS',
      title: VERDICT_META.QMS.label,
      summary: `La charge en ${germ.label} (${valueText}) se situe entre m (${m.toLocaleString('fr-FR')}) et 3m (${sat.toLocaleString('fr-FR')} UFC/g) en milieu solide.`,
      recommendation: 'Qualité satisfaisante. Surveiller la constance des pratiques d’ensachage et de conservation.',
      conditionMet: `m < N ≤ 3m (${sat.toLocaleString('fr-FR')} UFC/g)`,
      thresholds,
    };
  }

  if (ufc <= max) {
    return {
      verdict: 'QMA',
      title: VERDICT_META.QMA.label,
      summary: `La charge en ${germ.label} (${valueText}) se situe entre 3m (${sat.toLocaleString('fr-FR')}) et M = 10m (${max.toLocaleString('fr-FR')} UFC/g). Zone de tolérance du plan à 3 classes.`,
      recommendation:
        'Qualité acceptable mais vigilance requise : contrôler l’étanchéité des sachets et l’hygiène des manipulateurs.',
      conditionMet: `3m < N ≤ M (${max.toLocaleString('fr-FR')} UFC/g)`,
      thresholds,
    };
  }

  if (ufc < cor) {
    return {
      verdict: 'QMNS',
      title: VERDICT_META.QMNS.label,
      summary: `La charge en ${germ.label} (${valueText}) dépasse le seuil maximal d’acceptabilité M = 10m (${max.toLocaleString('fr-FR')} UFC/g) tout en restant inférieure à S (${cor.toLocaleString('fr-FR')} UFC/g).`,
      recommendation:
        'Défaillance d’hygiène du procédé à analyser dans le rapport : identifier la source probable de contamination post-friture.',
      conditionMet: `M < N < S (${max.toLocaleString('fr-FR')} à ${cor.toLocaleString('fr-FR')} UFC/g)`,
      thresholds,
    };
  }

  return {
    verdict: 'AC',
    title: VERDICT_META.AC.label,
    summary: `La charge en ${germ.label} (${valueText}) atteint ou dépasse la limite de corruption S = 1 000m (${cor.toLocaleString('fr-FR')} UFC/g).`,
    recommendation:
      'Produit classé aliment corrompu (impropre à la consommation). Mettre en évidence ce dépassement critique dans la synthèse UNERCO.',
    conditionMet: `N ≥ S (≥ ${cor.toLocaleString('fr-FR')} UFC/g)`,
    thresholds,
  };
}

/**
 * Conclusion globale pour un échantillon ("Le pire des résultats prédomine"),
 * suivant les règles de Dr KOUAME N. Désiré (pages 221-222) :
 *  - ≥ 1 AC -> AC
 *  - > 2 QMNS -> AC
 *  - ≥ 1 QMNS -> QMNS
 *  - ≥ 2 QMA -> QMNS
 *  - 1 QMA -> QMA
 *  - ≥ 1 QMS -> QMS
 *  - Tous QMTS -> QMTS
 */
export function computeSampleOverallVerdict(analyses, germsByCode) {
  const withResults = analyses.filter((item) => item.result !== null && item.result !== undefined);
  if (withResults.length === 0) return 'pending';

  const verdicts = withResults.map((item) =>
    interpretResult(germsByCode[item.germCode], item.result).verdict
  );

  const count = (code) => verdicts.filter((v) => v === code).length;

  if (count('AC') >= 1) return 'AC';
  if (count('QMNS') > 2) return 'AC';
  if (count('QMNS') >= 1) return 'QMNS';
  if (count('QMA') >= 2) return 'QMNS';
  if (count('QMA') === 1) return 'QMA';
  if (count('QMS') >= 1) return 'QMS';
  return 'QMTS';
}
