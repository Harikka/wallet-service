import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiPort = process.env.API_PORT ?? process.env.PORT ?? '8001';

export default defineConfig({
  root: 'web',
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': `http://localhost:${apiPort}` } },
  build: { outDir: 'dist', emptyOutDir: true },
});
