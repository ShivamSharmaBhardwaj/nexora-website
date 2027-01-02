// Used only while building: turns each public page into finished HTML, so that search engines and AI readers that do not run JavaScript can read it.
import { PassThrough } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { ToastProvider } from './components/ui';
import { AuthProvider } from './lib/auth';
import { setProducts } from './lib/products';

export { head, publicPaths } from './lib/seo';
export { guideOrder, guides } from './data/guides';
export { software } from './data/software';
export { general } from './data/faq';
export { company } from './data/company';
export { packages } from './data/offers';

export function render(path, products) {
  setProducts(products);
  return new Promise((ok, no) => {
    let out = ''; const sink = new PassThrough(); sink.on('data', (c) => { out += c; }); sink.on('end', () => ok(out));
    const s = renderToPipeableStream(<StaticRouter location={path}><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></StaticRouter>, { onAllReady: () => s.pipe(sink), onError: no });
  });
}
