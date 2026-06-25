import type { Config } from 'tailwindcss';

/**
 * Tailwind is used only for layout and spacing primitives. All colour comes from
 * CSS variables (see globals.css) so the calm palette lives in one place and the
 * design can age without a refactor.
 */
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
