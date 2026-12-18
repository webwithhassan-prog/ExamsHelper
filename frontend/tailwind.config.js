/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: {
          light: '#F8FAFC',
          dark: '#0B0F19',
          darkcard: '#111827',
          darkborder: '#1F2937'
        },
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          500: '#4F46E5',
          600: '#4338CA',
          700: '#3730A3',
        },
        bsn: {
          light: '#F0FDFA',
          border: '#CCFBF1',
          DEFAULT: '#0D9488',
          dark: '#0F766E',
          accent: '#14B8A6'
        },
        bscs: {
          light: '#EFF6FF',
          border: '#DBEAFE',
          DEFAULT: '#2563EB',
          dark: '#1D4ED8',
          accent: '#3B82F6'
        },
        highyield: {
          light: '#FEF3C7',
          border: '#FDE68A',
          DEFAULT: '#D97706',
          dark: '#B45309'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        heading: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace']
      }
    },
  },
  plugins: [],
}

