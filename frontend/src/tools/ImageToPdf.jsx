import { useState } from 'react';
import { FilePick, Go, ToolShell, useFiles, useTool } from '../components/ToolShell';
import { Choice } from '../components/ui';
import { drawImage, openImage } from '../lib/images';
import { canvasBlob } from '../lib/pdf';

const papers = { A4: [595.28, 841.89], Letter: [612, 792], Legal: [612, 1008] };

export default function ImageToPdf() {
  const tool = useTool('image-to-pdf');
  const [files, setFiles] = useFiles(tool);
  const [paper, setPaper] = useState('A4');
  const [margin, setMargin] = useState(24);
  const [q, setQ] = useState('good');
  const go = () => tool.run(async (say) => {
    const { PDFDocument } = await import('pdf-lib');
    const pdf = await PDFDocument.create();
    const [side, quality] = { small: [1300, 0.65], good: [2200, 0.85], best: [4000, 0.95] }[q];
    for (const [i, f] of files.entries()) {
      say(`Image ${i + 1} of ${files.length}`);
      const bmp = await openImage(f);
      const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
      const c = drawImage(bmp, bmp.width * k, bmp.height * k);
      const jpg = await pdf.embedJpg(await (await canvasBlob(c, 'image/jpeg', quality)).arrayBuffer());
      const wide = bmp.width > bmp.height;
      let page = papers[paper];
      if (!page) { const s = 595 / Math.min(bmp.width, bmp.height); page = [bmp.width * s + margin * 2, bmp.height * s + margin * 2]; } else if (wide) page = [page[1], page[0]];
      const s = Math.min((page[0] - margin * 2) / bmp.width, (page[1] - margin * 2) / bmp.height);
      const [w, h] = [bmp.width * s, bmp.height * s];
      pdf.addPage(page).drawImage(jpg, { x: (page[0] - w) / 2, y: (page[1] - h) / 2, width: w, height: h });
      bmp.close(); c.width = 0;
    }
    return [{ name: 'images.pdf', blob: new Blob([await pdf.save()], { type: 'application/pdf' }) }];
  });
  return (
    <ToolShell id="image-to-pdf" tool={tool} help={['One image per page, in the order shown. Wide photos get a landscape page.', 'Choose “Small file” when a form has an upload limit.']}>
      <FilePick type="image" multiple sortable files={files} onChange={setFiles} max={tool.maxFiles} />
      <Choice label="Page size" value={paper} onChange={setPaper} options={[['A4', 'A4'], ['Letter', 'Letter'], ['Legal', 'Legal'], ['fit', 'Same as image']]} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Choice label="Margin" value={margin} onChange={setMargin} options={[[0, 'None'], [24, 'Small'], [54, 'Large']]} />
        <Choice label="Quality" value={q} onChange={setQ} options={[['small', 'Small file'], ['good', 'Good'], ['best', 'Best']]} />
      </div>
      <Go tool={tool} disabled={!files.length} onClick={go}>Create PDF</Go>
    </ToolShell>
  );
}
