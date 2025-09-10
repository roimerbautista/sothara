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
          light: '#bae6fd', // sky-200
          DEFAULT: '#0284c7', // sky-600
          dark: '#0369a1', // sky-700
        },
        secondary: {
          light: '#a5f3fc', // cyan-200
          DEFAULT: '#06b6d4', // cyan-600
          dark: '#0891b2', // cyan-700
        },
        text: {
          light: '#f8fafc', // slate-50
          dark: '#1e293b', // slate-800
        },
      },
      keyframes: {
        float: {
          '0%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-15px)' },
          '100%': { transform: 'translateY(0px)' },
        },
        'float-astronaut': {
          '0%': { transform: 'translate(0, 0)' },
          '50%': { transform: 'translate(20px, -20px)' },
          '100%': { transform: 'translate(0, 0)' },
        },
      },
      animation: {
        float: 'float 3s ease-in-out infinite',
        'float-astronaut': 'float-astronaut 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
