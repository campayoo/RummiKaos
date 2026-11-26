import { defineConfig } from 'vite';

// El cliente vive en /client y se compila en /dist, que es lo que sirve el servidor.
export default defineConfig({
  root: 'client',
  build: { outDir: '../dist', emptyOutDir: true, chunkSizeWarningLimit: 1200 },
  server: {
    port: 5173,
    host: true,
    fs: { allow: ['..'] }, // el cliente reutiliza server/reglas.js
    proxy: { '/socket.io': { target: 'http://localhost:3000', ws: true } }
  }
});
