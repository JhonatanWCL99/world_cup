import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        teamA: '#1a5f2e',
        teamB: '#c0392b',
      },
    },
  },
  plugins: [],
}

export default config
