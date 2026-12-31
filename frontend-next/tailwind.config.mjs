import { colors } from './src/config/theme.mjs';

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        jardinerie: colors, // voir src/config/theme.mjs
      },
      fontFamily: {
        sans: ['var(--font-lato)', 'Lato', 'sans-serif'], // Lato, chargée par next/font (voir src/app/layout.jsx)
      }
    },
  },
  plugins: [],
}

export default config;
