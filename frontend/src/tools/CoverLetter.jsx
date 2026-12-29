import { useState } from 'react';
import { Go, ToolShell, useTool } from '../components/ToolShell';
import { Choice, Field, useToast } from '../components/ui';
import { useDraft } from '../lib/draft';

const blank = { name: '', email: '', phone: '', city: '', company: '', role: '', manager: '', years: '', skills: '', win: '', why: '', tone: 'formal' };
const dot = (s) => (s && !/[.!?]$/.test(s) ? `${s}.` : s);
const low = (s) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

function compose(f) {
  const skills = f.skills.split(',').map((s) => s.trim()).filter(Boolean);
  const listed = skills.length > 1 ? `${skills.slice(0, -1).join(', ')} and ${skills.at(-1)}` : skills[0];
  const co = f.company.trim(); const role = f.role.trim();
  const open = { formal: `I am writing to apply for the position of ${role} at ${co}.`, friendly: `I would like to be your next ${role}, and here is why I think it would work.`, direct: `Please consider me for the ${role} position at ${co}.` }[f.tone];
  const years = f.years ? ` I have ${f.years} year${+f.years === 1 ? '' : 's'} of experience${listed ? `, mainly in ${listed}` : ''}.` : listed ? ` My strengths are ${listed}.` : '';
  const win = f.win.trim() && { formal: `In my recent work, I ${dot(low(f.win.trim().replace(/^I /, '')))}`, friendly: `One thing I am proud of: I ${dot(low(f.win.trim().replace(/^I /, '')))}`, direct: `Recently, I ${dot(low(f.win.trim().replace(/^I /, '')))}` }[f.tone];
  const why = f.why.trim() && `I am interested in ${co} because ${dot(low(f.why.trim().replace(/^because /i, '')))}`;
  const close = { formal: 'I would welcome the opportunity to discuss my application. Thank you for your time and consideration.', friendly: 'I would be glad to talk whenever it suits you. Thank you for reading this.', direct: 'I am available for an interview at your convenience. Thank you for your time.' }[f.tone];
  return [`Dear ${f.manager.trim() || 'Hiring Manager'},`, open + years, win, why, close, `${f.tone === 'friendly' ? 'Warm regards' : 'Yours sincerely'},\n${f.name.trim()}`].filter(Boolean).join('\n\n');
}

export default function CoverLetter() {
  const tool = useTool('cover-letter');
  const toast = useToast();
  const [f, setF, clear] = useDraft('nipunantra_letter', blank);
  const [letter, setLetter] = useState('');
  const [errors, setErrors] = useState({});
  const bind = (k) => ({ value: f[k], error: errors[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const write = () => {
    const e = {}; ['name', 'role', 'company'].forEach((k) => { if (!f[k].trim()) e[k] = 'Needed for the letter'; });
    setErrors(e); if (Object.keys(e).length) return;
    setLetter(compose(f)); tool.reset(); setTimeout(() => document.getElementById('letter')?.scrollIntoView({ behavior: 'smooth' }), 50);
  };
  const contact = [f.phone, f.email, f.city].map((x) => x.trim()).filter(Boolean).join('   |   ');
  const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const name = `${f.name.trim().replace(/[\\/:*?"<>|]/g, '')} - Cover letter`;
  const save = (type) => tool.run(async () => {
    if (type === 'docx') {
      const D = await import('docx');
      const P = (text, o = {}) => new D.Paragraph({ spacing: { after: o.after ?? 200 }, children: String(text).split('\n').map((l, i) => new D.TextRun({ text: l, break: i ? 1 : 0, bold: o.bold, size: o.size || 22, color: o.color, font: 'Calibri' })) });
      const kids = [P(f.name, { bold: true, size: 32, after: 40 }), P(contact, { color: '555555', size: 20, after: 360 }), P(today), ...letter.split(/\n{2,}/).map((x) => P(x))];
      return [{ name: `${name}.docx`, blob: await D.Packer.toBlob(new D.Document({ sections: [{ children: kids, footers: tool.premium ? undefined : { default: new D.Footer({ children: [P('Made with Nipunantra', { size: 15, color: '7a859c' })] }) } }] })) }];
    }
    const { createWriter, credit } = await import('../lib/writer');
    const d = await createWriter({ sample: letter + JSON.stringify(f) });
    const m = 68; let p = 0; let y = m;
    d.text(0, f.name, m, y + 12, 18, { bold: true }); y += 28; d.text(0, contact, m, y + 4, 9.5, { color: '#4a5568' }); y += 40; d.text(0, today, m, y, 10.5); y += 28;
    d.wrap(letter, 10.5, false, d.w - m * 2).forEach((l) => { if (y > d.h - m) { p += 1; y = m; } d.text(p, l, m, y, 10.5); y += 16.5; });
    if (!tool.premium) credit(d);
    return { files: [{ name: `${name}.pdf`, blob: await d.finish(name) }], warn: d.asPicture ? 'Your letter uses Hindi or another script, so it was saved as a picture. Choose Word if it needs to stay editable.' : null };
  });
  return (
    <ToolShell id="cover-letter" tool={tool} help={['This fills your own details into a well-structured letter. Read it once and add something specific to the job.', 'Keep it to one page.', 'What you type is saved in this browser only.']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" {...bind('name')} /><Field label="Position" {...bind('role')} /><Field label="Company" {...bind('company')} /><Field label="Addressed to" optional placeholder="Ms Kapoor" {...bind('manager')} />
        <Field label="Phone" optional type="tel" {...bind('phone')} /><Field label="Email" optional type="email" {...bind('email')} /><Field label="City" optional {...bind('city')} /><Field label="Years of experience" optional type="number" min="0" max="60" {...bind('years')} />
      </div>
      <Field label="Main skills" optional hint="Separate with commas" {...bind('skills')} />
      <Field label="Something you achieved" optional as="textarea" rows={2} placeholder="Reduced late deliveries by a third in six months" {...bind('win')} />
      <Field label="Why this company?" optional as="textarea" rows={2} placeholder="You are opening a second plant and I have set one up before" {...bind('why')} />
      <Choice label="Tone" value={f.tone} onChange={(tone) => setF({ ...f, tone })} options={[['formal', 'Formal'], ['friendly', 'Friendly'], ['direct', 'Direct']]} />
      <div className="flex flex-wrap gap-3"><button type="button" className="btn" onClick={write}>{letter ? 'Write it again' : 'Write my letter'}</button><button type="button" className="btn-line" onClick={() => { clear(); setLetter(''); tool.reset(); }}>Clear</button></div>
      {letter && <div id="letter" className="scroll-mt-20 space-y-4 border-t border-line pt-6"><Field label="Your letter. Edit anything you like." as="textarea" rows={16} value={letter} onChange={(e) => setLetter(e.target.value)} />
        <div className="flex flex-wrap gap-3"><Go tool={tool} onClick={() => save('pdf')}>Save as PDF</Go><button type="button" className="btn-line" disabled={tool.busy} onClick={() => save('docx')}>Save as Word</button><button type="button" className="btn-line" onClick={() => navigator.clipboard.writeText(letter).then(() => toast('Letter copied'), () => toast('Copying was blocked by the browser', true))}>Copy text</button></div></div>}
    </ToolShell>
  );
}
