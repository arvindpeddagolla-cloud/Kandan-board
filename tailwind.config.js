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
        primary: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          500: '#4F46E5', // Indigo
          600: '#4338CA',
          700: '#3730A3',
        },
        accent: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          500: '#7C3AED', // Violet
          600: '#6D28D9',
        },
        indigo: {
          500: '#4F46E5',
        },
        violet: {
          500: '#7C3AED',
        },
        blue: {
          500: '#2563EB',
        },
        success: {
          500: '#10B981', // Emerald
        },
        warning: {
          500: '#F59E0B', // Amber
        },
        danger: {
          500: '#EF4444', // Red
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
