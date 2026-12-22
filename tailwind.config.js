module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}', './assets/**/*.css'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvas: '#F8F9FB',
        brand: {
          50: '#EAF2F8',
          100: '#D9E7F4',
          200: '#B9D0E6',
          300: '#9BB9D8',
          400: '#7C9FC4',
          500: '#172B4D',
          600: '#0F1F38',
          700: '#0A265F',
          800: '#0B1730',
          900: '#0A265F',
        },
        accent: {
          DEFAULT: '#FF8A36',
          50: '#FFF4EC',
          100: '#FFE3CF',
          200: '#FFC79F',
          300: '#FFA96B',
          400: '#FF8A36',
          500: '#FF8A36',
          600: '#E56F1F',
          700: '#C45612',
          800: '#9C3F0B',
          900: '#7A2F06',
        },
        income: {
          DEFAULT: '#16A34A',
          dark: '#4ADE80',
        },
        expense: {
          DEFAULT: '#DC2626',
          dark: '#F87171',
        },
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
