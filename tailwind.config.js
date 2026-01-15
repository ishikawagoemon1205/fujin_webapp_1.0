/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#E8EAF6',
          100: '#C5CAE9',
          500: '#3F51B5',
          600: '#3949AB',
          700: '#303F9F',
        },
        secondary: {
          50: '#FFF8E1',
          500: '#FFC107',
          600: '#FFB300',
          700: '#FFA000',
        },
      },
    },
  },
  plugins: [],
}
