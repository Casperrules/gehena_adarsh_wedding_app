import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'app-assets',
    emptyOutDir: true
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:4000',
      '/assets': 'http://127.0.0.1:4000',
      '/v/assets': 'http://127.0.0.1:4000',
      '/healthz': 'http://127.0.0.1:4000'
    }
  }
});
