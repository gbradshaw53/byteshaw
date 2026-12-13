import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // Set DISABLE_HMR=true to stop file watching (e.g. while an agent edits).
      hmr: process.env.DISABLE_HMR !== 'true',
      // Uploaded server apps (and the runner's unpacked copies) are data, not site code: a change there
      // (e.g. an app's .html page) must not reload the page an admin is editing.
      watch: process.env.DISABLE_HMR === 'true' ? null : { ignored: ['**/.server-apps/**', '**/apps-runner/**', '**/.v7-export/**', '**/local-data/**'] },
    },
    optimizeDeps: {
      entries: ['index.html'],
    },
    build: {
      rollupOptions: {
        output: {
          // Big third-party libraries go in their own cacheable chunks, so a
          // deploy that only changes ByteShaw's own code doesn't make browsers
          // download them again.
          manualChunks: {
            firebase: ['firebase/app', 'firebase/auth'],
            'vendor-editor': ['prismjs'],
            'vendor-motion': ['motion'],
            'vendor-icons': ['lucide-react'],
          },
        },
      },
    },
  };
});
