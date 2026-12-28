import { useEffect, useState } from 'react';
import { FilePick, Go, ToolShell, useFiles, useTool } from '../components/ToolShell';
import { Choice, Field } from '../components/ui';
import { base } from '../lib/files';
import { drawImage, openImage } from '../lib/images';
import { canvasBlob } from '../lib/pdf';

/** Finds the best quality that fits the limit, making the picture smaller only if it has to. */
async function fit(bmp, w, h, limit, type) {
  for (let k = 1; k > 0.08; k *= 0.85) {
    const c = drawImage(bmp, w * k, h * k);
    let lo = 0.3; let hi = 0.95; let best = null;
    for (let i = 0; i < 7; i += 1) { const q = (lo + hi) / 2; const b = await canvasBlob(c, type, q); if (b.size <= limit) { best = b; lo = q; } else hi = q; }
    if (!best) { const b = await canvasBlob(c, type, 0.3); if (b.size <= limit) best = b; }
    if (best) return [best, c];
  }
  throw new Error('That file size is too small for this picture. Try a larger limit.');
}

export default function ImageResizer() {
  const tool = useTool('image-resizer');
  const [files, setFiles] = useFiles(tool);
  const [mode, setMode] = useState('kb');
  const [f, setF] = useState({ w: '', h: '', pct: 50, kb: 50 });
  const [lock, setLock] = useState(true);
  const [type, setType] = useState('jpeg');
  const [ratio, setRatio] = useState(null);
  const first = files[0];
  useEffect(() => { if (first) openImage(first).then((b) => { setRatio([b.width, b.height]); setF((x) => ({ ...x, w: b.width, h: b.height })); b.close(); }).catch(() => setRatio(null)); }, [first]);
  const setSide = (k, v) => { const o = { [k]: v }; if (lock && ratio && +v) o[k === 'w' ? 'h' : 'w'] = Math.max(1, Math.round(k === 'w' ? (v * ratio[1]) / ratio[0] : (v * ratio[0]) / ratio[1])); setF({ ...f, ...o }); };

  const go = () => tool.run(async (say) => {
    const out = [];
    const mime = mode === 'kb' && type === 'png' ? 'image/jpeg' : `image/${type}`;
    for (const [i, file] of files.entries()) {
      say(`Image ${i + 1} of ${files.length}`);
      const bmp = await openImage(file);
      let [w, h] = [bmp.width, bmp.height];
      if (mode === 'px') {
        if (!(+f.w >= 1 && +f.h >= 1 && +f.w <= 10000 && +f.h <= 10000)) throw new Error('Enter a width and height between 1 and 10000.');
        if (lock) { const k = Math.min(f.w / w, f.h / h); w *= k; h *= k; } else { w = +f.w; h = +f.h; }
      } else if (mode === 'pct') { if (!(+f.pct >= 1 && +f.pct <= 400)) throw new Error('Enter a percentage between 1 and 400.'); w *= f.pct / 100; h *= f.pct / 100; }
      if (w * h > 60e6) throw new Error('That size is too large for a browser. Use smaller numbers.');
      let blob; let c;
      if (mode === 'kb') {
        if (!(+f.kb >= 3)) throw new Error('Enter at least 3 KB.');
        const most = Math.min(1, 3000 / Math.max(w, h));
        [blob, c] = await fit(bmp, w * most, h * most, f.kb * 1024, mime);
      } else { c = drawImage(bmp, w, h, mime === 'image/jpeg'); blob = await canvasBlob(c, mime, 0.9); }
      bmp.close();
      const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
      out.push({ name: `${base(file.name)} - ${c.width}x${c.height}.${ext}`, blob, note: `${c.width} × ${c.height} px` });
    }
    return out;
  });
  return (
    <ToolShell id="image-resizer" tool={tool} help={['For exam and government forms, choose “File size” and type the limit, such as 20 or 50 KB. The result is always under it.', 'PNG cannot be squeezed to an exact file size, so “File size” saves JPG or WebP.', 'Location and camera details in the photo are removed.']}>
      <FilePick type="image" multiple files={files} onChange={setFiles} max={tool.maxFiles} />
      <Choice label="Resize by" value={mode} onChange={(m) => { setMode(m); if (m === 'kb' && type === 'png') setType('jpeg'); }} options={[['kb', 'File size (KB)'], ['px', 'Width and height'], ['pct', 'Percentage']]} />
      {mode === 'kb' && <Field label="Largest file size, in KB" type="number" min="3" value={f.kb} onChange={(e) => setF({ ...f, kb: e.target.value })} className="max-w-xs" />}
      {mode === 'pct' && <Field label="Percentage of original" type="number" min="1" max="400" value={f.pct} onChange={(e) => setF({ ...f, pct: e.target.value })} className="max-w-xs" />}
      {mode === 'px' && <div className="space-y-3"><div className="grid max-w-md grid-cols-2 gap-4"><Field label="Width (px)" type="number" min="1" value={f.w} onChange={(e) => setSide('w', e.target.value)} /><Field label="Height (px)" type="number" min="1" value={f.h} onChange={(e) => setSide('h', e.target.value)} /></div>
        <label className="flex items-center gap-2 font-semibold text-ink"><input type="checkbox" className="h-5 w-5 accent-[rgb(var(--brand))]" checked={lock} onChange={(e) => setLock(e.target.checked)} />Keep proportions</label></div>}
      <Choice label="Save as" value={type} onChange={setType} options={mode === 'kb' ? [['jpeg', 'JPG'], ['webp', 'WebP']] : [['jpeg', 'JPG'], ['png', 'PNG'], ['webp', 'WebP']]} />
      <Go tool={tool} disabled={!files.length} onClick={go}>Resize</Go>
    </ToolShell>
  );
}
