/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#fbfaf5',
        paper: '#ffffff',
        charcoal: '#1a1a18',
        graphite: '#2d2d29',
        stone: '#7a7a74',
        sage: '#8a9a88',
        terracotta: '#b5563a',
        muted: '#e7e5df',
        border: '#d9d6cc',
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
    },
  },
  plugins: [],
}
