import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import checker from 'vite-plugin-checker'
import { defineConfig } from 'vite'

// ESM-safe dirname (package.json sets "type": "module").
const dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Runs `tsc --noEmit` in a worker and overlays errors in the dev UI —
    // zero blocking of HMR, catches type regressions instantly.
    checker({ typescript: true, overlay: true }),
  ],
  resolve: {
    alias: { '@': path.resolve(dirname, 'src') },
  },
  server: {
    port: 3000,
    // Dev-time security headers; replicate via your hosting layer in prod.
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    },
    proxy: {
      // Optional: lets the dev server forward API calls so CORS never
      // blocks local development.
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, ''),
      },
    },
  },
  build: {
    outDir: 'dist',
    target: 'es2022',
    sourcemap: false,
    // Enterprise: keep the bundle auditable — anything large gets its own chunk.
    chunkSizeWarningLimit: 400,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          data: ['@tanstack/react-query', 'axios'],
          motion: ['framer-motion'],
        },
      },
    },
  },
})
