export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: { extend: {
    colors: { li: { DEFAULT: '#3B1F4A', dark: '#27132F', bg: '#F5F4F8' }, sun: '#F2B705', ink: '#1E1626' },
    fontFamily: { display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'] }
  } }
}
