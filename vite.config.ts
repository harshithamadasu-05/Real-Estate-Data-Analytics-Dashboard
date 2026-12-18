import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the app from /Real-Estate-Data-Analytics-Dashboard/,
// while Netlify (which sets NETLIFY=true during builds) serves it from the root.
const base = process.env.NETLIFY ? '/' : '/Real-Estate-Data-Analytics-Dashboard/';

export default defineConfig({
  base,
  plugins: [react()],
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
