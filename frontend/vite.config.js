import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Character maps and fallback fonts that pdf.js needs for some PDFs (Hindi, Chinese, non-embedded fonts).
const pdfjsFiles = () => ({
  name: 'pdfjs-files',
  closeBundle() {
    for (const dir of ['cmaps', 'standard_fonts']) {
      fs.cpSync(path.resolve('node_modules/pdfjs-dist', dir), path.resolve('dist/pdfjs', dir), { recursive: true });
    }
  },
});

export default defineConfig({
  plugins: [react(), pdfjsFiles()],
  server: { port: 5174, proxy: { '/api': 'http://localhost:8080' }, fs: { allow: ['..'] } },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      // Some web servers send .mjs with the wrong type, which stops the PDF tools from starting.
      output: { assetFileNames: (a) => `assets/[name]-[hash]${a.names?.[0]?.endsWith('.mjs') ? '.js' : '[extname]'}` },
    },
  },
});
