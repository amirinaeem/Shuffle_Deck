import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Use a relative base so it works on any GitHub Pages path without edits
export default defineConfig({
  plugins: [react()],
  base: './'
})
