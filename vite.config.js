import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  // Expose both VITE_ and TOKEN_ prefixed env vars to import.meta.env
  envPrefix: ['VITE_', 'TOKEN_'],

  plugins: [
    react(),
    tailwindcss(),
    visualizer({ filename: 'stats.html', gzipSize: true, brotliSize: true, open: false }),
  ],

  build: {
    // Generate source maps for debugging (disable in prod if needed)
    sourcemap: false,

    // Target modern browsers only (better tree shaking)
    target: 'es2020',

    // Chunk size warning threshold
    chunkSizeWarningLimit: 600,

    rollupOptions: {
      output: {
        // Manual chunk splitting for better caching
        manualChunks: (id) => {
          // React core
          if (id.includes('node_modules/react') ||
              id.includes('node_modules/react-dom') ||
              id.includes('node_modules/react-router-dom')) {
            return 'react-core';
          }

          // Animation library
          if (id.includes('node_modules/framer-motion') ||
              id.includes('node_modules/motion')) {
            return 'animation';
          }

          // 3D / Three.js
          if (id.includes('node_modules/three') ||
              id.includes('node_modules/@react-three')) {
            return 'three-d';
          }

          // Icons
          if (id.includes('node_modules/lucide-react') ||
              id.includes('node_modules/react-icons')) {
            return 'icons';
          }

          // HTTP / utilities
          if (id.includes('node_modules/axios') ||
              id.includes('node_modules/react-helmet')) {
            return 'utils';
          }
        },

        // Content-hash filenames for long-term caching
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },

    // Minify CSS
    cssMinify: true,
  },

  // Optimise dev server
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'axios', 'framer-motion'],
  },

  server: {
    // Enable HTTPS in dev for full PWA testing (SW requires HTTPS in prod)
    // https: true, // uncomment if you have local certs
    port: 5173,
    strictPort: false,
  },
});
