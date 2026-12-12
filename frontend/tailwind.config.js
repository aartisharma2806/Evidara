/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        border: '#E6EBE8',
        input: '#D7E0DC',
        ring: '#347F76',
        background: '#F7F9F8',
        foreground: '#202C35',
        primary: {
          DEFAULT: '#347F76',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#EFF4F2',
          foreground: '#202C35',
        },
        destructive: {
          DEFAULT: '#B91C1C',
          foreground: '#FFFFFF',
        },
        muted: {
          DEFAULT: '#EFF3F1',
          foreground: '#718096',
        },
        accent: {
          DEFAULT: '#E8F2EF',
          foreground: '#245B55',
        },
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#202C35',
        },
        navy: {
          950: '#162027',
          900: '#202C35',
          800: '#2E3D49',
          700: '#4A5968',
        },
        teal: {
          50: '#E8F2EF',
          100: '#D3E7E1',
          600: '#347F76',
          700: '#2B6B63',
          800: '#225650',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: [
          'Inter',
          'Segoe UI',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};
