import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/modules/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Lexend"', 'system-ui', 'sans-serif'],
        body: ['"Lexend"', 'system-ui', 'sans-serif'],
        sans: ['"Lexend"', 'system-ui', 'sans-serif'],
        serif: ['"Lexend"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        brand: {
          DEFAULT: '#1D3557',
          hover: '#162A47',
          50: '#EAEFF6',
          alt: '#28466E',
        },
        slate2: {
          DEFAULT: '#3B5F8A',
          50: '#EEF3F9',
          alt: '#4A6FA5',
        },
        sand: {
          DEFAULT: '#F7F4EC',
          2: '#E4DAC6',
        },
        ink: '#1E293B',
        muted: '#566074',
        line: '#E2E6EC',
        soft: '#F8FAFC',
        ok: {
          DEFAULT: '#18794E',
          50: '#E5F3EC',
        },
        bad: {
          DEFAULT: '#B42318',
          50: '#FBEAE8',
        },
        warn: {
          DEFAULT: '#8A5A00',
          50: '#FFF4DB',
        },
      },
      borderRadius: {
        button: '4px',
        input: '4px',
        card: '8px',
        sheet: '8px',
      },
      boxShadow: {
        subtle: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
        featured: '0 4px 6px -1px rgba(29, 53, 87, 0.08), 0 2px 4px -2px rgba(29, 53, 87, 0.05)',
      },
    },
  },
  plugins: [],
};

export default config;
