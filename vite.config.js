import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/ayutrace/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: {
          // Split vendor libraries into separate chunks
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'charts': ['recharts', 'd3-scale', 'd3-shape', 'd3-array'],
          'ui-vendor': ['lucide-react', 'clsx']
        }
      }
    },
    chunkSizeWarningLimit: 500
  },
})
