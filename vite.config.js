import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En développement, /api et /uploads sont redirigés vers le backend Flask (gethouse).
const API_TARGET = process.env.VITE_API_TARGET || 'http://localhost:5000'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // écoute sur toutes les interfaces (accès depuis le Wi-Fi local)
    port: 5190,
    open: false,
    proxy: {
      '/api': { target: API_TARGET, changeOrigin: true },
      '/uploads': { target: API_TARGET, changeOrigin: true },
    },
  },
})
