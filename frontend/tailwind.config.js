import plugin from 'tailwindcss/plugin';

// Some components were written with Tailwind v4 class names (bg-linear-to-r,
// shadow-xs, outline-hidden…). This project builds with Tailwind 3, which drops
// unknown classes silently — the dashboard hero rendered white-on-white. These
// shims give the v4 names their v4 meaning until the project upgrades.
const gradientDirections = { t: 'top', tr: 'top right', r: 'right', br: 'bottom right', b: 'bottom', bl: 'bottom left', l: 'left', tl: 'top left' };
const tailwindV4Names = plugin(({ addUtilities }) => {
  const utilities = {};
  for (const [key, direction] of Object.entries(gradientDirections)) {
    utilities[`.bg-linear-to-${key}`] = { 'background-image': `linear-gradient(to ${direction}, var(--tw-gradient-stops))` };
  }
  utilities['.outline-hidden'] = { outline: '2px solid transparent', 'outline-offset': '2px' };
  addUtilities(utilities);
});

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
      boxShadow: {
        '2xs': '0 1px rgb(0 0 0 / 0.05)',
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      },
      backdropBlur: { xs: '4px' },
      borderWidth: { 3: '3px' },
      spacing: { 0.2: '0.05rem' },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        heading: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace']
      }
    },
  },
  plugins: [tailwindV4Names],
}

