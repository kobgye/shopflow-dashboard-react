/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7ff', 100: '#d9edff', 500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1',
        },
      },
    },
  },
  plugins: [],
};
