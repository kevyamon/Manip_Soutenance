/**
 * Tokens de couleurs centralisés — BioTrack-By Kevy.
 * Palette strictement bicolore :
 *   1. Bleu Pasteur (#0F4C5C) — identité principale, structure, protocoles.
 *   2. Vert Émeraude Labo (#1B7F6B) — accent secondaire, conformité, validations.
 * Les 5 niveaux de qualité (QMTS, QMS, QMA, QMNS, AC) sont hiérarchisés
 * uniquement par variation de teinte, de saturation et de contraste au sein de ce duo.
 */
export const themeColors = {
  pasteur: {
    50: '#EEF5F7',
    100: '#D6E7EC',
    200: '#B0D0D9',
    300: '#7FB0BF',
    400: '#498A9E',
    500: '#21677A',
    600: '#0F4C5C',
    700: '#0C3D4A',
    800: '#092E38',
    900: '#062027',
  },
  labo: {
    50: '#EDF7F5',
    100: '#D2EDE7',
    200: '#A7DDD1',
    300: '#72C6B4',
    400: '#41A893',
    500: '#1B7F6B',
    600: '#156656',
    700: '#104E42',
    800: '#0B3930',
    900: '#072620',
  },
  surface: {
    canvas: '#F4F7F8',
    card: '#FFFFFF',
    muted: '#EDF2F4',
    subtle: '#F8FAFB',
    overlay: 'rgba(6, 32, 39, 0.45)',
  },
  ink: {
    primary: '#10242A',
    secondary: '#3D565E',
    muted: '#647D85',
    inverted: '#FFFFFF',
  },
  line: {
    subtle: '#E2E9EC',
    default: '#CBD6DA',
    strong: '#9CB0B7',
  },
  status: {
    qmtsBg: '#1B7F6B',
    qmtsText: '#FFFFFF',
    qmtsBorder: '#156656',
    qmsBg: '#EDF7F5',
    qmsText: '#104E42',
    qmsBorder: '#72C6B4',
    qmaBg: '#EEF5F7',
    qmaText: '#0C3D4A',
    qmaBorder: '#7FB0BF',
    qmnsBg: '#0F4C5C',
    qmnsText: '#FFFFFF',
    qmnsBorder: '#0C3D4A',
    acBg: '#062027',
    acText: '#FFFFFF',
    acBorder: '#062027',
    pendingBg: '#EDF2F4',
    pendingText: '#3D565E',
    pendingBorder: '#CBD6DA',
  },
};
