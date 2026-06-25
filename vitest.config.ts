import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

/**
 * Vitest is scoped to the pure domain layer. `core/` has no React and no Dexie,
 * so it runs in a plain Node environment with zero setup — which is exactly the
 * property that keeps the heart of Atlas testable and stack-proof for years.
 */
export default defineConfig({
  resolve: {
    alias: { '@': resolve(__dirname, 'src') },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
