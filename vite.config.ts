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
    minify: 'esbuild',
    cssCodeSplit: true,
    modulePreload: { polyfill: false },
    // Enterprise: keep the bundle auditable — anything large gets its own chunk.
    chunkSizeWarningLimit: 300,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Vendor chunks — stable names for long-term caching
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'vendor-react'
            }
            if (id.includes('lucide-react')) return 'vendor-lucide'
            if (id.includes('framer-motion')) return 'vendor-motion'
            if (id.includes('@tanstack/react-query') || id.includes('axios')) return 'vendor-data'
            if (id.includes('zod')) return 'vendor-zod'
            if (id.includes('react-hook-form') || id.includes('@hookform')) return 'vendor-form'
            if (id.includes('zustand')) return 'vendor-zustand'
            if (id.includes('tailwind-merge') || id.includes('clsx') || id.includes('class-variance-authority')) return 'vendor-utils'
            return 'vendor-misc'
          }
        },
        // Stable chunk filenames for caching
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
  },
  // Optimize deps for faster dev startup
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
    exclude: ['lucide-react', 'framer-motion'],
  },
})
