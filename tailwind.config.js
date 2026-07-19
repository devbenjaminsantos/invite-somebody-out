/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17211d',
        moss: {
          50: '#f1f7f3',
          100: '#deece3',
          500: '#3f7458',
          600: '#315e47',
          700: '#284b3a',
          900: '#1e352a',
        },
        sand: '#f7f4ed',
        apricot: '#df8b5b',
      },
      boxShadow: {
        card: '0 20px 55px -30px rgba(30, 53, 42, 0.35)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Lora', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
