import { copyFileSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages trả về 404.html cho đường dẫn không có file thật (/login, /admin…).
// Chép index.html thành 404.html để React Router tự xử lý các đường dẫn đó.
const githubPages404 = {
  name: 'github-pages-404',
  apply: 'build',
  writeBundle({ dir }) {
    copyFileSync(join(dir, 'index.html'), join(dir, '404.html'))
  },
}

// https://vite.dev/config/
export default defineConfig({
  // GitHub User Site (s97physics.github.io) is served from the domain root
  base: '/',
  plugins: [react(), githubPages404],
})
