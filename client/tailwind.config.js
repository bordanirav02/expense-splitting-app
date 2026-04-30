/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      colors: {
        bg: '#F7F8FC',
        surface: '#FFFFFF',
        'surface-2': '#F0F2F9',
        border: '#E4E7F0',
        primary: {
          DEFAULT: '#5B6AF5',
          hover: '#4A59E0',
          light: '#EEF0FE',
        },
        success: '#22C55E',
        danger: '#EF4444',
        warning: '#F59E0B',
        't1': '#111827',
        't2': '#6B7280',
        't3': '#9CA3AF',
      },
      borderRadius: {
        DEFAULT: '10px',
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '18px',
        '2xl': '24px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
        modal: '0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.08)',
        sm: '0 1px 3px rgba(0,0,0,0.06)',
      },
      transitionDuration: {
        DEFAULT: '150ms',
      },
    },
  },
  plugins: [],
}
