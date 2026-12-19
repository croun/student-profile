import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    root: path.resolve(import.meta.dirname, 'mobile'),
    base: './',
    plugins: [react(), tailwindcss()],
    define: {
        'import.meta.env.VITE_API_BASE_URL': JSON.stringify(
            process.env.VITE_API_BASE_URL || 'http://10.0.2.2:8000/api/v1',
        ),
    },
    build: {
        outDir: path.resolve(import.meta.dirname, 'dist'),
        emptyOutDir: true,
    },
});
