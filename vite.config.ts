import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './', // works at a domain root and under a GitHub Pages sub-path
  plugins: [react()],
  build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
})
