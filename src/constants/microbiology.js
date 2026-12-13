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
 * Paramètres microbiologiques suivis à l'URECO (IPCI) pour les chips de banane plantain.
 * Les seuils m et M sont pré-chargés à titre de référence (produits végétaux secs / prêts à consommer)
 * et restent intégralement modifiables depuis l'écran Paramètres selon le référentiel exact de l'unité.
 */
export const DEFAULT_GERMS = [
  {
    code: 'CT',
    label: 'Coliformes totaux',
    shortLabel: 'CT',
    type: 'quantitative',
    defaultMedium: 'VRBL (Gélose au cristal violet, rouge neutre, bile et lactose)',
    defaultTemp: 30,
    defaultIncubationHours: 24,
    normReference: 'ISO 4832',
    unit: 'UFC/g',
    thresholdM: 100,
    thresholdMax: 1000,
    objective: 'Indicateur d’hygiène générale du procédé et de contamination post-friture.',
  },
  {
    code: 'CTH',
    label: 'Coliformes thermotolérants',
    shortLabel: 'CTH',
    type: 'quantitative',
    defaultMedium: 'VRBL (incubation sélective)',
    defaultTemp: 44,
    defaultIncubationHours: 24,
    normReference: 'ISO 4832 / NF V08-060',
    unit: 'UFC/g',
    thresholdM: 10,
    thresholdMax: 100,
    objective: 'Indicateur de contamination fécale récente et de défaut d’hygiène manipulatoire.',
  },
  {
    code: 'ASR',
    label: 'Anaérobies Sulfito-Réducteurs',
    shortLabel: 'ASR',
    type: 'quantitative',
    defaultMedium: 'TSC (Tryptose Sulfite Cyclosérine)',
    defaultTemp: 37,
    defaultIncubationHours: 24,
    normReference: 'ISO 15213',
    unit: 'UFC/g',
    thresholdM: 10,
    thresholdMax: 100,
    objective: 'Indicateur de bactéries sporulées potentiellement toxinogènes et de maîtrise thermique.',
  },
  {
    code: 'SALM',
    label: 'Salmonella',
    shortLabel: 'Salmonella',
    type: 'pathogen',
    defaultMedium: 'EPT → RVS / MKTTn → Hektoen / XLD',
    defaultTemp: 37,
    defaultIncubationHours: 24,
    normReference: 'ISO 6579-1',
    unit: 'dans 25 g',
    thresholdM: 0,
    thresholdMax: 0,
    objective: 'Germe pathogène majeur soumis à une tolérance zéro (absence exigée dans 25 g).',
  },
];

export const VERDICT_LABELS = {
  satisfactory: 'Satisfaisant',
  acceptable: 'Acceptable',
  unsatisfactory: 'Non satisfaisant',
  pending: 'En attente de lecture',
};

export const DILUTION_PRESETS = [
  { label: '10⁰ (pur)', value: 1 },
  { label: '10⁻¹', value: 0.1 },
  { label: '10⁻²', value: 0.01 },
  { label: '10⁻³', value: 0.001 },
  { label: '10⁻⁴', value: 0.0001 },
  { label: '10⁻⁵', value: 0.00001 },
];
