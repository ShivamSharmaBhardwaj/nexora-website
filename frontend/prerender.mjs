/* After "vite build": writes every public page as finished HTML into dist/pages.json, and llms.txt for AI readers. */
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const m = await import(pathToFileURL(path.resolve('.ssr/entry-server.js')));
const seed = JSON.parse(fs.readFileSync('../backend/seed_products.json', 'utf8')).map(({ old_titles, ...p }) => ({ ...p, video_url: '', is_active: true, is_upcoming: false }));
const today = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10);
const old = fs.existsSync('seo-dates.json') ? JSON.parse(fs.readFileSync('seo-dates.json', 'utf8')) : {};
const pages = {}; const dates = {};
for (const p of m.publicPaths()) {
  const h = m.head(p); const html = await m.render(p, seed);
  const words = html.replace(/<[^>]+>/g, ' ').split(/\s+/).length; const sum = zlib.crc32(html.replace(/(main-|assets\/)[\w-]+/g, '') + h.title + h.description);
  dates[p] = { sum, date: old[p]?.sum === sum ? old[p].date : today };
  pages[p] = { title: h.title, description: h.description, ld: h.ld, date: dates[p].date, html };
  if (words < 120) console.warn('few words:', p, words);
  if (h.title.length > 70 || h.description.length > 170 || h.description.length < 50) console.warn('length:', p, h.title.length, h.description.length);
}
fs.writeFileSync('dist/pages.json', JSON.stringify({ products: seed, pages })); fs.writeFileSync('seo-dates.json', JSON.stringify(dates, null, 1));

// Plain text for AI readers. Google says it does not use such a file; some other readers may.
const S = '%SITE%'; const { company: c, software, guides, guideOrder, general, packages } = m; const rs = (n) => `₹${n.toLocaleString('en-IN')}`;
const short = `# ${c.name}\n\n> Software company in Agra, India, started in March 2024 by ${c.founder.name}. Business software with live demos, and websites.\n\nPhone and WhatsApp: ${c.phone}. Email: ${c.email}. Hours: ${c.hours}.\n\n## Software\n${Object.entries(software).map(([k, s]) => `- [${s.name}](${S}/products/${k}): ${s.answer.split('. ')[0]}. ${s.from ? `From ${rs(s.from)}` : 'Price by written quote'}. [Live demo](${S}/demos/${k})`).join('\n')}\n\n## Websites\n${packages.map((p) => `- ${p.name}: from ${p.price}, usually ${p.time}`).join('\n')}\n\n## Guides\n${guideOrder.map((k) => `- [${guides[k].title}](${S}/guides/${k}): ${guides[k].answer.split('. ')[0]}.`).join('\n')}\n\n## More\n- [Questions and answers](${S}/faq)\n- [About](${S}/about)\n- [Prices](${S}/pricing)\n- [Free PDF, image and resume tools](${S}/tools)\n- [Everything in one text](${S}/llms-full.txt)\n`;
const table = (t) => (t ? `\n| ${t.head.join(' | ')} |\n|${t.head.map(() => '---').join('|')}|\n${t.rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}\n` : '');
const qa = (l) => l.map(([q, a]) => `**${q}**\n${a}`).join('\n\n');
const full = `${short}\n\n# Questions\n\n${qa(general)}\n\n${Object.entries(software).map(([k, s]) => `# ${s.name}\n${S}/products/${k}\n\n${s.answer}\n\nFor: ${s.fit}\nPrice: ${s.from ? `from ${rs(s.from)}` : 'written quote'}\nRuns: ${s.runs}\n\n${s.parts.map(([t, d]) => `- ${t}: ${d}`).join('\n')}\n\n${qa(s.faq)}`).join('\n\n')}\n\n${guideOrder.map((k) => { const g = guides[k]; return `# ${g.title}\n${S}/guides/${k}\nUpdated ${g.updated}\n\n${g.answer}\n\n${g.sections.map((x) => `## ${x.h}\n${[...(x.p || []), ...(x.list || []).map((l) => `- ${l}`)].join('\n')}${table(x.table)}`).join('\n\n')}\n\n${qa(g.faq)}${g.sources.length ? `\n\nSources: ${g.sources.map((s) => s.join(' ')).join('; ')}` : ''}`; }).join('\n\n')}\n`;
fs.writeFileSync('dist/llms.txt', short); fs.writeFileSync('dist/llms-full.txt', full);
// smaller copies for slow connections
let n = 0; const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(js|css|json|svg|txt|bcmap)$/.test(f.name) && f.name !== 'pages.json' && fs.statSync(p).size > 1400) { fs.writeFileSync(`${p}.gz`, zlib.gzipSync(fs.readFileSync(p), { level: 9 })); n += 1; } } }; for (const d of ['dist/assets', 'dist/live']) if (fs.existsSync(d)) walk(d);
console.log(Object.keys(pages).length, 'pages written,', n, 'files packed');
