import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      // index.html = l'app ; poc-2d.html = POC de rendu 2.5D (comparaison avec la 3D)
      input: { main: 'index.html', poc2d: 'poc-2d.html' },
    },
  },
})
