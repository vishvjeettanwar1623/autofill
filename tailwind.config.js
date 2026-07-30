/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./public/**/*.html"
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#09090b',
          900: '#0f0f12',
          850: '#151519',
          800: '#1b1b20',
          750: '#23232a',
          700: '#2e2e37',
          600: '#42424f',
          500: '#636375',
          400: '#8e8ea3',
          300: '#b4b4c7',
          200: '#d9d9e6',
          100: '#f0f0f5',
        },
        dusty: {
          50: '#fff1f1',
          100: '#ffe1e1',
          200: '#ffc7c7',
          300: '#ffa0a0',
          400: '#f87171',
          500: '#e55353',
          600: '#d93838',
          700: '#b92828',
          800: '#992424',
          900: '#7e2323',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['DM Mono', 'JetBrains Mono', 'Fira Code', 'monospace']
      },
      boxShadow: {
        'dusty-glow': '0 0 15px -3px rgba(217, 56, 56, 0.4)',
        'ink-card': '0 4px 20px -2px rgba(0, 0, 0, 0.5)'
      }
    },
  },
  plugins: [],
}
