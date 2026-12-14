import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub User Site (s97physics.github.io) is served from the domain root
  base: '/',
  plugins: [react()],
})
