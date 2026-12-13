/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        uber: {
          black: '#000000',
          green: '#06C167',
        },
      },
    },
  },
  plugins: [],
};
