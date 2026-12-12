import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
    watch: {
      ignored: ['**/public/mediapipe/**', '**/public/opencv/**'],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          supabase: ['@supabase/supabase-js'],
          icons: ['lucide-react'],
          mediapipe: ['@mediapipe/tasks-vision'],
          qrcode: ['html5-qrcode', 'qrcode'],
        },
      },
    },
  },
});
