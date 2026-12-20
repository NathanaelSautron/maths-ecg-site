import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Deux cibles :
// - défaut : site statique pour GitHub Pages (dist/), Pyodide servi depuis dist/pyodide/
// - "single" : un seul fichier HTML (dist-single/index.html), Pyodide chargé depuis le site GitHub Pages
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    base: './',
    plugins: [react(), ...(single ? [viteSingleFile({ removeViteModuleLoader: true })] : [])],
    publicDir: single ? false : 'public',
    define: {
      __SINGLE_FILE__: JSON.stringify(single),
    },
    build: {
      outDir: single ? 'dist-single' : 'dist',
      emptyOutDir: true,
      chunkSizeWarningLimit: 4000,
      assetsInlineLimit: single ? 100_000_000 : 4096,
    },
    test: {
      environment: 'jsdom',
      include: ['tests/unit/**/*.test.ts', 'tests/unit/**/*.test.tsx'],
    },
  };
});
