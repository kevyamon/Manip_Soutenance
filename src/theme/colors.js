/**
 * Tokens de couleurs centralisés — URECO / IPCI.
 * Palette strictement bicolore :
 *   1. Bleu Pasteur (#0F4C5C) — identité principale, structure, protocoles.
 *   2. Vert Émeraude Labo (#1B7F6B) — accent secondaire, conformité, validations.
 * Les surfaces, textes et bordures reposent exclusivement sur des neutres clairs.
 * Aucune couleur hexadécimale ne doit être codée en dur dans les composants.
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
    satisfactoryBg: '#EDF7F5',
    satisfactoryText: '#104E42',
    satisfactoryBorder: '#72C6B4',
    acceptableBg: '#EEF5F7',
    acceptableText: '#0C3D4A',
    acceptableBorder: '#7FB0BF',
    unsatisfactoryBg: '#062027',
    unsatisfactoryText: '#FFFFFF',
    unsatisfactoryBorder: '#062027',
    pendingBg: '#EDF2F4',
    pendingText: '#3D565E',
    pendingBorder: '#CBD6DA',
  },
};
