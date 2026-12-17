/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        solar: {
          bg: '#080D18',
          sidebar: '#0D1422',
          card: '#111B2B',
          secondary: '#172235',
          amber: '#F5B942',
          blue: '#38BDF8',
          success: '#22C55E',
          warning: '#F59E0B',
          danger: '#EF4444',
          text: '#F8FAFC',
          muted: '#94A3B8',
          border: 'rgba(148, 163, 184, 0.15)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        panel: '0 10px 30px -10px rgba(2, 6, 23, 0.65)',
        glow: '0 0 24px -6px rgba(245, 185, 66, 0.25)',
      },
    },
  },
  plugins: [],
}
