import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // `@/*` from tsconfig.json.
    tsconfigPaths: true,
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
