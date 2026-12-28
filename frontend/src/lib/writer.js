/**
 * Lays out text on PDF pages. Measurements are in points from the top-left.
 * Latin text and ₹ are written as real, selectable text. Scripts the PDF font cannot shape (Hindi and others)
 * are drawn by the browser instead, so they look right but become a picture.
 */
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, rgb } from 'pdf-lib';
import sansR from '../assets/NotoSans_400Regular.ttf?url';
import sansB from '../assets/NotoSans_700Bold.ttf?url';
import serifR from '../assets/NotoSerif_400Regular.ttf?url';
import serifB from '../assets/NotoSerif_700Bold.ttf?url';

const cache = {};
const load = (url) => { cache[url] ||= fetch(url).then((r) => { if (!r.ok) throw new Error('A font could not be loaded. Check your connection.'); return r.arrayBuffer(); }).catch((e) => { delete cache[url]; throw e; }); return cache[url]; };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const SCALE = 2.5;

export async function createWriter({ size: [w, h] = [595.28, 841.89], serif = false, sample = '' } = {}) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const [rb, bb] = await Promise.all([load(serif ? serifR : sansR), load(serif ? serifB : sansB)]);
  const probe = await pdf.embedFont(rb, { subset: false });
  const known = new Set(probe.getCharacterSet());
  // Scripts from Hebrew to Vedic (which include all Indian ones) need shaping the PDF library cannot do.
  const asPicture = [...sample].some((c) => { const n = c.codePointAt(0); return !/\s/.test(c) && (!known.has(n) || (n >= 0x590 && n <= 0x1cff)); });
  const regular = asPicture ? null : probe;
  const bold = asPicture ? null : await pdf.embedFont(bb, { subset: false });
  const ctx = document.createElement('canvas').getContext('2d');
  const face = (s, b) => `${b ? 700 : 400} ${s}px ${serif ? '"Noto Serif Devanagari", "Nirmala UI", serif' : '"Noto Sans Devanagari", "Nirmala UI", "Kohinoor Devanagari", sans-serif'}`;
  const pages = [[]];
  const clean = (s) => String(s).replace(/\t/g, '    ').replace(/[\u0000-\u001f\u200b\ufeff]/g, '');

  const out = {
    w, h, pages, asPicture,
    ensure(i) { while (pages.length <= i) pages.push([]); },
    width(s, size, b) { s = clean(s); if (asPicture) { ctx.font = face(size, b); return ctx.measureText(s).width; } return (b ? bold : regular).widthOfTextAtSize(s, size); },
    wrap(s, size, b, max) {
      const lines = [];
      for (const para of clean(s.replace(/\r?\n/g, '\u2028')).split('\u2028')) {
        let line = '';
        for (let word of para.split(' ')) {
          const joined = line ? `${line} ${word}` : word;
          if (out.width(joined, size, b) <= max) { line = joined; continue; }
          if (line) lines.push(line);
          while (out.width(word, size, b) > max && word.length > 1) { // a word longer than the line
            let n = word.length - 1;
            while (n > 1 && out.width(word.slice(0, n), size, b) > max) n -= 1;
            lines.push(word.slice(0, n)); word = word.slice(n);
          }
          line = word;
        }
        lines.push(line);
      }
      return lines;
    },
    text(p, s, x, y, size, { bold: b = false, color = '#1b2333', align } = {}) {
      out.ensure(p); s = clean(s);
      const tw = align ? out.width(s, size, b) : 0;
      pages[p].push({ k: 't', s, x: align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x, y, size, b, color });
    },
    rect(p, x, y, rw, rh, color) { out.ensure(p); pages[p].push({ k: 'r', x, y, w: rw, h: rh, color }); },
    async finish(title) {
      if (title) pdf.setTitle(title);
      pdf.setProducer('Krynova'); pdf.setCreator('Krynova Technologies');
      for (const ops of pages) {
        const page = pdf.addPage([w, h]);
        if (asPicture) {
          const c = Object.assign(document.createElement('canvas'), { width: w * SCALE, height: h * SCALE });
          const g = c.getContext('2d');
          g.scale(SCALE, SCALE); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
          for (const o of ops) { g.fillStyle = o.color; if (o.k === 'r') g.fillRect(o.x, o.y, o.w, o.h); else { g.font = face(o.size, o.b); g.fillText(o.s, o.x, o.y); } }
          const blob = await new Promise((r) => { c.toBlob(r, 'image/jpeg', 0.9); });
          page.drawImage(await pdf.embedJpg(await blob.arrayBuffer()), { x: 0, y: 0, width: w, height: h });
        } else {
          for (const o of ops) {
            const color = rgb(...hex(o.color));
            if (o.k === 'r') page.drawRectangle({ x: o.x, y: h - o.y - o.h, width: o.w, height: o.h, color });
            else if (o.s) page.drawText(o.s, { x: o.x, y: h - o.y, size: o.size, font: o.b ? bold : regular, color });
          }
        }
      }
      return new Blob([await pdf.save()], { type: 'application/pdf' });
    },
  };
  return out;
}

export const credit = (d) => d.pages.forEach((_, i) => d.text(i, 'Made with Krynova · krynovatechnology.pythonanywhere.com', d.w / 2, d.h - 18, 7.5, { color: '#7a859c', align: 'center' }));
