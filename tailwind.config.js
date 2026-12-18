/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: { 900: '#0B1F3A', 800: '#12294A', 700: '#1D3A63' },
        royal: { 600: '#163A70', 500: '#1F4D8F', 400: '#8DB4EA' },
        gold: { 500: '#C9972B', 400: '#E0B04A' },
        cream: { 200: '#EADFC6', 100: '#F3ECDD', 50: '#FBF7EE' },
        light: { 100: '#F3ECDD', 50: '#FBF7EE' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Cinzel', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
