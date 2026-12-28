import { useState } from 'react';
import { FilePick, Go, ToolShell, useFiles, useTool } from '../components/ToolShell';
import { Choice } from '../components/ui';
import { base, size } from '../lib/files';
import { canvasBlob, drawPage, editPdf, openPdf } from '../lib/pdf';

const levels = { light: [2200, 0.8], balanced: [1500, 0.65], small: [1000, 0.45] };

/** Shrinks the pictures inside a PDF and leaves its text alone. */
async function shrinkImages(doc, [maxSide, quality], say) {
  const { PDFName, PDFNumber, PDFRawStream, PDFArray, decodePDFRawStream } = await import('pdf-lib');
  const N = (s) => PDFName.of(s);
  const streams = doc.context.enumerateIndirectObjects().filter(([, o]) => o instanceof PDFRawStream && o.dict.get(N('Subtype')) === N('Image'));
  for (const [i, [ref, img]] of streams.entries()) {
    say(`Picture ${i + 1} of ${streams.length}`);
    try {
      const d = img.dict;
      if (d.has(N('Decode')) || d.has(N('ImageMask')) || d.has(N('Mask'))) continue;
      const get = (k) => d.lookup(N(k));
      let filter = get('Filter');
      let photo = img.contents;
      if (filter instanceof PDFArray) {
        const steps = filter.asArray();
        const last = steps.pop();
        if (steps.length && last === N('DCTDecode')) { // a photo wrapped in another encoding
          const outer = d.clone(doc.context); outer.set(N('Filter'), doc.context.obj(steps)); outer.delete(N('DecodeParms'));
          photo = decodePDFRawStream(PDFRawStream.of(outer, img.contents)).decode();
        }
        filter = steps.length && last !== N('DCTDecode') ? null : last;
      }
      const w = get('Width').asNumber(); const h = get('Height').asNumber();
      if (w * h < 40000) continue;
      let cs = get('ColorSpace');
      let n = cs === N('DeviceRGB') ? 3 : cs === N('DeviceGray') ? 1 : 0;
      if (cs instanceof PDFArray && cs.lookup(0) === N('ICCBased')) n = cs.lookup(1).dict.lookup(N('N')).asNumber();
      if (n !== 1 && n !== 3) continue; // CMYK and palettes would change colour
      let bitmap;
      if (filter === N('DCTDecode')) bitmap = await createImageBitmap(new Blob([photo], { type: 'image/jpeg' }), { imageOrientation: 'none', colorSpaceConversion: 'none' });
      else if (filter === N('FlateDecode') && !d.has(N('DecodeParms')) && get('BitsPerComponent')?.asNumber() === 8) {
        const raw = decodePDFRawStream(img).decode();
        if (raw.length < w * h * n) continue;
        const rgba = new Uint8ClampedArray(w * h * 4);
        for (let p = 0; p < w * h; p += 1) { rgba[p * 4] = raw[p * n]; rgba[p * 4 + 1] = raw[p * n + (n > 1 ? 1 : 0)]; rgba[p * 4 + 2] = raw[p * n + (n > 1 ? 2 : 0)]; rgba[p * 4 + 3] = 255; }
        bitmap = await createImageBitmap(new ImageData(rgba, w, h));
      } else continue;
      const k = Math.min(1, maxSide / Math.max(w, h));
      const c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) });
      c.getContext('2d').drawImage(bitmap, 0, 0, c.width, c.height);
      bitmap.close();
      const bytes = new Uint8Array(await (await canvasBlob(c, 'image/jpeg', quality)).arrayBuffer());
      if (bytes.length > img.contents.length * 0.95) continue;
      const nd = d.clone(doc.context);
      nd.set(N('Filter'), N('DCTDecode')); nd.set(N('ColorSpace'), N('DeviceRGB')); nd.set(N('BitsPerComponent'), PDFNumber.of(8));
      nd.set(N('Width'), PDFNumber.of(c.width)); nd.set(N('Height'), PDFNumber.of(c.height)); nd.set(N('Length'), PDFNumber.of(bytes.length)); nd.delete(N('DecodeParms'));
      doc.context.assign(ref, PDFRawStream.of(nd, bytes));
    } catch { /* leave a picture we cannot read as it was */ }
  }
}

async function asPictures(file, say) {
  const { PDFDocument } = await import('pdf-lib');
  const src = await openPdf(file);
  const out = await PDFDocument.create();
  for (let i = 1; i <= src.numPages; i += 1) {
    say(`Page ${i} of ${src.numPages}`);
    const page = await src.getPage(i);
    const { width, height } = page.getViewport({ scale: 1 });
    const c = await drawPage(page, 1.5);
    const jpg = await out.embedJpg(await (await canvasBlob(c, 'image/jpeg', 0.55)).arrayBuffer());
    out.addPage([width, height]).drawImage(jpg, { x: 0, y: 0, width, height });
    c.width = 0; page.cleanup();
  }
  await src.destroy();
  return out;
}

export default function CompressPdf() {
  const tool = useTool('pdf-compressor');
  const [files, setFiles] = useFiles(tool);
  const [level, setLevel] = useState('balanced');
  const go = () => tool.run(async (say) => {
    const out = []; let same = 0;
    for (const f of files) {
      const doc = level === 'picture' ? await asPictures(f, say) : await editPdf(f);
      if (level !== 'picture') await shrinkImages(doc, levels[level], say);
      const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
      if (blob.size >= f.size * 0.98) { same += 1; continue; }
      out.push({ name: `${base(f.name)} - compressed.pdf`, blob, note: `was ${size(f.size)}, ${Math.round((1 - blob.size / f.size) * 100)}% smaller` });
    }
    if (!out.length) throw new Error(level === 'picture' ? 'This PDF is already as small as this tool can make it.' : 'This setting could not make the PDF meaningfully smaller. It is probably mostly text. Try a stronger setting.');
    return { files: out, warn: same ? `${same} file${same > 1 ? 's were' : ' was'} already small and left out.` : null };
  });
  return (
    <ToolShell id="pdf-compressor" tool={tool} help={['Most of a large PDF is pictures, so scans and brochures shrink the most. Text-only PDFs barely change.', 'The first three settings keep text selectable. “Turn pages into pictures” is the last resort for upload limits.', 'You are shown the real size before you download.']}>
      <FilePick type="pdf" multiple files={files} onChange={setFiles} max={tool.maxFiles} />
      <Choice label="How small?" value={level} onChange={setLevel} options={[['light', 'Best quality'], ['balanced', 'Balanced'], ['small', 'Small'], ['picture', 'Turn pages into pictures']]} />
      <Go tool={tool} disabled={!files.length} onClick={go}>Compress</Go>
    </ToolShell>
  );
}
