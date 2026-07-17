import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

// Em dev, importamos o core direto do fonte (sem build). Alias resolve o pacote
// para os arquivos TS/CSS reais em packages/core/src.
const coreSrc = fileURLToPath(new URL('../../packages/core/src', import.meta.url));

export default defineConfig({
  // base relativo: funciona tanto na raiz quanto em subpasta (ex: GitHub Pages /linkbio/)
  base: './',
  resolve: {
    alias: {
      '@linkbio/core/styles.css': `${coreSrc}/styles/index.css`,
      '@linkbio/core': `${coreSrc}/index.ts`,
    },
  },
  server: {
    host: true,
  },
});
