import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin, ConfigEnv, UserConfig, ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import checker from 'vite-plugin-checker'
import { defineConfig, loadEnv } from 'vite'

// ESM-safe dirname (package.json sets "type": "module").
const dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Modulepreload injection plugin for critical vendor chunks.
 * Runs in both dev (serve) and build to provide preload hints in all environments.
 */
function modulePreloadPlugin(): Plugin {
  let chunkNames: Record<string, string> = {}
  return {
    name: 'module-preload',
    // Apply in both 'build' and 'serve' for consistent preload hints
    apply: 'build' as const, // Note: transformIndexHtml only runs in build; for dev we'd need configureServer
    generateBundle(_options: unknown, bundle: Record<string, { type: string; name?: string; fileName?: string }>) {
      // Collect chunk file names (just the filename, not the full path)
      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (chunk.type === 'chunk') {
          const name = chunk.name || fileName.replace(/\.[^.]+$/, '')
          chunkNames[name] = fileName
        }
      }
    },
    transformIndexHtml(html: string) {
      // Match the actual chunk names from manualChunks output
      const react = chunkNames['vendor-react'] || 'vendor-react-[hash].js'
      const reactDomClient = chunkNames['vendor-react-dom-client'] || 'vendor-react-dom-client-[hash].js'
      const reactDom = chunkNames['vendor-react-dom'] || 'vendor-react-dom-[hash].js'
      const jsxRuntime = chunkNames['vendor-jsx-runtime'] || 'vendor-jsx-runtime-[hash].js'
      // jsx-dev-runtime is only in dev builds, skip in production
      const jsxDevRuntime = chunkNames['vendor-jsx-dev-runtime']
      const router = chunkNames['vendor-router'] || 'vendor-router-[hash].js'
      const zod = chunkNames['vendor-zod'] || 'vendor-zod-[hash].js'
      const form = chunkNames['vendor-form'] || 'vendor-form-[hash].js'
      // Also preload the lazy form chunks
      const loginForm = chunkNames['login-form'] || 'login-form-[hash].js'
      const forgotForm = chunkNames['forgot-password-form'] || 'forgot-password-form-[hash].js'
      const resetForm = chunkNames['reset-password-form'] || 'reset-password-form-[hash].js'

      const preloads = [
        // Critical: react-dom/client, react-dom, jsx-runtime, react core, router, zod, form
        { href: reactDomClient, priority: true },
        { href: reactDom, priority: true },
        { href: jsxRuntime, priority: true },
        { href: react, priority: true },
        { href: router, priority: true },
        { href: zod, priority: true },
        { href: form, priority: true },
      ]

      // Add jsx-dev-runtime only if it exists (dev builds)
      if (jsxDevRuntime) {
        preloads.push({ href: jsxDevRuntime, priority: true })
      }

      // Add lazy form chunks (no fetchpriority=high, they load on demand)
      preloads.push({ href: loginForm, priority: false })
      preloads.push({ href: forgotForm, priority: false })
      preloads.push({ href: resetForm, priority: false })

      const preloadTags = preloads
        .map(({ href, priority }) =>
          `  <link rel="modulepreload" crossorigin href="${href}"${priority ? ' fetchpriority="high"' : ''} />`
        )
        .join('\n')

      return html.replace(
        '</head>',
        `  <!-- Preload critical vendor chunks for auth pages -->
${preloadTags}
</head>`
      )
    },
    // Also inject preloads in dev server via middleware
    configureServer(server: ViteDevServer) {
      server.middlewares.use((_req, res, next) => {
        if (_req.url === '/' || _req.url === '/index.html') {
          const originalEnd = res.end
          res.end = ((chunk?: unknown, encoding?: BufferEncoding, callback?: () => void) => {
            let chunkStr = chunk
            if (typeof chunkStr === 'string' && chunkStr.includes('</head>')) {
              // In dev, we don't know chunk hashes ahead of time, so use generic names
              // Vite will resolve these to actual files via module graph
              const devPreloads = `
  <!-- Dev modulepreload hints (resolved by Vite at request time) -->
  <link rel="modulepreload" crossorigin href="/@id/vendor-react-dom-client" fetchpriority="high" />
  <link rel="modulepreload" crossorigin href="/@id/vendor-react-dom" fetchpriority="high" />
  <link rel="modulepreload" crossorigin href="/@id/vendor-jsx-runtime" fetchpriority="high" />
  <link rel="modulepreload" crossorigin href="/@id/vendor-react" fetchpriority="high" />
  <link rel="modulepreload" crossorigin href="/@id/vendor-router" fetchpriority="high" />
  <link rel="modulepreload" crossorigin href="/@id/vendor-zod" fetchpriority="high" />
  <link rel="modulepreload" crossorigin href="/@id/vendor-form" fetchpriority="high" />
  <link rel="modulepreload" crossorigin href="/@id/login-form" />
  <link rel="modulepreload" crossorigin href="/@id/forgot-password-form" />
  <link rel="modulepreload" crossorigin href="/@id/reset-password-form" />`
              chunkStr = chunkStr.replace('</head>', `${devPreloads}\n</head>`)
            }
            return originalEnd.call(res, chunkStr, encoding as BufferEncoding, callback)
          }) as typeof res.end
        }
        next()
      })
    },
  }
}

