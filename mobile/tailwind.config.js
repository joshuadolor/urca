/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './src/**/*.{js,jsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#135bec',
          light: '#7eb0ff',
        },
        gold: '#D4AF37',
        rosary: {
          DEFAULT: '#8B5E3C',
          light: '#E0B88A',
          fill: '#8B5E3C',
          'fill-dark': '#C48858',
        },
        'background-light': '#f6f6f8',
        'background-dark': '#101622',
        cream: '#faf9f6',
      },
      fontFamily: {
        sans: ['Lexend_400Regular'],
        light: ['Lexend_300Light'],
        medium: ['Lexend_500Medium'],
        semibold: ['Lexend_600SemiBold'],
        bold: ['Lexend_700Bold'],
        display: ['Lexend_400Regular'],
      },
      borderRadius: {
        lg: 8,
        xl: 12,
      },
    },
  },
  plugins: [],
};
