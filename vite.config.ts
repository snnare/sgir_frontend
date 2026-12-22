import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom)/ },
            { name: 'mui-icons', test: /node_modules[\\/]@mui[\\/]icons-material/ },
            { name: 'mui-vendor', test: /node_modules[\\/](@mui|@emotion)/ },
            { name: 'forms-vendor', test: /node_modules[\\/](react-hook-form|@hookform|zod|axios|zustand)/ },
          ],
        },
      },
    },
  },
  server: {
    host: '0.0.0.0', // Escuchar en todas las interfaces de red
    allowedHosts: true, // Permitir conexiones desde cualquier IP/Host
    cors: true, // Habilitar CORS para permitir peticiones desde la red
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
