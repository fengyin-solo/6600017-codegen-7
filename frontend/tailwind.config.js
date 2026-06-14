/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        'eye-care': {
          bg: '#1a1a2e',
          surface: '#252542',
          'surface-hover': '#30305a',
          text: '#c9c9d4',
          'text-secondary': '#a8a8b8',
          'text-muted': '#7a7a8a',
          accent: '#8ab4f8',
          'accent-secondary': '#f0c674',
          canvas: '#0f0f1a'
        }
      }
    }
  },
  plugins: []
}
