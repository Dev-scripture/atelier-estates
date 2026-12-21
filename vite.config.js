import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => ({
  // GitHub Pages serves project sites from /<repository>/, while local dev is /.
  base: process.env.GITHUB_PAGES === 'true' ? '/atelier-estates/' : '/',
  plugins: [react()],
  server: {
    port: 5173,
    watch: {
      ignored: [
        '**/server/**',
        '**/data/**',
        '**/uploads/**',
        '**/qa/**',
        '**/scripts/**',
        '**/tests/**',
        '**/.tmp/**',
        '**/.*.tmpdir/**',
        '**/*.tmp',
        '**/.npm-cache/**',
        '**/public/images/candidates/**',
      ],
    },
    proxy: {
      '/api': 'http://localhost:4100',
      '/uploads': 'http://localhost:4100',
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('gsap')) return 'motion';
          if (id.includes('leaflet')) return 'maps';
          if (id.includes('lucide-react')) return 'icons';
          if (id.includes('react-router') || id.includes('/react/') || id.includes('react-dom')) {
            return 'react-vendor';
          }
          return undefined;
        },
      },
    },
  },
}));
