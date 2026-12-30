import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the built site works both locally and under https://veerasatyam.github.io/ForYou/
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
  },
})
