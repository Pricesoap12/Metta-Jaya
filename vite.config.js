import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  // Base URL for GitHub Pages deployment.
  // When deploying to https://www.pmvmettajaya.my.id (custom domain),
  // set base to '/'. If deploying to a sub-path repo (e.g. github.io/pmvmj),
  // change this to '/pmvmj/'.
  base: '/',

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@layouts': path.resolve(__dirname, './src/layouts'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@data': path.resolve(__dirname, './src/data'),
      '@locales': path.resolve(__dirname, './src/locales'),
      '@styles': path.resolve(__dirname, './src/styles'),
      '@assets': path.resolve(__dirname, './src/assets'),
    },
  },

  build: {
    // Output directory for GitHub Pages
    outDir: 'dist',

    // Generate source maps for easier debugging
    sourcemap: false,

    // Rollup options for cleaner chunk splitting
    rollupOptions: {
      output: {
        manualChunks: {
          // Split vendor dependencies into a separate chunk
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },

  server: {
    port: 3000,
    open: true,
  },
});
