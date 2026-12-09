/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#FFF9F5',
          primary: '#C46A4D',
          dark: '#2D2424',
          light: '#F4E8E1',
          muted: '#5C4D4D',
        }
      }
    },
  },
  plugins: [],
}