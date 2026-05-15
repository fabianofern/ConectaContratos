/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#2563eb', hover: '#1d4ed8' },
        secondary: '#64748b',
        success: '#10b981',
        danger: '#ef4444',
        'bg-app': '#f8fafc',
        'bg-card': '#ffffff',
        'text-main': '#1e293b',
        'text-muted': '#64748b',
        border: '#e2e8f0',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
