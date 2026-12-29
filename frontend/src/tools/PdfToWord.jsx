import { FilePick, Go, ToolShell, useFiles, useTool } from '../components/ToolShell';
import { base } from '../lib/files';
import { joinBits, openPdf, pageLines } from '../lib/pdf';

export default function PdfToWord() {
  const tool = useTool('pdf-to-word');
  const [files, setFiles] = useFiles(tool);
  const go = () => tool.run(async (say) => {
    const D = await import('docx');
    const pdf = await openPdf(files[0]);
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i += 1) { say(`Reading page ${i} of ${pdf.numPages}`); pages.push(await pageLines(await pdf.getPage(i))); }
    await pdf.destroy();
    const sizes = {};
    pages.forEach((p) => p.lines.forEach((l) => { const k = Math.round(l.h); sizes[k] = (sizes[k] || 0) + joinBits(l.bits).length; }));
    if (!Object.keys(sizes).length) throw new Error('No text was found. This PDF is probably a scan, which is a picture of text. It needs OCR software to become editable.');
    const normal = +Object.entries(sizes).sort((a, b) => b[1] - a[1])[0][0];
    const empty = pages.filter((p) => !p.lines.length).length;

    const children = [];
    pages.forEach((p, pi) => {
      const right = Math.max(...p.lines.map((l) => { const b = l.bits.at(-1); return b.x + b.w; }), 0);
      let para = null; let last = null; let first = pi > 0;
      const flush = () => {
        if (!para) return;
        const big = para.h > normal * 1.15;
        children.push(new D.Paragraph({
          pageBreakBefore: first, heading: big ? (para.h > normal * 1.5 ? D.HeadingLevel.HEADING_1 : D.HeadingLevel.HEADING_2) : undefined, spacing: { after: 120 },
          children: [new D.TextRun({ text: para.text, bold: para.bold || undefined, size: Math.max(12, Math.round(para.h * 2)), color: '000000', font: 'Calibri' })],
        }));
        first = false; para = null;
      };
      for (const l of p.lines) {
        const text = joinBits(l.bits); const bold = l.bits.every((b) => b.bold); const end = l.bits.at(-1).x + l.bits.at(-1).w;
        const continues = para && last && Math.abs(l.h - last.h) < 1.5 && bold === para.bold && l.y - last.y < last.h * 1.7 && last.end > right - (right - last.x) * 0.18
          && Math.abs(l.bits[0].x - last.x) < l.h * 2.5 && !/^([•●▪◦–-]|\(?\d{1,2}[.)])\s/.test(text);
        if (continues) para.text = /[a-z]-$/.test(para.text) && /^[a-z]/.test(text) ? para.text.slice(0, -1) + text : `${para.text} ${text}`;
        else { flush(); para = { text, bold, h: l.h }; }
        last = { y: l.y, h: l.h, x: l.bits[0].x, end };
      }
      flush();
    });
    const { width, height } = pages[0];
    const doc = new D.Document({ creator: 'Nipunantra', sections: [{ properties: { page: { size: { width: Math.round(Math.min(width, height) * 20), height: Math.round(Math.max(width, height) * 20) }, margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 } } }, children }] });
    return { files: [{ name: `${base(files[0].name)}.docx`, blob: await D.Packer.toBlob(doc) }], warn: empty ? `${empty} page${empty > 1 ? 's' : ''} had no text and may be scanned pictures.` : null };
  });
  return (
    <ToolShell id="pdf-to-word" tool={tool} help={['You get the text, headings and paragraphs, ready to edit. Pictures, columns and exact layout are not carried over.', 'For tables, PDF to Excel gives a better result.', 'Scanned pages contain no text, so they cannot be converted here.']}>
      <FilePick type="pdf" files={files} onChange={setFiles} />
      <Go tool={tool} disabled={!files.length} onClick={go}>Convert to Word</Go>
    </ToolShell>
  );
}
