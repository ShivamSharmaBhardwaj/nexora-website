import { useState } from 'react';
import { FilePick, Go, ToolShell, useFiles, useTool } from '../components/ToolShell';
import { Choice, Field } from '../components/ui';
import { base } from '../lib/files';
import { editPdf, parseRanges } from '../lib/pdf';

export default function SplitPdf() {
  const tool = useTool('split-pdf');
  const [files, setFiles] = useFiles(tool);
  const [mode, setMode] = useState('one');
  const [pages, setPages] = useState('');
  const go = () => tool.run(async (say) => {
    const { PDFDocument } = await import('pdf-lib');
    const src = await editPdf(files[0]);
    const total = src.getPageCount();
    if (mode === 'each' && total > 300) throw new Error('This PDF has more than 300 pages. Use ranges instead.');
    const ranges = mode === 'each' ? src.getPageIndices().map((i) => [i + 1]) : parseRanges(pages, total);
    const groups = mode === 'one' ? [ranges.flat()] : ranges;
    const out = [];
    for (const [n, g] of groups.entries()) {
      if (n % 10 === 0) say(`Writing file ${n + 1} of ${groups.length}`);
      const doc = await PDFDocument.create();
      (await doc.copyPages(src, g.map((p) => p - 1))).forEach((p) => doc.addPage(p));
      const label = mode === 'one' ? 'selected pages' : g.length > 1 ? `pages ${g[0]}-${g.at(-1)}` : `page ${g[0]}`;
      out.push({ name: `${base(files[0].name)} - ${label}.pdf`, blob: new Blob([await doc.save()], { type: 'application/pdf' }) });
    }
    return out;
  });
  return (
    <ToolShell id="split-pdf" tool={tool} help={['Pages in “one PDF” come out in the order you type them, so 3, 1 puts page 3 first.', '8- means page 8 to the end.']}>
      <FilePick type="pdf" files={files} onChange={setFiles} />
      <Choice label="What do you want?" value={mode} onChange={setMode} options={[['one', 'Chosen pages in one PDF'], ['many', 'A separate PDF per range'], ['each', 'Every page as its own PDF']]} />
      {mode !== 'each' && <Field label="Pages" placeholder="1-3, 5, 8-" value={pages} onChange={(e) => setPages(e.target.value)} />}
      <Go tool={tool} disabled={!files.length} onClick={go}>Split PDF</Go>
    </ToolShell>
  );
}
