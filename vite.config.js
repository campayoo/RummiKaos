import { defineConfig } from 'vite';

// El cliente vive en /client y se compila en /dist, que es lo que sirve el servidor.
export default defineConfig({
  root: 'client',
  // copyPublicDir:false → no copiamos client/public a dist (en carpetas de OneDrive esa copia falla
  // con "UNKNOWN: copyfile"). El servidor sirve client/public directamente.
  build: { outDir: '../dist', emptyOutDir: true, copyPublicDir: false, chunkSizeWarningLimit: 1200 },
  server: {
    port: 5173,
    host: true,
    fs: { allow: ['..'] }, // el cliente reutiliza server/reglas.js
    proxy: { '/socket.io': { target: 'http://localhost:3000', ws: true } }
  }
});
