import { defineConfig } from 'vite';
export default defineConfig({
  base: './',            // hem GitHub Pages alt klasöründe hem uygulama içinde çalışır
  server: { host: true, port: 5173 },
  build: { target: 'es2020', rollupOptions: { input: { main: 'index.html', editor: 'editor.html' } } },
});
