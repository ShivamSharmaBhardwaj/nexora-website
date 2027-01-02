import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import { businesses, modules } from './src/data/businesses.js';
import { company } from './src/data/company.js';
import { packages, services } from './src/data/offers.js';
import { software } from './src/data/software.js';
import react from '@vitejs/plugin-react';

// Character maps and fallback fonts that pdf.js needs for some PDFs (Hindi, Chinese, non-embedded fonts).
// The facts an AI model may use when it answers visitors.
const facts = () => ({ name: 'facts', closeBundle() { const { analyticsId, ...c } = company; fs.writeFileSync('dist/facts.json', JSON.stringify({ company: c, packages, services: Object.values(services).map(({ nav, from, intro, parts, faq }) => ({ nav, from, intro, parts, faq })), modules, software: Object.values(software).map(({ name, nav, from, answer, fit, runs, parts, faq }) => ({ name, nav, from: from || 'written quote', answer, fit, runs, parts, faq })), kinds: businesses.map((b) => b.n), process: 'Free first talk, written quote with price and date, work shown in parts, training and handover.' })); } });
const pdfjsFiles = () => ({
  name: 'pdfjs-files',
  closeBundle() {
    for (const dir of ['cmaps', 'standard_fonts']) {
      fs.cpSync(path.resolve('node_modules/pdfjs-dist', dir), path.resolve('dist/pdfjs', dir), { recursive: true });
    }
  },
});

export default defineConfig(({ isSsrBuild }) => ({
  plugins: isSsrBuild ? [react()] : [react(), pdfjsFiles(), facts()],
  publicDir: isSsrBuild ? false : 'public',
  ssr: { noExternal: true, external: ['react', 'react-dom', 'pdfjs-dist', 'react-router-dom', 'react-router', 'pdf-lib', 'docx', 'qrcode', 'write-excel-file', 'fflate'] },
  server: { port: 5174, proxy: { '/api': 'http://localhost:8080' }, fs: { allow: ['..'] } },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      // Some web servers send .mjs with the wrong type, which stops the PDF tools from starting.
      output: isSsrBuild ? {} : { assetFileNames: (a) => `assets/[name]-[hash]${a.names?.[0]?.endsWith('.mjs') ? '.js' : '[extname]'}` },
    },
  },
}));
