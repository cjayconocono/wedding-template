import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

/**
 * `vite preview` sends the same security headers as Firebase Hosting, so a
 * policy that would break the site shows up in tests before deployment.
 */
function hostingHeaders(): Record<string, string> {
  const config = JSON.parse(readFileSync('firebase.json', 'utf8'))
  const headers: Record<string, string> = Object.fromEntries(
    config.hosting.headers[0].headers.map((h: { key: string; value: string }) => [h.key, h.value]),
  )
  // The local emulators speak plain http on other ports.
  if (process.env.VITE_USE_EMULATORS === 'true') {
    headers['Content-Security-Policy'] = headers['Content-Security-Policy']!
      .replace("connect-src 'self'", "connect-src 'self' http://127.0.0.1:8085 http://127.0.0.1:9099")
      .replace('; upgrade-insecure-requests', '')
  }
  return headers
}

/** Fetch the cover's two fonts alongside the page instead of after the CSS. */
function preloadCoverFonts(): Plugin {
  return {
    name: 'preload-cover-fonts',
    transformIndexHtml: {
      order: 'post',
      handler: (_html, { bundle }) =>
        Object.keys(bundle ?? {})
          .filter((file) => /(pinyon-script-latin-400|cormorant-garamond-latin-600)-normal-[\w-]+\.woff2$/.test(file))
          .map((file) => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: '' },
            injectTo: 'head' as const,
          })),
    },
  }
}

export default defineConfig({
  plugins: [vue(), tailwindcss(), preloadCoverFonts()],
  // Keep fonts and images as files so the Content-Security-Policy stays strict.
  build: { assetsInlineLimit: 0 },
  server: { port: 5183 },
  preview: { port: 4183, headers: hostingHeaders() },
})
