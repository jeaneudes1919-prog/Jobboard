/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'], // Assure-toi d'importer Inter dans index.css
      },
      colors: {
        primary: {
          DEFAULT: '#2563EB', // Un bleu électrique pro
          hover: '#1D4ED8',
          light: '#EFF6FF',
        },
        dark: {
          900: '#0F172A', // Slate 900 (plus doux que le noir pur)
          800: '#1E293B',
          text: '#334155',
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}