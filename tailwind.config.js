/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // VISUAVERSO stage colors
        preproduction: {
          DEFAULT: '#7F77DD',
          light: '#A09AE8',
          dark: '#5F58B8',
          subtle: '#F0EFFB',
          'subtle-dark': '#1E1C3A',
        },
        production: {
          DEFAULT: '#1D9E75',
          light: '#34BB8E',
          dark: '#14785A',
          subtle: '#E8F7F3',
          'subtle-dark': '#0D2820',
        },
        postproduction: {
          DEFAULT: '#BA7517',
          light: '#D4902E',
          dark: '#8C570F',
          subtle: '#FBF2E3',
          'subtle-dark': '#2E1D05',
        },
        // App surface colors
        surface: {
          DEFAULT: '#FFFFFF',
          dark: '#1A1A24',
        },
        background: {
          DEFAULT: '#F4F4F8',
          dark: '#0E0E14',
        },
        border: {
          DEFAULT: '#E4E4EC',
          dark: '#2A2A38',
        },
        // Status
        verified: '#1D9E75',
        pending: '#687076',
        'not-applicable': '#BA7517',
      },
      fontFamily: {
        sans: ['System', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
