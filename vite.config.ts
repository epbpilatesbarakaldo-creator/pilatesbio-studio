import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
// base './': el manifiesto y los iconos de public/ se enlazan en relativo (la app vive en /app-pilates/)
export default defineConfig({ base: './', plugins: [react(), viteSingleFile()], define: { __VERSION__: JSON.stringify(new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'short', timeStyle: 'short' })) } });
