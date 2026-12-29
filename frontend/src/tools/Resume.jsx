import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Plus, Trash2 } from 'lucide-react';
import PdfPreview from '../components/PdfPreview';
import { ToolShell, useTool } from '../components/ToolShell';
import { cx, Field } from '../components/ui';
import { useDraft } from '../lib/draft';
import { download } from '../lib/files';
import { resumePdf, templates } from '../lib/resumePdf';

const job = { role: '', place: '', when: '', points: '' }; const edu = { degree: '', school: '', when: '', grade: '' }; const proj = { name: '', points: '' };
const blank = { template: 'clean', name: '', title: '', email: '', phone: '', location: '', link: '', summary: '', skills: '', languages: '', certificates: '', jobs: [job], study: [edu], projects: [] };
const example = { name: 'Ananya Mishra', title: 'Accounts Executive', email: 'ananya@example.com', phone: '+91 98000 00000', location: 'Agra, Uttar Pradesh', link: '',
  summary: 'Accounts executive with four years of experience in GST filing, vendor payments and monthly closing for a manufacturing company.', skills: 'Tally Prime, GST returns, TDS, Excel, Bank reconciliation', languages: 'Hindi, English', certificates: 'Tally Certified Professional, 2021',
  jobs: [{ role: 'Accounts Executive', place: 'Example Foods Pvt Ltd, Agra', when: 'Apr 2022 – Present', points: 'File GSTR-1 and GSTR-3B for two registrations every month\nCut month-end closing from nine days to five\nReconcile four bank accounts and 120 vendor ledgers' }, { role: 'Accounts Assistant', place: 'Sample Traders, Mathura', when: 'Jul 2020 – Mar 2022', points: 'Entered purchase and sales bills in Tally\nPrepared payment reminders and followed up on dues' }],
  study: [{ degree: 'B.Com', school: 'Dr. Bhimrao Ambedkar University, Agra', when: '2017 – 2020', grade: '68%' }], projects: [] };

export default function Resume() {
  const tool = useTool('resume-builder');
  const [r, setR, clear] = useDraft('nipunantra_resume', blank);
  const [err, setErr] = useState(null);
  const set = (k) => ({ value: r[k], onChange: (e) => setR({ ...r, [k]: e.target.value }) });
  const chosen = templates.find((t) => t.id === r.template) || templates[0];
  const locked = chosen.premium && !tool.premium;
  const save = async () => {
    if (r.name.trim().length < 2) { setErr('Enter your name first.'); return; }
    setErr(null);
    const files = await tool.run(async () => { const x = await resumePdf(r, chosen.id, tool.premium); return { files: [{ name: `${r.name.trim().replace(/[\\/:*?"<>|]/g, '')} - Resume.pdf`, blob: x.blob }], message: `${x.pages} page${x.pages > 1 ? 's' : ''}.`, warn: x.asPicture ? 'Your resume has letters that had to be saved as a picture. Hiring software may not read it; English text works best.' : null }; });
    if (files) download(files[0].blob, files[0].name);
  };
  const group = (k, title, make, fields) => (
    <section className="border-t border-line pt-6">
      <h2 className="!text-xl">{title}</h2>
      {r[k].map((row, i) => (
        <div key={i} className="mt-4 rounded-xl bg-mist p-4">
          <div className="grid gap-4 sm:grid-cols-2">{fields.map(([n, label, p]) => <Field key={n} label={label} {...p} value={row[n]} onChange={(e) => setR({ ...r, [k]: r[k].map((x, j) => (j === i ? { ...x, [n]: e.target.value } : x)) })} />)}</div>
          <button type="button" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-bad" onClick={() => setR({ ...r, [k]: r[k].filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" aria-hidden />Remove</button>
        </div>
      ))}
      <button type="button" className="btn-line btn-sm mt-4" onClick={() => setR({ ...r, [k]: [...r[k], make] })}><Plus className="h-4 w-4" aria-hidden />Add {title.toLowerCase().replace(/s$/, '')}</button>
    </section>
  );
  return (
    <ToolShell id="resume-builder" tool={tool} wide help={['The text in the PDF is real text, so hiring software can read it.', 'Start each point with what you did, and add a number where you can.', 'What you type is saved in this browser only. Use “Clear” on a shared computer.']}>
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-6">
          <div className="flex flex-wrap gap-3"><button type="button" className="btn-line btn-sm" onClick={() => setR({ ...r, ...example })}>Fill with an example</button><button type="button" className="btn-line btn-sm" onClick={clear}>Clear</button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" maxLength={60} error={err} {...set('name')} /><Field label="Job title" maxLength={80} {...set('title')} /><Field label="Phone" type="tel" {...set('phone')} /><Field label="Email" type="email" {...set('email')} /><Field label="City" {...set('location')} /><Field label="LinkedIn or website" optional {...set('link')} />
          </div>
          <Field label="Summary" as="textarea" rows={3} maxLength={900} hint="Two or three lines about your experience" {...set('summary')} />
          {group('jobs', 'Jobs', job, [['role', 'Job title'], ['place', 'Company and city'], ['when', 'Dates', { placeholder: 'Apr 2022 – Present' }], ['points', 'What you did, one point per line', { as: 'textarea', rows: 4, className: 'sm:col-span-2' }]])}
          {group('study', 'Education', edu, [['degree', 'Course'], ['school', 'College or school'], ['when', 'Years'], ['grade', 'Marks', { optional: true }]])}
          {group('projects', 'Projects', proj, [['name', 'Project name', { className: 'sm:col-span-2' }], ['points', 'Details, one point per line', { as: 'textarea', rows: 3, className: 'sm:col-span-2' }]])}
          <section className="space-y-4 border-t border-line pt-6"><Field label="Skills" hint="Separate with commas" {...set('skills')} /><Field label="Languages" optional {...set('languages')} /><Field label="Certificates" optional as="textarea" rows={2} hint="One per line" {...set('certificates')} /></section>
        </div>
        <div className="space-y-4 lg:sticky lg:top-20 lg:h-fit">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Template">{templates.map((t) => <button key={t.id} type="button" aria-pressed={chosen.id === t.id} onClick={() => setR({ ...r, template: t.id })} className={cx('inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold', chosen.id === t.id ? 'border-brand bg-brand/10 text-brand' : 'border-line text-body')}><span className="h-3 w-3 rounded-full" style={{ background: t.accent }} />{t.name}{t.premium && !tool.premium && <Lock className="h-3.5 w-3.5" aria-label="Premium" />}</button>)}</div>
          {locked ? <Link className="btn w-full" to="/pricing#premium">Get Premium to use this template</Link> : <button type="button" className="btn w-full" disabled={tool.busy} onClick={save}>Download PDF</button>}
          <div className="max-h-[75vh] overflow-y-auto"><PdfPreview deps={[JSON.stringify(r), tool.premium]} make={() => resumePdf(r.name || r.summary || r.title ? r : { ...r, ...example }, chosen.id, tool.premium)} /></div>
          {!r.name && <p className="text-sm">Showing an example until you add your name.</p>}
        </div>
      </div>
    </ToolShell>
  );
}
