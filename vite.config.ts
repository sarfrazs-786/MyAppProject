import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  // Dropbox locks files under node_modules/.vite on Windows (EBUSY), which breaks
  // dependency pre-bundling and leaves the page blank. Keep the cache outside it.
  cacheDir: join(tmpdir(), 'vite-cache-my-app'),
  plugins: [
    vue(),
    vueDevTools(),
  ],
  server: {
    // Reachable from a phone on the same Wi-Fi, and opens a browser tab on start.
    host: true,
    open: true,
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
