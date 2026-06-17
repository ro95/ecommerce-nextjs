import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

// Vitest runs the unit/component tests only (the custom Node server is gone, so
// there is no longer a separate "server" project). `vite-tsconfig-paths` wires
// the `@/` and `@shared/` aliases straight from tsconfig so tests resolve
// imports exactly like the app does.
export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  // Inline (empty) PostCSS config so Vite does not walk up the filesystem and
  // inherit an unrelated PostCSS/Tailwind config from a parent directory.
  css: { postcss: { plugins: [] } },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
