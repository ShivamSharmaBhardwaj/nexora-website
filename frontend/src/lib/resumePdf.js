import { createWriter, credit } from './writer';

export const templates = [
  { id: 'clean', name: 'Clean', accent: '#0B4FE0' }, { id: 'classic', name: 'Classic', accent: '#1b2333', serif: true, center: true }, { id: 'compact', name: 'Compact', accent: '#0B6E5B', body: 9 },
  { id: 'header', name: 'Header band', accent: '#0B1B45', band: true, premium: true }, { id: 'sidebar', name: 'Sidebar', accent: '#17375E', side: true, premium: true }, { id: 'serif', name: 'Editorial', accent: '#8A2B2B', serif: true, premium: true },
];
const list = (s) => s.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
const bullets = (s) => s.split('\n').map((x) => x.replace(/^[\s•*-]+/, '').trim()).filter(Boolean);

export async function resumePdf(r, id, plain) {
  const t = templates.find((x) => x.id === id) || templates[0];
  const d = await createWriter({ serif: t.serif, sample: JSON.stringify(r) });
  const f = t.body || 10; const lh = f * 1.42; const m = 46; const bottom = d.h - 42; const grey = '#4a5568';
  const sideW = 178;

  const column = (x, w, y, color = '#1b2333') => {
    const c = { p: 0, y, x, w,
      room(h) { if (c.y + h > bottom) { c.p += 1; c.y = m + 6; d.ensure(c.p); } },
      para(s, o = {}) { const z = o.size || f; for (const l of d.wrap(s, z, o.bold, w - (o.indent || 0))) { c.room(z * 1.42); d.text(c.p, l, x + (o.indent || 0), c.y + z, z, { bold: o.bold, color: o.color || color }); c.y += z * 1.42; } },
      head(s, tone = t.accent, line = true) {
        c.y += f * 1.1; c.room(f * 5);
        d.text(c.p, s, t.center ? x + w / 2 : x, c.y + f * 1.25, f * 1.25, { bold: true, color: tone, align: t.center ? 'center' : undefined });
        c.y += f * 1.75; if (line) d.rect(c.p, x, c.y, w, 0.8, tone); c.y += f * 0.6;
      },
      entry(left, right, sub, points) {
        const rw = right ? d.width(right, f * 0.95) + 10 : 0;
        const lines = d.wrap(left, f * 1.05, true, w - rw);
        c.room(lines.length * lh + (sub ? lh : 0) + (points.length ? lh : 0));
        if (right) d.text(c.p, right, x + w, c.y + f, f * 0.95, { color: grey, align: 'right' });
        lines.forEach((l) => { d.text(c.p, l, x, c.y + f, f * 1.05, { bold: true, color }); c.y += lh; });
        if (sub) c.para(sub, { color: grey });
        for (const b of points) d.wrap(b, f, false, w - 12).forEach((l, i) => { c.room(lh); if (!i) d.text(c.p, '•', x + 1, c.y + f, f, { color: t.accent }); d.text(c.p, l, x + 12, c.y + f, f, { color }); c.y += lh; });
        c.y += f * 0.55;
      } };
    return c;
  };

  const contact = [r.phone, r.email, r.location, r.link].filter(Boolean);
  let main;
  if (t.side) {
    const s = column(24, sideW - 44, 40, '#ffffff');
    s.para(r.name, { size: 19, bold: true }); if (r.title) { s.y += 3; s.para(r.title, { size: 10.5, color: '#c9d8ee' }); }
    const part = (h, rows) => { if (rows.length) { s.head(h, '#ffffff'); rows.forEach((x) => { s.para(x, { size: f * 0.95 }); s.y += 2; }); } };
    part('Contact', contact); part('Skills', list(r.skills)); part('Languages', list(r.languages)); part('Certificates', bullets(r.certificates));
    main = column(sideW + 26, d.w - sideW - 26 - 40, 24);
    main.sideEnd = s.p;
  } else {
    let y = m;
    if (t.band) {
      const names = d.wrap(r.name, 24, true, d.w - m * 2); const info = d.wrap(contact.join('   |   '), 9.5, false, d.w - m * 2);
      const h = 30 + names.length * 28 + (r.title ? 18 : 0) + info.length * 14 + 14;
      d.rect(0, 0, 0, d.w, h, t.accent); y = 46;
      names.forEach((l) => { d.text(0, l, m, y, 24, { bold: true, color: '#ffffff' }); y += 28; });
      if (r.title) { d.text(0, r.title, m, y - 6, 12, { color: '#c9d8ee' }); y += 14; }
      info.forEach((l) => { d.text(0, l, m, y, 9.5, { color: '#ffffff' }); y += 14; }); y = h + 4;
    } else {
      const at = t.center ? [d.w / 2, 'center'] : [m, undefined];
      d.wrap(r.name, 24, true, d.w - m * 2).forEach((l) => { d.text(0, l, at[0], y + 20, 24, { bold: true, color: t.accent, align: at[1] }); y += 29; });
      if (r.title) { d.text(0, r.title, at[0], y + 10, 12, { color: grey, align: at[1] }); y += 18; }
      d.wrap(contact.join('   |   '), 9.5, false, d.w - m * 2).forEach((l) => { d.text(0, l, at[0], y + 9, 9.5, { color: grey, align: at[1] }); y += 14; });
    }
    main = column(m, d.w - m * 2, y);
  }
  if (r.summary.trim()) { main.head('Summary'); main.para(r.summary.trim()); }
  const jobs = r.jobs.filter((j) => j.role || j.place);
  if (jobs.length) { main.head('Experience'); jobs.forEach((j) => main.entry(j.role || j.place, j.when, j.role ? j.place : '', bullets(j.points))); }
  const study = r.study.filter((e) => e.degree || e.school);
  if (study.length) { main.head('Education'); study.forEach((e) => main.entry(e.degree || e.school, e.when, [e.degree && e.school, e.grade].filter(Boolean).join(', '), [])); }
  const projects = r.projects.filter((p) => p.name);
  if (projects.length) { main.head('Projects'); projects.forEach((p) => main.entry(p.name, '', '', bullets(p.points))); }
  if (!t.side) {
    if (list(r.skills).length) { main.head('Skills'); main.para(list(r.skills).join(', ')); }
    if (bullets(r.certificates).length) { main.head('Certificates'); bullets(r.certificates).forEach((c) => main.para(c)); }
    if (list(r.languages).length) { main.head('Languages'); main.para(list(r.languages).join(', ')); }
  } else d.pages.forEach((ops) => ops.unshift({ k: 'r', x: 0, y: 0, w: sideW, h: d.h, color: t.accent }));
  if (!plain) credit(d);
  if (t.side && !plain) d.pages.forEach((ops) => { const c = ops.at(-1); c.x = sideW + (d.w - sideW) / 2 - d.width(c.s, c.size) / 2; });
  return { blob: await d.finish(`${r.name} - Resume`), pages: d.pages.length, asPicture: d.asPicture };
}
