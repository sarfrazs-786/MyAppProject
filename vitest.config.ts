import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// Kept separate from vite.config.ts so tests skip the devtools plugin and dev-server options.
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/__tests__/**/*.spec.ts'],
    // Auto-mocked services must not leak call history or implementations between tests.
    restoreMocks: true,
    mockReset: true,
    // Pin the locale/timezone so number and date formatting assertions are deterministic.
    env: { TZ: 'UTC', LANG: 'en-US' },
  },
})
