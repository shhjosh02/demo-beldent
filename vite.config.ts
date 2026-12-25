import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' permite desplegar sin cambios tanto en raíz (/) como en /demos/beldent/
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
