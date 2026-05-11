/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'game-bg': '#0a1628',
        'board-bg': '#0f2614',
        'neon-cyan': '#00ffff',
        'neon-gold': '#ffd700',
        'neon-green': '#00ff88',
        'property-yellow': '#fbbf24',
        'property-orange': '#f97316',
        'property-red': '#ef4444',
        'property-blue': '#3b82f6',
        'property-green': '#22c55e',
        'property-purple': '#a855f7',
      },
      fontFamily: {
        'mono': ['Courier New', 'monospace'],
        'game': ['Georgia', 'serif'],
      },
      boxShadow: {
        'neon': '0 0 10px rgba(0, 255, 255, 0.5)',
        'neon-gold': '0 0 10px rgba(255, 215, 0, 0.5)',
        'neon-green': '0 0 10px rgba(0, 255, 136, 0.5)',
      },
      animation: {
        'pulse-neon': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 3s linear infinite',
        'bounce-subtle': 'bounce 2s infinite',
      }
    },
  },
  plugins: [],
}

