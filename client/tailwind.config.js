/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      'xs': '360px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        lagoon: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
          950: '#042f2e',
        },
        ocean: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        sand: {
          50: '#fdfbf7',
          100: '#f7f3ea',
          200: '#eee5d3',
          300: '#e2d3b5',
          400: '#d1bb91',
          500: '#c0a373',
          600: '#af8c5a',
        },
        status: {
          pending: '#f59e0b',    // amber
          verified: '#10b981',   // green
          rejected: '#ef4444',   // red
          in_progress: '#3b82f6',// blue
          resolved: '#0d9488',   // teal
        },
        quality: {
          good: '#10b981',
          moderate: '#f59e0b',
          poor: '#ef4444',
        }
      },
      fontFamily: {
        sans: ['Inter', '"Noto Sans Odia"', 'system-ui', 'sans-serif'],
        odia: ['"Noto Sans Odia"', 'Inter', 'sans-serif'],
      },
      minHeight: {
        'touch': '44px',
      },
      minWidth: {
        'touch': '44px',
      }
    },
  },
  plugins: [],
};
