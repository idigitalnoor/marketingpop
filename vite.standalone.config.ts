import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * "Standalone" build: a copy of the site you can open by double-clicking index.html
 * (file://), no web server needed. Browsers refuse ES-module scripts and `crossorigin`
 * requests on file:// pages, so this build bundles everything into ONE classic script
 * and strips those attributes. For real hosting (Vercel), use the normal `npm run build`.
 */
function fileProtocolFriendly(): Plugin {
  return {
    name: 'file-protocol-friendly',
    enforce: 'post',
    transformIndexHtml(html) {
      return html
        .replace(/<script type="module" crossorigin src=/g, '<script defer src=')
        .replace(/<script type="module" src=/g, '<script defer src=')
        .replace(/<link rel="modulepreload"[^>]*>/g, '')
        .replace(/ crossorigin(?=[\s>])/g, (m, offset, s) => (s.slice(Math.max(0, offset - 120), offset).includes('fonts.gstatic') ? m : ''));
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), fileProtocolFriendly()],
  build: {
    outDir: 'standalone',
    emptyOutDir: true,
    modulePreload: false,
    chunkSizeWarningLimit: 3000,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
      },
    },
  },
});
