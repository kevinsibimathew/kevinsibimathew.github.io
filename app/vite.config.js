import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  base: './',
  publicDir: false,
  css: { transformer: 'postcss' },
  build: {
    cssMinify: 'esbuild', cssTarget: ['chrome111', 'safari16.4', 'firefox121'],
    outDir: 'dist', assetsDir: 'assets/app', manifest: true, emptyOutDir: true,
    rollupOptions: { input: 'src/main.jsx' }
  },
  ssr: { noExternal: true }
});
