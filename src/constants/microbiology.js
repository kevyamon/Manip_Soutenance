export const MAX_TARGET_SAMPLES = 15;

export const COMMUNES_ABIDJAN = [
  'Abobo',
  'Adjamé',
  'Attécoubé',
  'Cocody',
  'Koumassi',
  'Marcory',
  'Plateau',
  'Port-Bouët',
  'Treichville',
  'Yopougon',
  'Bingerville',
  'Songon',
  'Anyama',
];

/**
 * Paramètres microbiologiques suivis dans BioTrack-By Kevy pour les chips de banane plantain.
 * Références issues de : Dr KOUAME N. Désiré, Méthodologie d'analyse microbiologique
 * (ISO 4832, ISO 15213, ISO 6579, plan à 3 classes en milieu solide :
 *  Sat = 3m, M = 10m, S = 1 000m ; plan à 2 classes pour Salmonella dans 25 g).
 * Tous les critères m sont modifiables depuis l'écran Paramètres.
 */
export const DEFAULT_GERMS = [
  {
    code: 'CT',
    label: 'Coliformes totaux',
    shortLabel: 'CT',
    type: 'quantitative',
    defaultMedium: 'VRBL (Gélose lactosée biliée au cristal violet et au rouge neutre)',
    defaultTemp: 30,
    defaultIncubationHours: 24,
    normReference: 'ISO 4832',
    unit: 'UFC/g',
    thresholdM: 1000,
    colonyRangeMin: 15,
    colonyRangeMax: 150,
    objective: 'Indicateur d’hygiène générale du procédé et de contamination indirecte post-cuisson.',
  },
  {
    code: 'CTH',
    label: 'Coliformes thermotolérants',
    shortLabel: 'CTH',
    type: 'quantitative',
    defaultMedium: 'VRBL (double couche, incubation sélective)',
    defaultTemp: 44,
    defaultIncubationHours: 24,
    normReference: 'ISO 4832',
    unit: 'UFC/g',
    thresholdM: 10,
    colonyRangeMin: 15,
    colonyRangeMax: 150,
    objective: 'Témoin de contamination fécale récente et d’insuffisance d’hygiène des manipulations.',
  },
  {
    code: 'ASR',
    label: 'Anaérobies Sulfito-Réducteurs',
    shortLabel: 'ASR',
    type: 'quantitative',
    defaultMedium: 'TSN (Tryptone Sulfite Néomycine) ou TSC',
    defaultTemp: 46,
    defaultIncubationHours: 24,
    normReference: 'ISO 15213',
    unit: 'UFC/g',
    thresholdM: 30,
    colonyRangeMin: 15,
    colonyRangeMax: 150,
    objective: 'Indicateur de bactéries sporulées (ex. Clostridium perfringens) et de maîtrise thermique.',
  },
  {
    code: 'SALM',
    label: 'Salmonella',
    shortLabel: 'Salmonella',
    type: 'pathogen',
    defaultMedium: 'EPT → RV10S → Hektoen / SS',
    defaultTemp: 37,
    defaultIncubationHours: 24,
    normReference: 'ISO 6579',
    unit: 'dans 25 g',
    thresholdM: 0,
    colonyRangeMin: null,
    colonyRangeMax: null,
    objective: 'Germe pathogène soumis à un plan à 2 classes : tolérance zéro (absence dans 25 g).',
  },
];

export const VERDICT_CODES = ['QMTS', 'QMS', 'QMA', 'QMNS', 'AC', 'pending'];

export const VERDICT_META = {
  QMTS: {
    code: 'QMTS',
    shortLabel: 'QMTS',
    label: 'Qualité microbiologique très satisfaisante',
    condition: 'Tous les dénombrements ≤ m et absence de Salmonella dans 25 g.',
  },
  QMS: {
    code: 'QMS',
    shortLabel: 'QMS',
    label: 'Qualité microbiologique satisfaisante',
    condition: 'Dénombrements ≤ 3m (milieu solide) et absence de Salmonella dans 25 g.',
  },
  QMA: {
    code: 'QMA',
    shortLabel: 'QMA',
    label: 'Qualité microbiologique acceptable',
    condition: '1 résultat dans ]3m ; 10m] (milieu solide), absence de Salmonella (plan n=5, c=2).',
  },
  QMNS: {
    code: 'QMNS',
    shortLabel: 'QMNS',
    label: 'Qualité microbiologique non satisfaisante',
    condition: 'Plusieurs résultats dans ]3m ; 10m] ou ≥ 1 résultat > M (10m) et < S (1 000m).',
  },
  AC: {
    code: 'AC',
    shortLabel: 'AC',
    label: 'Aliment corrompu',
    condition: 'Présence de Salmonella dans 25 g ou résultat ≥ S (1 000m) ou > 2 résultats QMNS.',
  },
  pending: {
    code: 'pending',
    shortLabel: 'En attente',
    label: 'En attente de lecture',
    condition: 'Lecture non encore enregistrée après sortie d’étuve.',
  },
};

export const VERDICT_LABELS = Object.fromEntries(
  Object.entries(VERDICT_META).map(([key, val]) => [key, val.shortLabel])
);

export const DILUTION_PRESETS = [
  { label: '10⁰ (pur)', value: 1 },
  { label: '10⁻¹', value: 0.1 },
  { label: '10⁻²', value: 0.01 },
  { label: '10⁻³', value: 0.001 },
  { label: '10⁻⁴', value: 0.0001 },
  { label: '10⁻⁵', value: 0.00001 },
];

export const MULTIPLIERS_SOLID = {
  SAT: 3,
  MAX: 10,
  COR: 1000,
};
