/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        govnavy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#627d98',
          500: '#486581',
          600: '#334e68',
          700: '#243b53',
          800: '#1e3a5f', // Primary Gov Navy
          900: '#102a43',
          950: '#0b1d30',
        },
        govemblem: {
          gold: '#c59b27',
          blue: '#0b4f8a',
          saffron: '#ff9933',
          green: '#138808'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 8px -1px rgba(0, 0, 0, 0.06), 0 1px 4px -1px rgba(0, 0, 0, 0.04)',
        'card-hover': '0 10px 25px -3px rgba(30, 58, 95, 0.12), 0 4px 6px -2px rgba(30, 58, 95, 0.05)',
      }
    },
  },
  plugins: [],
}
