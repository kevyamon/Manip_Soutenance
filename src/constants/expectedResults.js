import ctVrblImg from '../assets/plates/ct-vrbl.jpg';
import cthVrblImg from '../assets/plates/cth-vrbl.jpg';
import asrTscImg from '../assets/plates/asr-tsc.jpg';
import asrTubesImg from '../assets/plates/asr-tubes.jpg';
import salmHektoenImg from '../assets/plates/salm-hektoen.jpg';
import salmSsImg from '../assets/plates/salm-ss.jpg';

/**
 * Référentiel visuel et pratique des résultats attendus pour les 4 germes recherchés.
 * Les images sont importées statiquement via Vite (src/assets/plates/) pour garantir
 * un chargement instantané et permanent sans dépendre d'URL externes ni des rewrites SPA.
 * Source : Dr KOUAME N. Désiré — Méthodologie d'analyse microbiologique
 * (ISO 4832, ISO 15213, ISO 6579).
 */
export const EXPECTED_RESULTS = [
  {
    code: 'CT',
    shortLabel: 'CT',
    title: 'Coliformes totaux',
    normReference: 'ISO 4832',
    planLabel: 'Plan à 3 classes (quantitatif)',
    medium: 'Gélose VRBL (lactosée, biliée au cristal violet et au rouge neutre)',
    seeding: 'Incorporation dans la masse (1 mL) + 2ᵉ couche de recouvrement VRBL (semi-anaérobiose).',
    incubation: '30 °C (ou 37 °C) pendant 24 h à 48 h.',
    galleryTitle: 'Aspect attendu sur boîte de Petri',
    images: [
      {
        src: ctVrblImg,
        badge: 'VRBL · 30 °C',
        caption: 'Boîte VRBL (30 °C) : colonies rouge-pourpre à violacées ≥ 0,5 mm entourées d’un halo de précipitation.',
      },
    ],
    colonyVisuals: [
      'Couleur : violacée, pourpre ou rouge foncé caractéristique (fermentation du lactose).',
      'Diamètre : supérieur ou égal à 0,5 mm.',
      'Zone périphérique : halo rouge-violacé dû à la précipitation des sels biliaires.',
      'Aspect : colonies rondes et lenticulaires en profondeur dans la double couche.',
    ],
    countingMethod: [
      'Retenir les boîtes contenant entre 15 et 150 colonies caractéristiques.',
      'Compter uniquement les colonies violacées/pourpres de diamètre ≥ 0,5 mm.',
      'Appliquer la formule ISO 7218 : N = ΣC / ((n₁ + 0,1 × n₂) × V × d).',
      'Exprimer le résultat en écriture scientifique à 2 chiffres significatifs (UFC/g).',
    ],
    falsePositives: [
      'Colonies roses pâles, translucides ou incolores sans halo (souches lactose négatives).',
      'Très petites colonies ponctuelles (< 0,5 mm) : ne pas les comptabiliser.',
      'Bulles d’air piégées dans la gélose lors du coulage ou particules d’aliment.',
      'Entérobactéries non coliformes (ex. Proteus ou certaines souches à fermentation tardive).',
    ],
    confirmationTests: [
      'Sélectionner 5 colonies douteuses par boîte.',
      'Ensemencer des tubes de bouillon lactosé bilié au vert brillant (BLBVB) munis d’une cloche de Durham.',
      'Incuber à 30 °C pendant 24 h.',
      'Lecture : une production de gaz dans la cloche de Durham confirme le caractère coliforme.',
    ],
  },
  {
    code: 'CTH',
    shortLabel: 'CTH',
    title: 'Coliformes thermotolérants',
    normReference: 'ISO 4832',
    planLabel: 'Plan à 3 classes (quantitatif)',
    medium: 'Gélose VRBL (double couche, incubation sélective à 44 °C)',
    seeding: 'Incorporation dans la masse (1 mL) + 2ᵉ couche de recouvrement VRBL.',
    incubation: '44 °C pendant 24 h (strictement régulée).',
    galleryTitle: 'Aspect attendu sur boîte de Petri',
    images: [
      {
        src: cthVrblImg,
        badge: 'VRBL · 44 °C',
        caption: 'Boîte VRBL (44 °C) : colonies violet foncé bien isolées avec halo net, témoignant d’une contamination fécale récente.',
      },
    ],
    colonyVisuals: [
      'Couleur : violet foncé à rouge-pourpre intense.',
      'Diamètre : égal ou supérieur à 0,5 mm.',
      'Halo : zone rouge-violacée trouble de précipitation autour de la colonie.',
      'Densité souvent plus faible que sur les boîtes CT incubées à 30 °C.',
    ],
    countingMethod: [
      'Sélectionner les boîtes présentant entre 15 et 150 colonies typiques.',
      'Compter uniquement les colonies violacées/pourpres ≥ 0,5 mm développées à 44 °C.',
      'Appliquer la formule ISO 7218 : N = ΣC / ((n₁ + 0,1 × n₂) × V × d).',
      'Vérifier la cohérence : la charge CTH est normalement ≤ à la charge CT.',
    ],
    falsePositives: [
      'Colonies claires ou ponctuelles (< 0,5 mm) sans acidification visible.',
      'Croissance excessive de colonies atypiques si la température de l’étuve descend sous 44 °C.',
      'Débris de chips ou micro-bulles dans l’épaisseur de la gélose.',
      'Bactéries thermotolérantes non fécales (ex. certaines souches de Klebsiella d’origine environnementale).',
    ],
    confirmationTests: [
      'Test de Mackenzie : repiquer en bouillon BLBVB à 44 °C (recherche de gaz dans la cloche de Durham).',
      'Test d’indole en eau peptonée sans indole (réactif de Kovacs : anneau rouge = E. coli positif).',
      'En cas de doute biochimique : milieu Rapid’E.coli 2 (colonies violettes/roses = E. coli) ou TBX (colonies bleues).',
    ],
  },
  {
    code: 'ASR',
    shortLabel: 'ASR',
    title: 'Anaérobies Sulfito-Réducteurs',
    normReference: 'ISO 15213',
    planLabel: 'Plan à 3 classes (quantitatif)',
    medium: 'Gélose TSN (Tryptone Sulfite Néomycine) ou TSC (Tryptose Sulfite Cyclosérine)',
    seeding: 'Incorporation en profondeur (1 mL) en gélose maintenue en surfusion, refroidissement rapide.',
    incubation: '46 °C pendant 24 h à 48 h (tubes) ou 37 °C pendant 24 h (boîtes en anaérobiose).',
    galleryTitle: 'Aspects attendus : culture en tubes & boîte de Petri',
    images: [
      {
        src: asrTubesImg,
        badge: 'Tubes TSN · 46 °C',
        caption: 'Culture en tubes TSN : à gauche, tube témoin négatif (gélose claire). À droite, tube positif avec colonies noires brillantes et précipité noir de sulfure de fer.',
      },
      {
        src: asrTscImg,
        badge: 'Boîte TSC / TSN',
        caption: 'Gélose TSC / TSN en boîte : colonies noires brillantes entourées d’un halo noir de sulfure de fer (vs rares colonies pâles non caractéristiques).',
      },
    ],
    colonyVisuals: [
      'Couleur : noir franc à noir brillant (réduction du sulfite en sulfure de fer).',
      'Halo : auréole noire diffuse entourant chaque colonie typique.',
      'En tube TSN : colonies noires en suspension dans la colonne de gélose (tube clair si négatif).',
      'Sur boîte TSC + jaune d’œuf : colonies noires pouvant présenter un halo opaque (activité lécithinase).',
    ],
    countingMethod: [
      'Compter les colonies noires brillantes entre 15 et 150 colonies.',
      'Ne pas confondre un noircissement diffus du tube avec des colonies isolées dénombrables.',
      'Appliquer la formule ISO 7218 : N = ΣC / ((n₁ + 0,1 × n₂) × V × d).',
      'Exprimer en UFC/g (2 chiffres significatifs).',
    ],
    falsePositives: [
      'Colonies blanchâtres, crèmes ou jaunâtres sans aucun précipité noir.',
      'Noircissement tardif dû à une exposition prolongée à l’oxygène après sortie d’étuve.',
      'Particules noires inertes ou charbonnées provenant de la friture des chips.',
      'Bactéries non sporulées sulfito-réductrices si aucun traitement thermique sélectif n’est appliqué.',
    ],
    confirmationTests: [
      'Vérifier la lecture immédiatement après sortie d’étuve (éviter la ré-oxydation).',
      'Contrôler l’aspect microscopique (bacilles Gram positif, absence ou présence de spores).',
      'Confirmation d’espèce (Clostridium perfringens) sur gélose TSC + jaune d’œuf (halo opaque) et tests complémentaires.',
    ],
  },
  {
    code: 'SALM',
    shortLabel: 'Salmonella',
    title: 'Salmonella spp.',
    normReference: 'ISO 6579',
    planLabel: 'Plan à 2 classes (qualitatif — dans 25 g)',
    medium: 'EPT (37 °C, 18 h) → RV10S (44 °C) → Isolement sur Hektoen et/ou SS (37 °C, 24 h)',
    seeding: 'Pré-enrichissement puis enrichissement sélectif, isolement par stries à l’öse sur gélose sélective.',
    incubation: '37 °C pendant 24 h pour les boîtes Hektoen et SS.',
    galleryTitle: 'Aspects attendus sur Hektoen & SS',
    images: [
      {
        src: salmHektoenImg,
        badge: 'Gélose Hektoen',
        caption: 'Gélose Hektoen : Salmonella forme des colonies vertes/bleu-vert à centre noir (H₂S+). Les colonies jaune-saumon sont des faux positifs (lactose+).',
      },
      {
        src: salmSsImg,
        badge: 'Gélose SS',
        caption: 'Gélose SS : Salmonella forme des colonies incolores/transparentes à centre noir (H₂S+). Les colonies roses/rouges sont des faux positifs (lactose+).',
      },
    ],
    colonyVisuals: [
      'Sur Hektoen : colonies vertes ou bleuâtres (lactose −, saccharose −) pouvant présenter un centre noir (H₂S+).',
      'Sur SS : colonies incolores à transparentes (lactose −) pouvant présenter un centre noir (H₂S+).',
      'Taille moyenne : 2 à 3 mm, contour régulier et surface lisse.',
      'Attention : certaines souches atypiques de Salmonella ne produisent pas d’H₂S (pas de centre noir).',
    ],
    countingMethod: [
      'Aucun dénombrement : il s’agit d’une recherche qualitative (Absence ou Présence dans 25 g).',
      'La présence d’une seule colonie confirmée de Salmonella classe l’échantillon en AC (aliment corrompu).',
      'L’absence confirmée classe le paramètre en QMTS (conforme).',
    ],
    falsePositives: [
      'Colonies jaune-saumon sur Hektoen ou roses/rouges sur SS : fermentent le lactose (coliformes, E. coli).',
      'Proteus spp. : peut aussi donner des colonies à centre noir sur Hektoen et SS (très fréquent !).',
      'Citrobacter spp. : certaines souches produisent H₂S+ et imitent Salmonella.',
      'Edwardsiella spp. : colonies H₂S+ pouvant être confondues avant test biochimique.',
    ],
    confirmationTests: [
      'Test rapide d’uréase : Salmonella est URÉASE (−) alors que Proteus est URÉASE (+) (virage rose/rouge).',
      'Portoir réduit de Le Minor (ou galerie API 20E) : 24 h à 37 °C.',
      'Profil typique Salmonella : Uréase (−), Indole (−), TDA (−), Glucose (+), Lactose (−), H₂S (+), ONPG (−), LDC (+), Citrate (+).',
      'Différenciation clé : Salmonella vs Citrobacter → Lactose (−), ONPG (−), LDC (+) pour Salmonella.',
    ],
  },
];
