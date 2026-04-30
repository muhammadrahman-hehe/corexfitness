/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream:  { DEFAULT: '#F7F1E6', dark: '#EEE4CE' },
        pashm:  { DEFAULT: '#1A3D2B', light: '#2D6A4A', muted: '#5C7A67' },
        gold:   { DEFAULT: '#C9A840', light: '#E0C060', pale: '#F5EAB8', dark: '#9C7E1A' },
        forest: { DEFAULT: '#1A3D2B', mid: '#2D6A4A', pale: '#D4E8DC' },
      },
      fontFamily: {
        serif:  ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans:   ['"DM Sans"', 'system-ui', 'sans-serif'],
        display:['"Cormorant"', 'Georgia', 'serif'],
      },
      letterSpacing: { luxury: '0.2em', widest: '0.3em' },
      boxShadow: {
        'luxury': '0 4px 24px rgba(26, 61, 43, 0.12), 0 1px 4px rgba(26, 61, 43, 0.08)',
        'gold':   '0 4px 24px rgba(201, 168, 64, 0.25), 0 1px 4px rgba(201, 168, 64, 0.15)',
      },
      keyframes: {
        marquee:     { '0%': { transform: 'translateX(0%)' }, '100%': { transform: 'translateX(-50%)' } },
        fadeUp:      { '0%': { opacity: '0', transform: 'translateY(20px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        shimmerMove: { '0%': { backgroundPosition: '-200% center' }, '100%': { backgroundPosition: '200% center' } },
        floatUp:     { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-8px)' } },
        carouselSlide: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
      },
      animation: {
        marquee:       'marquee 32s linear infinite',
        fadeUp:        'fadeUp 0.6s ease forwards',
        shimmerMove:   'shimmerMove 3s ease infinite',
        floatUp:       'floatUp 4s ease-in-out infinite',
        carouselSlide: 'carouselSlide 20s linear infinite',
      },
    },
  },
  plugins: [],
};
