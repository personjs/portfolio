import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Tests run without the Cloudflare plugin: the site is client-only.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs', 'worker/**/*.test.ts'],
  },
})
