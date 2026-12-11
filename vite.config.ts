import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative base so the built site works from any folder or static host.
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (/node_modules[\\/](three|@react-three)/.test(id)) return 'three';
          if (/node_modules[\\/]framer-motion/.test(id)) return 'motion';
        },
      },
    },
  },
});
