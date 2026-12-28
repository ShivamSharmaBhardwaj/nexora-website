import { FilePick, Go, ToolShell, useFiles, useTool } from '../components/ToolShell';
import { editPdf } from '../lib/pdf';

export default function MergePdf() {
  const tool = useTool('merge-pdf');
  const [files, setFiles] = useFiles(tool);
  const go = () => tool.run(async (say) => {
    const { PDFDocument } = await import('pdf-lib');
    const out = await PDFDocument.create();
    for (const [i, f] of files.entries()) {
      say(`Adding file ${i + 1} of ${files.length}`);
      const src = await editPdf(f);
      (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
    }
    return { files: [{ name: 'merged.pdf', blob: new Blob([await out.save()], { type: 'application/pdf' }) }], message: `${files.length} files joined, ${out.getPageCount()} pages.` };
  });
  return (
    <ToolShell id="merge-pdf" tool={tool} help={['Files are joined from top to bottom. Use the arrows to change the order.', 'Text stays selectable and quality does not change.', 'Password-protected PDFs have to be unlocked first.']}>
      <FilePick type="pdf" multiple sortable files={files} onChange={setFiles} max={tool.maxFiles} />
      <Go tool={tool} disabled={files.length < 2} onClick={go}>{files.length === 1 ? 'Add one more file' : 'Merge PDFs'}</Go>
    </ToolShell>
  );
}
