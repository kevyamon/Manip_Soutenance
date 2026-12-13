/**
 * Moteur de calcul microbiologique conforme à la norme ISO 7218
 * et moteur d'interprétation selon un plan à 3 classes (quantitatif)
 * ou 2 classes (pathogène : Salmonella dans 25 g).
 */

const roundUfc = (value) => {
  if (!Number.isFinite(value) || value < 0) return 0;
  if (value === 0) return 0;
  if (value < 10) return Math.round(value * 10) / 10;
  return Math.round(value);
};

/**
 * Calcule N (UFC/g) à partir des colonies comptées sur boîtes de Petri.
 * Formule ISO 7218 : N = sum(C) / (V × (n1 + 0,1 × n2) × d)
 */
export function calculateIsoUfc({
  mode = 'single',
  coloniesD1 = 0,
  coloniesD1b = '',
  coloniesD2 = '',
  coloniesD2b = '',
  volume = 1,
  dilution = 0.1,
  directUfc = 0,
}) {
  if (mode === 'direct') {
    const parsedDirect = Number(directUfc);
    const safeValue = Number.isFinite(parsedDirect) && parsedDirect >= 0 ? parsedDirect : 0;
    return {
      ufc: roundUfc(safeValue),
      formulaUsed: 'Saisie directe du dénombrement en UFC/g',
      totalColonies: null,
      dilutionLabel: '—',
      isBelowDetection: safeValue === 0,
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
  const sumC1 = d1List.reduce((acc, item) => acc + item, 0);
  const sumC2 = d2List.reduce((acc, item) => acc + item, 0);
  const totalColonies = sumC1 + sumC2;

  const denominator = v * (n1 + 0.1 * n2) * d;
  const rawUfc = denominator > 0 ? totalColonies / denominator : 0;
  const ufc = roundUfc(rawUfc);

  const exponent = Math.round(Math.log10(d));
  const dilutionLabel = exponent === 0 ? '10⁰' : `10${toSuperscript(exponent)}`;

  const formulaUsed =
    n2 > 0
      ? `ISO 7218 : ${totalColonies} / (${v} × (${n1} + 0,1 × ${n2}) × ${dilutionLabel})`
      : `ISO 7218 : ${totalColonies} / (${v} × ${n1} × ${dilutionLabel})`;

  return {
    ufc,
    formulaUsed,
    totalColonies,
    dilutionLabel,
    isBelowDetection: totalColonies === 0,
  };
}

function toSuperscript(num) {
  const map = {
    '-': '⁻',
    0: '⁰',
    1: '¹',
    2: '²',
    3: '³',
    4: '⁴',
    5: '⁵',
    6: '⁶',
    7: '⁷',
    8: '⁸',
    9: '⁹',
  };
  return String(num)
    .split('')
    .map((char) => map[char] || char)
    .join('');
}

/**
 * Interprète un résultat microbiologique pour un germe donné
 * et génère une synthèse prête pour le rapport de stage.
 */
export function interpretResult(germ, result) {
  if (!germ || !result) {
    return {
      verdict: 'pending',
      title: 'En attente de lecture',
      summary: 'Saisissez la lecture après sortie d’étuve pour générer l’interprétation.',
      recommendation: 'Conservez l’échantillon et vérifiez le temps d’incubation réglementaire.',
      ratioToM: null,
    };
  }

  if (germ.type === 'pathogen') {
    if (result.isPositive) {
      return {
        verdict: 'unsatisfactory',
        title: 'Qualité non satisfaisante',
        summary: `Présence confirmée de ${germ.label} dans 25 g. Ce résultat enfreint le critère de sécurité alimentaire (absence exigée selon ${germ.normReference}).`,
        recommendation:
          'Produit impropre à la consommation : signaler une non-conformité critique (risque de toxi-infection alimentaire) et revoir l’hygiène post-cuisson et le conditionnement.',
        ratioToM: null,
      };
    }

    return {
      verdict: 'satisfactory',
      title: 'Qualité satisfaisante',
      summary: `Absence de ${germ.label} dans 25 g. L’échantillon est conforme au critère de sécurité alimentaire (${germ.normReference}).`,
      recommendation:
        'Maintenir les bonnes pratiques d’hygiène (BPH) et de fabrication (BPF) lors de la manipulation et de l’ensachage.',
      ratioToM: null,
    };
  }

  const m = Number(germ.thresholdM) || 0;
  const max = Number(germ.thresholdMax) || m;
  const ufc = result.isPositive ? Number(result.ufc) || 0 : 0;

  if (!result.isPositive || ufc <= m) {
    const valueText = result.isPositive
      ? `${ufc.toLocaleString('fr-FR')} UFC/g`
      : 'absence / inférieur au seuil de détection';
    return {
      verdict: 'satisfactory',
      title: 'Qualité satisfaisante',
      summary: `La charge en ${germ.label} (${valueText}) est inférieure ou égale au seuil m (${m.toLocaleString('fr-FR')} UFC/g) selon le référentiel ${germ.normReference}.`,
      recommendation:
        'Niveau d’hygiène maîtrisé pour ce paramètre. Aucune dérive microbiologique détectée sur cette boîte.',
      ratioToM: m > 0 ? Math.round((ufc / m) * 100) / 100 : 0,
    };
  }

  if (ufc <= max) {
    return {
      verdict: 'acceptable',
      title: 'Qualité acceptable',
      summary: `La charge en ${germ.label} (${ufc.toLocaleString('fr-FR')} UFC/g) se situe entre m (${m.toLocaleString('fr-FR')} UFC/g) et M (${max.toLocaleString('fr-FR')} UFC/g). Résultat toléré sous réserve de suivi.`,
      recommendation:
        'Vérifier les conditions de stockage, d’étanchéité du sachet et la salubrité des surfaces au point de vente.',
      ratioToM: m > 0 ? Math.round((ufc / m) * 100) / 100 : null,
    };
  }

  return {
    verdict: 'unsatisfactory',
    title: 'Qualité non satisfaisante',
    summary: `La charge en ${germ.label} (${ufc.toLocaleString('fr-FR')} UFC/g) dépasse strictement le seuil critique M (${max.toLocaleString('fr-FR')} UFC/g) défini pour ${germ.label}.`,
    recommendation:
      'Dépassement significatif à documenter dans le rapport : identifier la source probable (hygiène du vendeur, humidité, rupture d’étanchéité) et comparer aux autres échantillons de la même commune.',
    ratioToM: max > 0 ? Math.round((ufc / max) * 100) / 100 : null,
  };
}

/**
 * Détermine le verdict global d'un échantillon à partir de l'ensemble de ses germes analysés.
 */
export function computeSampleOverallVerdict(analyses, germsByCode) {
  const withResults = analyses.filter((item) => item.result !== null && item.result !== undefined);
  if (withResults.length === 0) return 'pending';

  const verdicts = withResults.map((item) =>
    interpretResult(germsByCode[item.germCode], item.result).verdict
  );

  if (verdicts.includes('unsatisfactory')) return 'unsatisfactory';
  if (verdicts.includes('acceptable')) return 'acceptable';
  return 'satisfactory';
}
