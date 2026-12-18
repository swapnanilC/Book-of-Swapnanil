/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cinzel"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        serif: ['"EB Garamond"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        parchment: '#f3e7cf',
        leather: '#2b1912',
        gold: {
          DEFAULT: '#c9a257',
          light: '#e5c687',
          dim: '#8c6d36',
        },
        mahogany: '#180f0c',
      },
    },
  },
  plugins: [],
};
