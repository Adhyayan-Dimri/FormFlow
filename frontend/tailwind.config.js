export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0a0a0f',
          900: '#111118',
          800: '#1a1a24',
          700: '#252533',
          600: '#33334a',
          400: '#6b6b8f',
          200: '#a0a0c0',
          100: '#d0d0e8',
          50:  '#f0f0f8',
        },
        accent: {
          DEFAULT: '#7c6af7',
          light:   '#a594fc',
          dark:    '#5847d4',
        },
      },
      boxShadow: {
        'glow-sm': '0 0 12px rgba(124,106,247,0.3)',
        'glow':    '0 0 24px rgba(124,106,247,0.4)',
      },
    },
  },
  plugins: [],
}