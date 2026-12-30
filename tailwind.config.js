export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        plum: {
          50: '#F6F1F9',
          100: '#ECE2F2',
          200: '#D6C2E3',
          300: '#B594CB',
          400: '#8F64AD',
          500: '#6D4289',
          600: '#532C68',
          700: '#3B1F4A',
          800: '#27132F',
          900: '#1B0D21'
        },
        gold: {
          300: '#F5D87A',
          400: '#F0C74B',
          500: '#E5B427',
          600: '#C49514'
        },
        surface: {
          light: '#F6F5F8',
          cardLight: '#FFFFFF',
          dark: '#0E0B12',
          cardDark: '#16111D',
          elevatedDark: '#1E1827'
        },
        li: {
          DEFAULT: '#3B1F4A',
          dark: '#27132F',
          bg: '#F6F5F8'
        },
        sun: '#E5B427',
        ink: '#191420'
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif']
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(25, 20, 32, 0.12)',
        glow: '0 10px 40px -15px rgba(229, 180, 39, 0.25)'
      }
    }
  }
}
