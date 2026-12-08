import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  // Keep fonts and images as files so the Content-Security-Policy stays strict.
  build: { assetsInlineLimit: 0 },
  server: { port: 5183 },
  preview: { port: 4183 },
})
