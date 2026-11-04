/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cinema: {
          950: '#0a0c10',
          900: '#11151c',
          850: '#171d26',
          800: '#212936',
          700: '#323d4f',
          gold: '#e5a93c',
          amber: '#f59e0b',
          crimson: '#e11d48',
          slate: '#94a3b8',
        }
      },
      fontFamily: {
        sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'Roboto', 'sans-serif'],
        serif: ['Nanum Myeongjo', 'Batang', 'Georgia', 'serif'],
        mono: ['Fira Code', 'Courier New', 'monospace']
      },
      boxShadow: {
        'film': '0 20px 50px -10px rgba(0, 0, 0, 0.7)',
        'dialogue': '0 8px 32px 0 rgba(0, 0, 0, 0.6)'
      }
    },
  },
  plugins: [],
}
