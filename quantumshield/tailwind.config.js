/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--color-bg) / <alpha-value>)',
        card: 'rgb(var(--color-card) / <alpha-value>)',
        primary: '#2563EB',
        success: '#22C55E',
        warning: '#FACC15',
        critical: '#EF4444',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 25px -5px rgba(37, 99, 235, 0.45)',
        'glow-red': '0 0 25px -5px rgba(239, 68, 68, 0.55)',
        'glow-green': '0 0 25px -5px rgba(34, 197, 94, 0.45)',
      },
      backdropBlur: {
        xs: '2px',
      },
      keyframes: {
        scan: {
          '0%': { backgroundPosition: '0% 0%' },
          '100%': { backgroundPosition: '0% 100%' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.5 },
        },
        marquee: {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-50%)' },
        },
      },
      animation: {
        scan: 'scan 3s linear infinite',
        pulseGlow: 'pulseGlow 2s ease-in-out infinite',
        marquee: 'marquee 12s linear infinite',
      },
    },
  },
  plugins: [],
}
