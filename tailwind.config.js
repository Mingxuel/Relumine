/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg0: '#0E1116',
        bg1: '#151A21',
        bg2: '#1C232C',
        bg3: '#242E39',
        line: '#2A3340',
        lineSoft: '#202934',
        t1: '#E8ECF2',
        t2: '#98A3B3',
        t3: '#5F6C7D',
        accent: '#F0B35A',
        accentDim: '#3A2E1A',
        info: '#6FA8FF',
        success: '#4FC08D',
        warning: '#E7B450',
        danger: '#E56464',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', 'sans-serif'],
        mono: ['JetBrains Mono', 'Cascadia Mono', 'Consolas', 'monospace'],
      },
      boxShadow: {
        panel: '0 18px 50px rgba(0, 0, 0, 0.45)',
        card: '0 8px 24px rgba(0, 0, 0, 0.28)',
      },
    },
  },
  plugins: [],
};
