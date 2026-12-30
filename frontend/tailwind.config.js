/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        white: '#FFFDFB',
        blush: {
          50: '#FFFDFB',
          100: '#F8E7E9',
          200: '#F1D4D8',
          300: '#E5BDC1',
          400: '#D9A5A8',
          500: '#A65F6C',
        },
        rosegold: {
          DEFAULT: '#A65F6C',
          light: '#D9A5A8',
          gold: '#D4AF72',
          dark: '#9A7538',
        },
        gold: {
          DEFAULT: '#D4AF72',
          light: '#E5CC9A',
          dark: '#9A7538',
        },
        cream: '#F8E7E9',
        cocoa: {
          DEFAULT: '#7B263A',
          light: '#8F4C5D',
          muted: '#8C5B69',
        },
      },
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(123, 38, 58, 0.08)',
        card: '0 4px 20px rgba(123, 38, 58, 0.06)',
        glow: '0 12px 40px rgba(212, 175, 114, 0.28)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(-12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        'slide-in': 'slide-in 0.4s ease-out both',
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
};
