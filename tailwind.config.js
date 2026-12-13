import { themeColors } from './src/theme/colors.js';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        pasteur: themeColors.pasteur,
        labo: themeColors.labo,
        surface: themeColors.surface,
        ink: themeColors.ink,
        line: themeColors.line,
        status: themeColors.status,
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 76, 92, 0.06), 0 8px 24px rgba(15, 76, 92, 0.05)',
        raised: '0 4px 12px rgba(15, 76, 92, 0.10), 0 12px 32px rgba(15, 76, 92, 0.08)',
      },
    },
  },
  plugins: [],
};
