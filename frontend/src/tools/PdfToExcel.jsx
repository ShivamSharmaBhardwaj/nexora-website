import { useState } from 'react';
import { FilePick, Go, ToolShell, useFiles, useTool } from '../components/ToolShell';
import { Choice } from '../components/ui';
import { base, csv } from '../lib/files';
import { joinBits, openPdf, pageLines } from '../lib/pdf';

/** Splits each line at wide gaps, then lines the pieces up into columns by position. */
export function toGrid({ lines }) {
  const rows = lines.map((l) => {
    const cells = []; let cur = [];
    l.bits.forEach((b, i) => { const p = l.bits[i - 1]; if (p && b.x - (p.x + p.w) > Math.max(5, b.h * 0.75)) { cells.push(cur); cur = []; } cur.push(b); });
    cells.push(cur);
    return cells.map((c) => ({ text: joinBits(c), a: c[0].x, z: c.at(-1).x + c.at(-1).w }));
  });
  // Columns are the horizontal bands that table rows' cells occupy; overlapping cells share a column.
  const bands = [];
  rows.filter((r) => r.length > 1).flat().sort((p, q) => p.a - q.a || p.z - q.z).forEach((c) => {
    const hit = bands.find((b) => Math.min(b.z, c.z) - Math.max(b.a, c.a) > 0);
    if (hit) { hit.a = Math.min(hit.a, c.a); hit.z = Math.max(hit.z, c.z); } else bands.push({ a: c.a, z: c.z });
  });
  bands.sort((p, q) => p.a - q.a);
  if (!bands.length) return rows.map((r) => [r[0].text]);
  return rows.map((r) => {
    const out = Array(bands.length).fill('');
    r.forEach((c) => {
      let at = 0; let best = -Infinity;
      bands.forEach((b, i) => { const o = Math.min(b.z, c.z) - Math.max(b.a, c.a); if (o > best) { best = o; at = i; } });
      out[at] = out[at] ? `${out[at]} ${c.text}` : c.text;
    });
    return out;
  });
}
const number = (s) => { const t = s.replace(/^(₹|Rs\.?|INR|\$)\s*/i, ''); return /^-?(0|[1-9]\d{0,14}|[1-9]\d{0,2}(,\d{2,3})+)(\.\d+)?$/.test(t) && t.replace(/\D/g, '').length <= 15 ? +t.replace(/,/g, '') : null; };

export default function PdfToExcel() {
  const tool = useTool('pdf-to-excel');
  const [files, setFiles] = useFiles(tool);
  const [type, setType] = useState('xlsx');
  const go = () => tool.run(async (say) => {
    const pdf = await openPdf(files[0]);
    const sheets = [];
    for (let i = 1; i <= pdf.numPages; i += 1) { say(`Reading page ${i} of ${pdf.numPages}`); const p = await pageLines(await pdf.getPage(i)); if (p.lines.length) sheets.push([`Page ${i}`, toGrid(p)]); }
    await pdf.destroy();
    if (!sheets.length) throw new Error('No text was found. This PDF is probably a scan, which is a picture of a table.');
    const table = sheets.some(([, g]) => g[0].length > 1);
    const warn = table ? null : 'No table was found, so each line of text is in its own row.';
    if (type === 'csv') return { files: [{ name: `${base(files[0].name)}.csv`, blob: csv(sheets.flatMap(([, g]) => g)) }], warn };
    const { default: write } = await import('write-excel-file');
    const data = sheets.map(([, g]) => g.map((r) => r.map((v) => { if (!v) return null; const n = number(v); return n === null ? { value: v, type: String } : { value: n, type: Number, format: v.includes('.') ? '#,##0.00' : v.includes(',') ? '#,##0' : '0' }; })));
    const columns = sheets.map(([, g]) => g[0].map((_, c) => ({ width: Math.min(45, Math.max(10, ...g.map((r) => r[c].length + 2))) })));
    return { files: [{ name: `${base(files[0].name)}.xlsx`, blob: await write(data, { sheets: sheets.map((s) => s[0]), columns }) }], message: `${sheets.length} page${sheets.length > 1 ? 's' : ''} converted.`, warn };
  });
  return (
    <ToolShell id="pdf-to-excel" tool={tool} help={['Works best on clear tables, such as bank statements and price lists. Each page becomes a sheet.', 'Amounts become real numbers, so you can add them up. Check a few against the PDF before relying on them.', 'Long numbers such as account numbers are kept as text, so no digits are lost.']}>
      <FilePick type="pdf" files={files} onChange={setFiles} />
      <Choice label="Format" value={type} onChange={setType} options={[['xlsx', 'Excel (.xlsx)'], ['csv', 'CSV']]} />
      <Go tool={tool} disabled={!files.length} onClick={go}>Convert to Excel</Go>
    </ToolShell>
  );
}
