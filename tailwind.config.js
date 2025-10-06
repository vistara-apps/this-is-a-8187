/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg': 'hsl(222, 47%, 11%)',
        'surface': 'hsl(222, 39%, 15%)',
        'surface-hover': 'hsl(222, 39%, 18%)',
        'border': 'hsl(222, 24%, 25%)',
        'text': 'hsl(210, 40%, 98%)',
        'text-muted': 'hsl(215, 20%, 65%)',
        'primary': 'hsl(142, 76%, 36%)',
        'primary-hover': 'hsl(142, 76%, 42%)',
        'accent': 'hsl(47, 100%, 50%)',
        'danger': 'hsl(0, 84%, 60%)',
        'success': 'hsl(142, 76%, 36%)',
        'eliminated': 'hsl(0, 0%, 45%)',
      },
      fontFamily: {
        'mono': ['JetBrains Mono', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'card': '0 8px 24px hsla(222, 47%, 5%, 0.4)',
        'card-hover': '0 12px 32px hsla(222, 47%, 5%, 0.5)',
        'glow': '0 0 24px hsla(142, 76%, 36%, 0.3)',
        'glow-accent': '0 0 16px hsla(47, 100%, 50%, 0.4)',
      },
      animation: {
        'pulse-glow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shake': 'shake 0.4s ease-in-out',
        'fade-out': 'fadeOut 0.6s ease-in-out forwards',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-2px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(2px)' },
        },
        fadeOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0.3' },
        }
      }
    },
  },
  plugins: [],
}