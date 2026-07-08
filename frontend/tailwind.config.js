/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'neon-cyan': '#00e7ff',
        'neon-violet': '#7c3aed',
        'neon-pink': '#ff005c',
        brand: {
          bg: '#020617',
          surface: '#0f172a',
          card: 'rgba(15,23,42,0.6)',
        }
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'neon-cyan': '0 0 20px rgba(0,231,255,0.3)',
        'neon-violet': '0 0 20px rgba(124,58,237,0.3)',
        'neon-pink': '0 0 20px rgba(255,0,92,0.3)',
        'glass': '0 8px 32px 0 rgba(0,0,0,0.4)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
