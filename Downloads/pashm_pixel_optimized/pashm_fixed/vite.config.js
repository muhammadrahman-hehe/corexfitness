// frontend/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: [],
    include: ['src/tests/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/context/**', 'src/lib/**', 'src/pages/**'],
      thresholds: {
        branches:   60,
        functions:  70,
        lines:      70,
        statements: 70,
      },
    },
  },
  server: {
    port: 5173,
  },
});
