import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const ruta = (f) => fileURLToPath(new URL(f, import.meta.url));

// El cliente vive en /client y se compila en /dist, que es lo que sirve el servidor.
export default defineConfig({
  root: 'client',
  // copyPublicDir:false → no copiamos client/public a dist (en carpetas de OneDrive esa copia falla
  // con "UNKNOWN: copyfile"). El servidor sirve client/public directamente.
  build: {
    outDir: '../dist', emptyOutDir: true, copyPublicDir: false, chunkSizeWarningLimit: 1200,
    // dos páginas: el juego y la página de prueba de los personajes 2D (/personajes.html)
    rollupOptions: { input: { juego: ruta('./client/index.html'), personajes: ruta('./client/personajes.html') } }
  },
  server: {
    port: 5173,
    host: true,
    fs: { allow: ['..'] }, // el cliente reutiliza server/reglas.js
    proxy: { '/socket.io': { target: 'http://localhost:3000', ws: true } }
  }
});
