import type { Config } from 'tailwindcss';
export default {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--bg) / <alpha-value>)', surface: 'rgb(var(--surface) / <alpha-value>)', raised: 'rgb(var(--raised) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)', ink: 'rgb(var(--ink) / <alpha-value>)', mute: 'rgb(var(--mute) / <alpha-value>)',
        volt: 'rgb(var(--volt) / <alpha-value>)', plasma: 'rgb(var(--plasma) / <alpha-value>)', ok: '#22c993', bad: '#ff5470', warn: '#ffb020', review: '#8b5cf6',
      },
      fontFamily: { display: ['"Space Grotesk"', 'Inter', 'sans-serif'], sans: ['Inter', 'system-ui', 'sans-serif'], mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'] },
      borderRadius: { '2xl': '1.25rem', '3xl': '1.75rem' },
      keyframes: { rise: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'none' } }, pop: { '0%': { transform: 'scale(.6)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } } },
      animation: { rise: 'rise .5s ease both', pop: 'pop .35s cubic-bezier(.2,1.4,.4,1) both' },
    },
  },
  plugins: [],
} satisfies Config;
