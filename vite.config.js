import { defineConfig } from 'vite';
// "preview" modu (npx vite build --mode preview): sabit dosya adları; canlı önizleme güncellemelerinde yalnızca değişen dosyalar gönderilir.
export default defineConfig(({ mode }) => ({
  base: './',            // hem GitHub Pages alt klasöründe hem uygulama içinde çalışır
  server: { host: true, port: 5173 },
  build: {
    target: 'es2020',
    rollupOptions: {
      input: { main: 'index.html', editor: 'editor.html' },
      ...(mode === 'preview' ? { output: { entryFileNames: 'assets/[name].js', chunkFileNames: 'assets/c/[name].js', assetFileNames: 'assets/[name][extname]' } } : {}),
    },
  },
}));
