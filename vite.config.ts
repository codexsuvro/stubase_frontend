import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import checker from 'vite-plugin-checker'
import { defineConfig, loadEnv } from 'vite'

// ESM-safe dirname (package.json sets "type": "module").
const dirname = path.dirname(fileURLToPath(import.meta.url))

// Modulepreload injection plugin for critical vendor chunks
function modulePreloadPlugin() {
  let chunkNames: Record<string, string> = {}
  return {
    name: 'module-preload',
    apply: 'build',
    generateBundle(options, bundle) {
      // Collect chunk file names (just the filename, not the full path)
      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (chunk.type === 'chunk') {
          const name = chunk.name || fileName.replace(/\.[^.]+$/, '')
          chunkNames[name] = fileName
        }
      }
    },
    transformIndexHtml(html) {
      const react = chunkNames['vendor-react'] || 'vendor-react-[hash].js'
      const reactDom = chunkNames['vendor-react-dom'] || 'vendor-react-dom-[hash].js'
      const router = chunkNames['vendor-router'] || 'vendor-router-[hash].js'
      const zod = chunkNames['vendor-zod'] || 'vendor-zod-[hash].js'
      const form = chunkNames['vendor-form'] || 'vendor-form-[hash].js'
      // Also preload the lazy form chunks
      const loginForm = chunkNames['login-form'] || 'login-form-[hash].js'
      const forgotForm = chunkNames['forgot-password-form'] || 'forgot-password-form-[hash].js'
      const resetForm = chunkNames['reset-password-form'] || 'reset-password-form-[hash].js'
      return html.replace(
        '</head>',
        `  <!-- Preload critical vendor chunks for auth pages -->
  <link rel="modulepreload" crossorigin href="${react}" fetchpriority="high" />
  <link rel="modulepreload" crossorigin href="${reactDom}" fetchpriority="high" />
  <link rel="modulepreload" crossorigin href="${router}" fetchpriority="high" />
  <link rel="modulepreload" crossorigin href="${zod}" fetchpriority="high" />
  <link rel="modulepreload" crossorigin href="${form}" fetchpriority="high" />
  <!-- Preload lazy form chunks so they're ready when needed -->
  <link rel="modulepreload" crossorigin href="${loginForm}" />
  <link rel="modulepreload" crossorigin href="${forgotForm}" />
  <link rel="modulepreload" crossorigin href="${resetForm}" />
</head>`
      )
    },
  }
}

// Dev-only SEO plugin: serves permissive robots.txt/sitemap.xml in dev,
// excluded from production build so backend serves correct ones.
function devSeoPlugin() {
  return {
    name: 'dev-seo',
    apply: 'serve', // Only in dev server
    configureServer(server) {
      server.middlewares.use('/robots.txt', (req, res) => {
        res.setHeader('Content-Type', 'text/plain')
        res.end(`# Development robots.txt - allows all crawling for Lighthouse/dev testing
# In production, the backend serves the correct robots.txt based on FLASK_DEBUG
User-agent: *
Allow: /

Sitemap: http://localhost:3000/sitemap.xml`)
      })
      server.middlewares.use('/sitemap.xml', (req, res) => {
        res.setHeader('Content-Type', 'application/xml')
        res.end(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>http://localhost:3000/</loc>
    <lastmod>2026-12-31</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>http://localhost:3000/login</loc>
    <lastmod>2026-12-31</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
</urlset>`)
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // Load env to check if we're in dev
  const env = loadEnv(mode, process.cwd(), '')
  const isDev = mode === 'development'

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Runs `tsc --noEmit` in a worker and overlays errors in the dev UI —
      // zero blocking of HMR, catches type regressions instantly.
      checker({ typescript: true, overlay: true }),
      // Modulepreload injection for production builds
      modulePreloadPlugin(),
      // Dev-only SEO plugin
      isDev && devSeoPlugin(),
    ].filter(Boolean),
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
              // Split react and react-dom into separate chunks to reduce initial bundle
              // Split react into granular chunks to reduce main-thread blocking
              if (id.includes('react-dom/client')) {
                return 'vendor-react-dom-client'
              }
              if (id.includes('react-dom')) {
                return 'vendor-react-dom'
              }
              if (id.includes('react/jsx-runtime')) {
                return 'vendor-jsx-runtime'
              }
              if (id.includes('react/jsx-dev-runtime')) {
                return 'vendor-jsx-dev-runtime'
              }
              if (id.includes('react') && !id.includes('react-router') && !id.includes('react-dom') && !id.includes('jsx-runtime')) {
                return 'vendor-react'
              }
              if (id.includes('react-router')) return 'vendor-router'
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
      include: [
        'react',
        'react-dom',
        'react-router-dom',
        'zod',
        'react-hook-form',
        '@hookform/resolvers/zod',
      ],
      exclude: ['lucide-react', 'framer-motion'],
    },
  }
})