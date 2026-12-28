import { useState } from 'react';
import { FilePick, Go, ToolShell, useFiles, useTool } from '../components/ToolShell';
import { Choice, Field } from '../components/ui';
import { base } from '../lib/files';
import { canvasBlob, drawPage, openPdf, parseRanges } from '../lib/pdf';

export default function PdfToImage() {
  const tool = useTool('pdf-to-image');
  const [files, setFiles] = useFiles(tool);
  const [type, setType] = useState('jpg');
  const [dpi, setDpi] = useState(150);
  const [pages, setPages] = useState('');
  const go = () => tool.run(async (say) => {
    const doc = await openPdf(files[0]);
    const list = pages.trim() ? parseRanges(pages, doc.numPages).flat() : Array.from({ length: doc.numPages }, (_, i) => i + 1);
    if (list.length > 200) throw new Error(`That is ${list.length} pages. Please choose up to 200 at a time.`);
    const out = [];
    for (const n of list) {
      say(`Page ${n}`);
      const page = await doc.getPage(n);
      const c = await drawPage(page, dpi / 72);
      out.push({ name: `${base(files[0].name)} - page ${n}.${type}`, blob: await canvasBlob(c, type === 'jpg' ? 'image/jpeg' : 'image/png', 0.92), note: `${c.width} × ${c.height}` });
      c.width = 0; page.cleanup();
    }
    await doc.destroy();
    return out;
  });
  return (
    <ToolShell id="pdf-to-image" tool={tool} help={['JPG gives smaller files. PNG is sharper for text and line drawings.', '150 suits screens and WhatsApp. Choose 300 for printing.']}>
      <FilePick type="pdf" files={files} onChange={setFiles} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Choice label="Format" value={type} onChange={setType} options={[['jpg', 'JPG'], ['png', 'PNG']]} />
        <Choice label="Quality (DPI)" value={dpi} onChange={setDpi} options={[[96, '96'], [150, '150'], [300, '300']]} />
      </div>
      <Field label="Pages" optional placeholder="All pages, or for example 1-3, 5" value={pages} onChange={(e) => setPages(e.target.value)} />
      <Go tool={tool} disabled={!files.length} onClick={go}>Convert to images</Go>
    </ToolShell>
  );
}
