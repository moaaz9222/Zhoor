import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        forest: '#144D35',
        leaf: '#6CB83A',
        sage: '#B5D888',
        mint: '#EAF5E4',
        slate: '#1B2E24',
      },
    },
  },
  plugins: [],
}
export default config