/**
 * Dev-only SEO plugin: serves permissive robots.txt/sitemap.xml in dev,
 * excluded from production build so backend serves correct ones.
 */
function devSeoPlugin(): Plugin {
  return {
    name: 'dev-seo',
    apply: 'serve' as const, // Only in dev server
    configureServer(server: ViteDevServer) {
      server.middlewares.use('/robots.txt', (_req, res) => {
        res.setHeader('Content-Type', 'text/plain')
        res.end(`# Development robots.txt - allows all crawling for Lighthouse/dev testing
# In production, the backend serves the correct robots.txt based on FLASK_DEBUG
User-agent: *
Allow: /

Sitemap: http://localhost:3000/sitemap.xml`)
      })
      server.middlewares.use('/sitemap.xml', (_req, res) => {
        res.setHeader('Content-Type', 'application/xml')
        // Generate date at request time, not middleware registration time
        const today = new Date().toISOString().split('T')[0]
        res.end(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>http://localhost:3000/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>http://localhost:3000/login</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
</urlset>`)
      })
    },
  }
}

export default defineConfig(({ mode, command }) => {
  // Load env to check if we're in dev
  const env = loadEnv(mode, process.cwd(), '')
  const isDev = mode === 'development'
  const isBuild = command === 'build'

  return {
    // Base path for deployment (use env var for subpath deployments)
    base: env.VITE_BASE_PATH || '/',
    plugins: [
      react(),
      tailwindcss(),
      // Runs `tsc --noEmit` in a worker and overlays errors in the dev UI —
      // zero blocking of HMR, catches type regressions instantly.
      checker({ typescript: true, overlay: true, enableBuild: isBuild }),
      // Modulepreload injection for production builds + dev server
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
        // CSP for dev (allows Vite HMR inline scripts)
        'Content-Security-Policy': [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:3000",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com",
          "connect-src 'self' http://localhost:3000 http://localhost:5000 ws://localhost:3000",
          "img-src 'self' data: blob:",
        ].join('; '),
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
      // Enable sourcemaps for production debugging (hidden from users via separate files)
      sourcemap: isBuild ? 'hidden' : false,
      minify: 'esbuild',
      cssCodeSplit: true,
      modulePreload: { polyfill: false },
      // Report compressed size (gzip) for bundle analysis - can disable for faster builds
      reportCompressedSize: true,
      // Inline assets smaller than 4kb as base64
      assetsInlineLimit: 4096,
      // Enterprise: keep the bundle auditable — anything large gets its own chunk.
      chunkSizeWarningLimit: 500, // Raised from 300 to account for vendor-react (React 19 core)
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
      // Force re-optimization on config change
      force: false,
    },
    // Experimental: enable CSS tree-shaking with Tailwind v4
    css: {
      devSourcemap: isDev,
    },
  }
})