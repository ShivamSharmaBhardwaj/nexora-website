import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export const friendly = (e, name) => {
  const text = `${e?.name} ${e?.message}`;
  if (/password|encrypt/i.test(text)) return new Error(`${name} is password-protected. Remove the password first, then try again.`);
  if (/InvalidPDF|No PDF header|parse|Invalid PDF/i.test(text)) return new Error(`${name} could not be read. It may be damaged, or not really a PDF.`);
  return e instanceof Error ? e : new Error(`${name} could not be processed.`);
};

/** For reading and drawing pages (pdf.js). */
export async function openPdf(file) {
  try {
    return await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), cMapUrl: '/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/pdfjs/standard_fonts/', isEvalSupported: false }).promise;
  } catch (e) { throw friendly(e, file.name || 'The file'); }
}

/** For copying and editing pages (pdf-lib). */
export async function editPdf(file) {
  const { PDFDocument } = await import('pdf-lib');
  try { return await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false }); } catch (e) { throw friendly(e, file.name); }
}

export async function drawPage(page, scale) {
  let vp = page.getViewport({ scale });
  const most = 16e6; // phones run out of memory above this
  if (vp.width * vp.height > most) vp = page.getViewport({ scale: scale * Math.sqrt(most / (vp.width * vp.height)) });
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.floor(vp.width)), height: Math.max(1, Math.floor(vp.height)) });
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  return canvas;
}

export const canvasBlob = (canvas, type = 'image/jpeg', quality = 0.9) => new Promise((ok, no) => {
  canvas.toBlob((b) => (b ? ok(b) : no(new Error('This image is too large for your device.'))), type, quality);
});

/** "1-3, 5, 8-" -> [[1,2,3],[5],[8,9,10]] */
export function parseRanges(text, total) {
  const parts = text.split(/[,;\n]/).map((p) => p.trim()).filter(Boolean);
  if (!parts.length) throw new Error('Type the pages you want, for example 1-3, 5.');
  return parts.map((p) => {
    const m = p.match(/^(\d+)\s*(?:([-–])\s*(\d*))?$/);
    const a = m && +m[1];
    const b = m && (m[2] ? (m[3] ? +m[3] : total) : a);
    if (!m || a < 1 || b < a || b > total) throw new Error(`“${p}” is not a valid page range. This PDF has ${total} page${total === 1 ? '' : 's'}.`);
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  });
}

/** Text of a page as lines, each made of positioned pieces. */
export async function pageLines(page) {
  const { items, styles } = await page.getTextContent();
  const vp = page.getViewport({ scale: 1 });
  const bits = items.filter((i) => i.str?.trim()).map((i) => {
    const t = pdfjs.Util.transform(vp.transform, i.transform);
    const h = Math.hypot(t[2], t[3]) || 10;
    return { s: i.str, x: t[4], y: t[5], w: i.width, h, bold: /bold|black|heavy/i.test(`${styles[i.fontName]?.fontFamily} ${page.commonObjs.has(i.fontName) ? page.commonObjs.get(i.fontName)?.name : ''}`) };
  }).sort((a, b) => a.y - b.y || a.x - b.x);
  const lines = [];
  for (const b of bits) {
    const l = lines.findLast?.((x) => Math.abs(x.y - b.y) < Math.min(x.h, b.h) * 0.5) ?? lines.slice().reverse().find((x) => Math.abs(x.y - b.y) < Math.min(x.h, b.h) * 0.5);
    if (l) { l.bits.push(b); l.h = Math.max(l.h, b.h); } else lines.push({ y: b.y, h: b.h, bits: [b] });
  }
  for (const l of lines) l.bits.sort((a, b) => a.x - b.x);
  return { lines, width: vp.width, height: vp.height };
}
export const joinBits = (bits) => bits.reduce((s, b, i) => {
  if (!i) return b.s;
  const p = bits[i - 1];
  return s + (b.x - (p.x + p.w) > b.h * 0.15 && !/\s$/.test(s) && !/^\s/.test(b.s) ? ' ' : '') + b.s;
}, '').replace(/\s+/g, ' ').trim();
