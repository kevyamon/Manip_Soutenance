import ctVrblImg from '../assets/plates/ct-vrbl.jpg';
import cthVrblImg from '../assets/plates/cth-vrbl.jpg';
import asrTscImg from '../assets/plates/asr-tsc.jpg';
import asrTubesImg from '../assets/plates/asr-tubes.jpg';
import salmHektoenImg from '../assets/plates/salm-hektoen.jpg';
import salmSsImg from '../assets/plates/salm-ss.jpg';

export const LAB_EQUIPMENT = [
  { id: 'bunsen', name: 'Bec Bunsen', category: 'asepsie', detail: 'Zone stérile (~15 cm)' },
  { id: 'bag', name: 'Sachet stérile (25 g)', category: 'prelevement', detail: 'Prise d’essai chips' },
  { id: 'ept', name: 'Eau peptonée (EPT)', category: 'diluant', detail: '225 mL (10⁻¹) ou 90 mL' },
  { id: 'ts', name: 'Tryptone Sel (TS)', category: 'diluant', detail: 'Tubes de 9 mL' },
  { id: 'pipette', name: 'Pipette stérile 1 mL', category: 'outil', detail: 'Transfert & dilutions' },
  { id: 'vrbl', name: 'Gélose VRBL', category: 'milieu', detail: 'CT (30 °C) / CTH (44 °C)' },
  { id: 'tsn', name: 'Gélose TSN / TSC', category: 'milieu', detail: 'ASR (46 °C en tube)' },
  { id: 'hektoen', name: 'Hektoen / SS', category: 'milieu', detail: 'Salmonella (37 °C)' },
];

export const BENCH_ZONES = [
  { id: 'asepsie', label: '1 · Zone stérile (Bec Bunsen)', accepts: ['bunsen'] },
  { id: 'sm', label: '2 · Solution mère (EPT)', accepts: ['bag', 'ept'] },
  { id: 'dilution', label: '3 · Dilutions décimales', accepts: ['ts', 'pipette'] },
  { id: 'seeding', label: '4 · Ensemencement (Milieu)', accepts: ['vrbl', 'tsn', 'hektoen'] },
];

export const OVENS = [
  { temp: 30, label: 'Étuve 30 °C', hint: 'Idéale : CT (VRBL)' },
  { temp: 37, label: 'Étuve 37 °C', hint: 'Idéale : Salmonella (Hektoen/SS)' },
  { temp: 44, label: 'Étuve 44 °C', hint: 'Idéale : CTH (VRBL)' },
  { temp: 46, label: 'Étuve 46 °C', hint: 'Idéale : ASR (tubes TSN)' },
];

export const TARGET_PROTOCOLS = {
  CT: {
    code: 'CT',
    label: 'Coliformes totaux',
    requiredMedium: 'vrbl',
    idealTemp: 30,
    idealHours: 24,
    needsDilution: true,
  },
  CTH: {
    code: 'CTH',
    label: 'Coliformes thermotolérants',
    requiredMedium: 'vrbl',
    idealTemp: 44,
    idealHours: 24,
    needsDilution: true,
  },
  ASR: {
    code: 'ASR',
    label: 'Anaérobies Sulfito-Réducteurs',
    requiredMedium: 'tsn',
    idealTemp: 46,
    idealHours: 24,
    needsDilution: true,
  },
  SALM: {
    code: 'SALM',
    label: 'Salmonella spp.',
    requiredMedium: 'hektoen',
    idealTemp: 37,
    idealHours: 24,
    needsDilution: false,
  },
};

export const MYSTERY_SAMPLES = [
  {
    id: 'sim-01',
    code: 'SIM-A1',
    name: 'Chips sucrées (sachet 100 g)',
    origin: 'Cocody — Angré',
    targetGerm: 'CT',
    trueVerdict: 'QMTS',
    isTrap: false,
    plateImg: ctVrblImg,
    resultSummary: '18 colonies violacées ≥ 0,5 mm à 10⁻¹ → 1,8 × 10² UFC/g (≤ m = 1 000 UFC/g).',
    confirmationTest: 'BLBVB + cloche de Durham : gaz absent sur colonies douteuses.',
    trapNote: 'Échantillon propre : bonne maîtrise de l’hygiène après friture.',
  },
  {
    id: 'sim-02',
    code: 'SIM-B2',
    name: 'Chips salées pimentées',
    origin: 'Adjamé — Forum',
    targetGerm: 'CTH',
    trueVerdict: 'QMA',
    isTrap: false,
    plateImg: cthVrblImg,
    resultSummary: '7 colonies violettes à 10⁰ (0,7 × 10² UFC/g = 70 UFC/g, entre 3m = 30 et M = 100).',
    confirmationTest: 'Test de Mackenzie (44 °C) positif avec production de gaz.',
    trapNote: 'Charge tolérée mais vigilance requise sur l’hygiène de manipulation.',
  },
  {
    id: 'sim-03',
    code: 'SIM-C3',
    name: 'Chips alloco croquantes',
    origin: 'Yopougon — Maroc',
    targetGerm: 'ASR',
    trueVerdict: 'QMNS',
    isTrap: false,
    plateImg: asrTubesImg,
    altImg: asrTscImg,
    resultSummary: '42 colonies noires brillantes à 10⁻¹ → 4,2 × 10² UFC/g (> M = 300 UFC/g, < S = 30 000).',
    confirmationTest: 'Lecture immédiate à la sortie d’étuve : halo noir de sulfure de fer confirmé.',
    trapNote: 'Défaut de maîtrise thermique ou refroidissement lent post-friture.',
  },
  {
    id: 'sim-04',
    code: 'SIM-D4',
    name: 'Chips naturelles sachet kraft',
    origin: 'Abobo — Gendarmerie',
    targetGerm: 'SALM',
    trueVerdict: 'AC',
    isTrap: true,
    plateImg: salmHektoenImg,
    altImg: salmSsImg,
    resultSummary: 'Colonies vertes à centre noir (H₂S+) sur Hektoen et incolores à centre noir sur SS.',
    confirmationTest: 'Uréase rapide : NÉGATIF (−) · Galerie Le Minor : LDC (+), Lactose (−), ONPG (−) → Salmonella confirmée.',
    trapNote: 'Piège critique : la seule présence confirmée dans 25 g classe le sachet en AC (aliment corrompu).',
  },
  {
    id: 'sim-05',
    code: 'SIM-E5',
    name: 'Chips dorées sachet scellé',
    origin: 'Treichville — Bellevue',
    targetGerm: 'SALM',
    trueVerdict: 'QMTS',
    isTrap: true,
    plateImg: salmSsImg,
    altImg: salmHektoenImg,
    resultSummary: 'Colonies suspectes à centre noir observées… mais test uréase rapide POSITIF (+) (virage rose).',
    confirmationTest: 'Uréase (+) → Proteus spp. (faux positif !). Absence réelle de Salmonella dans 25 g.',
    trapNote: 'Faux positif classique : ne jamais conclure à Salmonella sans test uréase / Le Minor !',
  },
];

