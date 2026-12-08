/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './js/**/*.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        brand: { 50: '#eef4ff', 100: '#dae5ff', 200: '#bcd0ff', 300: '#8eb0ff', 400: '#5a85fc', 500: '#365df5', 600: '#2040e6', 700: '#1b33b8', 800: '#1c2e93', 900: '#1c2b74' }
      }
    }
  },
  plugins: []
};
