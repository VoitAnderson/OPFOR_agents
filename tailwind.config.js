/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 900: '#0D0F12', 800: '#12151A', 700: '#161A20', 600: '#1D2229' },
        olive: { DEFAULT: '#4B5320', light: '#6B8E23', dark: '#3A4119' },
        amber: { tactical: '#F59E0B' },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        tac: '0 0 0 1px rgba(107,142,35,0.25), 0 8px 30px -12px rgba(0,0,0,0.9)',
      },
    },
  },
  plugins: [],
}