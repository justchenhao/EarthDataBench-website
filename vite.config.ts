import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    allowedHosts: ['compute.d.pjlab.org.cn'],
  },
  preview: {
    host: '0.0.0.0',
    allowedHosts: ['compute.d.pjlab.org.cn'],
  },
  build: {
    target: 'es2022',
  },
});
