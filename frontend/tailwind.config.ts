import type { Config } from 'tailwindcss';

// Token desain diambil dari prototipe (Prototyping/.../design-system.html, Bab 2.7).
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        magenta: { DEFAULT: '#B3184F', dark: '#7F0E38', light: '#E36D93', 50: '#FDF2F6', 100: '#FBE6ED', 200: '#F6CCD9', 900: '#4D0820' },
        sun: { DEFAULT: '#FFC53D', light: '#FFF0C7', dark: '#E5A61E' },
        coral: { DEFAULT: '#BC3F1A', light: '#FCEBE6' },
        cream: { DEFAULT: '#FBF6F1', light: '#FDFBF9', dark: '#F3E9E0' },
        ink: { DEFAULT: '#2B1220', light: '#543647', muted: '#7C5C6F' },
        line: { DEFAULT: '#F0DCE4', dark: '#E2C4D1' },
      },
      fontFamily: {
        display: ['var(--font-baloo)', 'sans-serif'],
        body: ['var(--font-jakarta)', 'sans-serif'],
        mono: ['var(--font-space-mono)', 'monospace'],
      },
      boxShadow: {
        card: '0 4px 16px -2px rgba(43, 18, 32, 0.05)',
        soft: '0 4px 12px -2px rgba(179, 24, 79, 0.06)',
      },
    },
  },
  plugins: [],
};

export default config;
