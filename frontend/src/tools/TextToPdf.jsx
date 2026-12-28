import { useState } from 'react';
import { Go, ToolShell, useTool } from '../components/ToolShell';
import { Choice, Field } from '../components/ui';

const papers = { A4: [595.28, 841.89], Letter: [612, 792], A5: [419.53, 595.28] };

export default function TextToPdf() {
  const tool = useTool('text-to-pdf');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [o, setO] = useState({ paper: 'A4', serif: false, size: 11, numbers: true });
  const go = () => tool.run(async (say) => {
    say('Laying out pages');
    const { createWriter, credit } = await import('../lib/writer');
    const d = await createWriter({ size: papers[o.paper], serif: o.serif, sample: title + text });
    const m = o.paper === 'A5' ? 40 : 60; const lh = o.size * 1.5;
    let p = 0; let y = m + o.size;
    const line = (s, size, bold, h) => { if (y > d.h - m) { p += 1; y = m + o.size; } d.text(p, s, m, y, size, { bold }); y += h; };
    if (title.trim()) { y += o.size * 0.6; d.wrap(title.trim(), o.size * 1.8, true, d.w - m * 2).forEach((l) => line(l, o.size * 1.8, true, o.size * 2.3)); y += o.size * 0.6; }
    d.wrap(text.trimEnd(), o.size, false, d.w - m * 2).forEach((l) => line(l, o.size, false, lh));
    if (o.numbers && d.pages.length > 1) d.pages.forEach((_, i) => d.text(i, `${i + 1} of ${d.pages.length}`, d.w - m, d.h - 30, 8.5, { color: '#5b6780', align: 'right' }));
    if (!tool.premium) credit(d);
    return { files: [{ name: `${title.trim().replace(/[\\/:*?"<>|]/g, '').slice(0, 60) || 'document'}.pdf`, blob: await d.finish(title.trim() || 'Document') }], message: `${d.pages.length} page${d.pages.length > 1 ? 's' : ''}.`, warn: d.asPicture ? 'Your text uses Hindi or another script, so the pages were saved as pictures to keep the letters correct. The text cannot be selected.' : null };
  });
  return (
    <ToolShell id="text-to-pdf" tool={tool} help={['Leave an empty line between paragraphs.', 'English text stays selectable. Hindi and other scripts are saved as a picture so that joined letters come out right.']}>
      <Field label="Title" optional maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} />
      <Field label="Text" as="textarea" rows={12} maxLength={200000} value={text} onChange={(e) => setText(e.target.value)} hint={`${text.trim() ? text.trim().split(/\s+/).length : 0} words`} />
      <div className="grid gap-5 sm:grid-cols-3">
        <Choice label="Page" value={o.paper} onChange={(paper) => setO({ ...o, paper })} options={Object.keys(papers)} />
        <Choice label="Letter style" value={o.serif} onChange={(serif) => setO({ ...o, serif })} options={[[false, 'Plain'], [true, 'Book']]} />
        <Choice label="Text size" value={o.size} onChange={(size) => setO({ ...o, size })} options={[[10, 'Small'], [11, 'Normal'], [14, 'Large']]} />
      </div>
      <Go tool={tool} disabled={!text.trim()} onClick={go}>Create PDF</Go>
    </ToolShell>
  );
}