export const VERDICT_OPTIONS = [
  { value: 'QMTS', label: 'QMTS', sublabel: 'Très satisfaisante (≤ m ou absence)' },
  { value: 'QMS', label: 'QMS', sublabel: 'Satisfaisante (m < N ≤ 3m)' },
  { value: 'QMA', label: 'QMA', sublabel: 'Acceptable (3m < N ≤ 10m)' },
  { value: 'QMNS', label: 'QMNS', sublabel: 'Non satisfaisante (10m < N < 1 000m)' },
  { value: 'AC', label: 'AC', sublabel: 'Aliment corrompu (≥ 1 000m ou Salmonella)' },
];

export function evaluateSimulation({
  sample,
  placedTools,
  bunsenLit,
  eptVolume,
  ovenTemp,
  incubationHours,
  confirmationDone,
  chosenVerdict,
}) {
  const protocol = TARGET_PROTOCOLS[sample.targetGerm];
  const checks = [];

  const addCheck = (label, ok, detail) => {
    checks.push({ label, ok, detail });
  };

  addCheck(
    'Asepsie (Bec Bunsen allumé)',
    Boolean(placedTools.asepsie?.includes('bunsen') && bunsenLit),
    bunsenLit
      ? 'Zone stérile active : aucun risque de contamination aérienne.'
      : 'Bec Bunsen non allumé ou absent de la paillasse : risque de faux positifs.'
  );

  const hasBag = placedTools.sm?.includes('bag');
  const hasEpt = placedTools.sm?.includes('ept');
  addCheck(
    'Solution mère (25 g dans 225 mL EPT)',
    Boolean(hasBag && hasEpt && Number(eptVolume) === 225),
    hasBag && hasEpt && Number(eptVolume) === 225
      ? 'Rapport 1/10 respecté (25 g + 225 mL EPT).'
      : `Rapport incorrect (volume choisi : ${eptVolume} mL). Pour 25 g de chips, il faut 225 mL d’EPT.`
  );

  if (protocol.needsDilution) {
    const hasDil =
      placedTools.dilution?.includes('ts') && placedTools.dilution?.includes('pipette');
    addCheck(
      'Dilutions décimales (TS + pipette)',
      Boolean(hasDil),
      hasDil
        ? 'Gamme de dilutions prête pour un comptage fiable (15–150 colonies).'
        : 'Tryptone Sel ou pipette manquants sur la zone de dilution.'
    );
  }

  const hasRightMedium = placedTools.seeding?.includes(protocol.requiredMedium);
  addCheck(
    'Milieu de culture adapté',
    Boolean(hasRightMedium),
    hasRightMedium
      ? `Bon milieu sélectionné pour ${protocol.label}.`
      : `Milieu inadapté pour ${protocol.label}.`
  );

  const rightTemp = Number(ovenTemp) === protocol.idealTemp;
  addCheck(
    `Température d’étuve (${protocol.idealTemp} °C)`,
    rightTemp,
    rightTemp
      ? `Incubation optimale à ${ovenTemp} °C.`
      : `Température choisie : ${ovenTemp} °C (recommandée : ${protocol.idealTemp} °C pour ${protocol.code}).`
  );

  const rightTime = Number(incubationHours) >= protocol.idealHours;
  addCheck(
    `Temps d’incubation (≥ ${protocol.idealHours} h)`,
    rightTime,
    rightTime
      ? `Durée réglementaire respectée (${incubationHours} h).`
      : `Sortie prématurée (${incubationHours} h) : colonies encore trop petites ou invisibles.`
  );

  if (sample.targetGerm === 'SALM') {
    addCheck(
      'Test de confirmation (uréase / Le Minor)',
      Boolean(confirmationDone),
      confirmationDone
        ? 'Confirmation biochimique effectuée : piège Proteus évité !'
        : 'Test de confirmation oublié : risque majeur de confondre Salmonella et Proteus.'
    );
  }

  const verdictOk = chosenVerdict === sample.trueVerdict;
  addCheck(
    `Interprétation finale (${sample.trueVerdict})`,
    verdictOk,
    verdictOk
      ? `Bravo ! Bonne classification : ${sample.trueVerdict}.`
      : `Tu as choisi ${chosenVerdict || 'aucune classe'}, la bonne réponse était ${sample.trueVerdict}.`
  );

  const passed = checks.filter((c) => c.ok).length;
  const total = checks.length;
  const score = Math.round((passed / total) * 100);

  return { checks, passed, total, score };
}
