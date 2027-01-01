/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // The background is white everywhere, so there is no surface colour here.
      colors: {
        ink: '#000000',
        quiet: '#555555', // secondary text
        edge: '#767676',  // input and button borders (3:1 on white)
        link: '#0b45c4',
        cost: '#b3261e',  // money going out, and errors
      },
      fontFamily: {
        sans: ['"Libre Franklin"', '"Franklin Gothic Medium"', 'Arial', 'sans-serif'],
      },
      maxWidth: {
        page: '64rem',
        text: '38rem',
      },
    },
  },
  plugins: [],
};
