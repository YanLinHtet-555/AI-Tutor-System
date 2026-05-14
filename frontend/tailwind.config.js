/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        slate: {
          950: '#0f172a',
          900: '#1e293b',
          800: '#334155',
          700: '#475569',
          600: '#64748b',
          500: '#94a3b8',
          400: '#cbd5e1',
          300: '#e2e8f0',
          200: '#f1f5f9',
          100: '#f7f8fc',
          50:  '#f0f2f7',
        },
      },
      animation: {
        'slide-up':     'slide-up 0.4s cubic-bezier(0.25,0.46,0.45,0.94) both',
        'fade-in':      'fade-in 0.35s ease both',
        'scale-in':     'scale-in 0.35s cubic-bezier(0.25,0.46,0.45,0.94) both',
        'slide-right':  'slide-right 0.3s ease both',
        'pulse-subtle': 'pulse-subtle 2.5s ease-in-out infinite',
        'float':        'float-gentle 4s ease-in-out infinite',
        'spin-slow':    'spin-slow 20s linear infinite',
        'border-shine': 'border-shine 3s ease-in-out infinite',
        'shimmer':      'shimmer 2s infinite',
      },
      keyframes: {
        'slide-up':     { from: { opacity:'0', transform:'translateY(18px)' }, to: { opacity:'1', transform:'translateY(0)' } },
        'fade-in':      { from: { opacity:'0' }, to: { opacity:'1' } },
        'scale-in':     { from: { opacity:'0', transform:'scale(0.96)' }, to: { opacity:'1', transform:'scale(1)' } },
        'slide-right':  { from: { opacity:'0', transform:'translateX(-10px)' }, to: { opacity:'1', transform:'translateX(0)' } },
        'pulse-subtle': { '0%,100%': { opacity:'0.5' }, '50%': { opacity:'1' } },
        'float-gentle': { '0%,100%': { transform:'translateY(0)' }, '50%': { transform:'translateY(-6px)' } },
        'spin-slow':    { from: { transform:'rotate(0deg)' }, to: { transform:'rotate(360deg)' } },
        'border-shine': { '0%,100%': { borderColor:'rgba(15,23,42,0.12)' }, '50%': { borderColor:'rgba(71,85,105,0.35)' } },
        'shimmer':      { '0%': { backgroundPosition:'-200% 0' }, '100%': { backgroundPosition:'200% 0' } },
      },
      boxShadow: {
        'card':    '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)',
        'card-lg': '0 4px 20px rgba(0,0,0,0.09), 0 1px 3px rgba(0,0,0,0.05)',
        'silver':  '0 0 20px rgba(71,85,105,0.15)',
        'lift':    '0 10px 30px rgba(0,0,0,0.12)',
        '3d':      '0 20px 50px rgba(0,0,0,0.14), 0 0 0 1px rgba(15,23,42,0.1)',
      },
    },
  },
  plugins: [],
}
