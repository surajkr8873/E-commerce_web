import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#080808',
          soft: '#0D0D0D',
          card: '#151515',
          elevate: '#1C1C1C',
          line: '#292929',
        },
        gold: {
          DEFAULT: '#D6B46A',
          soft: '#E8D5A8',
          dim: '#8C7440',
        },
        muted: '#A1A1A1',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
      letterSpacing: {
        luxe: '0.18em',
      },
      boxShadow: {
        gold: '0 12px 40px -16px rgba(214,180,106,0.35)',
        card: '0 24px 60px -30px rgba(0,0,0,0.9)',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.8s infinite',
        'fade-up': 'fadeUp 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
