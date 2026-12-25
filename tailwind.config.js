/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F6F9FA',
        band: '#EAF4F7',
        surf: '#FFFFFF',
        line: '#DCE8EE',
        ink: '#0B1F2E',
        mut: '#475B6B',
        acc: '#0891B2',
        violeta: '#4F2D9E',
        night: {
          bg: '#0B141D',
          band: '#101D29',
          surf: '#142331',
          line: '#223547',
          ink: '#F1F7FA',
          mut: '#8FA6B6',
          acc: '#22D3EE',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
