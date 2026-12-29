// The built-in assistant. It needs no internet and no AI key: it reads the tasks it is given and answers from them.
import { add, between, dow, parse, ymd } from './dates.js';
import { scoreOf, tally } from './stats.js';

const done = (t) => t.status === 'Completed'; const isLate = (t, now) => !done(t) && !!t.due_date && t.due_date < now;
export const isHindi = (s) => /[\u0900-\u097f]/.test(s || '');

// ---------- names, in either script ----------
const C = { क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'n', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'f', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh', ष: 'sh', स: 's', ह: 'h',
  अ: 'a', आ: 'a', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n', 'ँ': 'n', 'ृ': 'ri', ऋ: 'ri' };
export const roman = (s) => [...s.normalize('NFD').replace(/\u093c/g, '')].map((c) => C[c] ?? (/[\u0900-\u097f]/.test(c) ? '' : c)).join('');
const plain = (s) => roman(s.toLowerCase()).replace(/ph/g, 'f').replace(/w/g, 'v').replace(/aa+/g, 'a').replace(/ee+/g, 'i').replace(/oo+/g, 'u').replace(/[^a-z]/g, '');
function near(a, b) {
  if (a === b) return true; if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i += 1; let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j += 1;
  return i > 0 && Math.max(a.length, b.length) - i - j <= 1;
}
const WORD = /[\p{L}\p{M}]+/gu;
/** People named in the text, with where the name stands. */
export function findPeople(text, people) {
  const words = [...text.matchAll(WORD)].map((m) => ({ at: m.index, len: m[0].length, w: plain(m[0]) })); const out = [];
  for (const p of people) {
    const [first, ...rest] = p.name.split(/\s+/).map(plain); const i = words.findIndex((x) => near(x.w, first)); if (i < 0) continue;
    const last = rest.at(-1); const full = last && words[i + 1] && near(words[i + 1].w, last); const same = people.filter((o) => plain(o.name.split(/\s+/)[0]) === first).length;
    if (same > 1 && !full) { out.push({ p, at: words[i].at, len: words[i].len, unsure: true }); continue; }
    out.push({ p, at: words[i].at, len: full ? words[i + 1].at + words[i + 1].len - words[i].at : words[i].len });
  }
  return out.sort((a, b) => a.at - b.at);
}

// ---------- dates ----------
const DAYS = [['sunday', 'ravivar', 'itvar', 'रविवार', 'इतवार'], ['monday', 'somvar', 'सोमवार'], ['tuesday', 'mangalvar', 'mangal', 'मंगलवार', 'मंगल'], ['wednesday', 'budhvar', 'बुधवार'], ['thursday', 'guruvar', 'brihaspativar', 'गुरुवार', 'गुरूवार', 'बृहस्पतिवार'], ['friday', 'shukravar', 'शुक्रवार'], ['saturday', 'shanivar', 'शनिवार']];
const MONTHS = [['january', 'jan', 'जनवरी'], ['february', 'feb', 'फरवरी', 'फ़रवरी'], ['march', 'mar', 'मार्च'], ['april', 'apr', 'अप्रैल'], ['may', 'मई'], ['june', 'jun', 'जून'], ['july', 'jul', 'जुलाई'], ['august', 'aug', 'अगस्त'], ['september', 'sept', 'sep', 'सितंबर', 'सितम्बर'], ['october', 'oct', 'अक्टूबर', 'अक्तूबर'], ['november', 'nov', 'नवंबर', 'नवम्बर'], ['december', 'dec', 'दिसंबर', 'दिसम्बर']];
const alt = (l) => l.flat().sort((a, b) => b.length - a.length).join('|'); const B = '(?<![\\p{L}\\p{M}\\d])'; const E = '(?![\\p{L}\\p{M}\\d])'; const re = (s) => new RegExp(B + s + E, 'iu');
const NUM = { ek: 1, one: 1, एक: 1, do: 2, two: 2, दो: 2, teen: 3, three: 3, तीन: 3, char: 4, four: 4, चार: 4, paanch: 5, five: 5, पांच: 5, पाँच: 5, saat: 7, seven: 7, सात: 7, das: 10, ten: 10, दस: 10 };
const num = (s) => NUM[s.toLowerCase()] || Number(s.replace(/[०-९]/g, (d) => '०१२३४५६७८९'.indexOf(d))); const N = `([0-9०-९]{1,2}|${Object.keys(NUM).join('|')})`;
const TAIL = '(?:\\s*(?:tak|तक|ko|को))?'; const HEAD = '(?:(?:by|before|on|due|till|until)\\s+)?';
const weekday = (w) => DAYS.findIndex((l) => l.includes(w.toLowerCase().replace(/vaar$|war$/, 'var')) || l.includes(w.toLowerCase()));
const nextDay = (now, d) => add(now, ((d - dow(now) + 7) % 7) || 7); const DAYWORD = `(${alt(DAYS)}|somwar|budhwar|guruwar|shukrawar|shaniwar|raviwar|mangalwar|shukrwar)`;
function dated(now, day, month, year) { let y = year || parse(now).getFullYear(); if (y < 100) y += 2000; const d = new Date(y, month, day); if (d.getMonth() !== month) return null; const s = ymd(d); return !year && s < now ? ymd(new Date(y + 1, month, day)) : s; }
const RULES = [
  [re(`${HEAD}(day after tomorrow|parson|parso|परसों|परसो)${TAIL}`), (_, now) => add(now, 2)], [re(`${HEAD}(today|tonight|aaj|आज)${TAIL}`), (_, now) => now], [re(`${HEAD}(tomorrow|kal|कल)${TAIL}`), (_, now) => add(now, 1)],
  [re(`${HEAD}([0-9]{1,2})[/.-]([0-9]{1,2})(?:[/.-]([0-9]{2,4}))?${TAIL}`), (m, now) => dated(now, +m[1], +m[2] - 1, +m[3] || 0)],
  [re(`${HEAD}([0-9०-९]{1,2})(?:st|nd|rd|th)?\\s+(${alt(MONTHS)})(?:\\s+([0-9]{4}))?${TAIL}`), (m, now) => dated(now, num(m[1]), MONTHS.findIndex((l) => l.includes(m[2].toLowerCase())), +m[3] || 0)],
  [re(`${HEAD}(${alt(MONTHS)})\\s+([0-9]{1,2})(?:st|nd|rd|th)?${TAIL}`), (m, now) => dated(now, +m[2], MONTHS.findIndex((l) => l.includes(m[1].toLowerCase())), 0)],
  [re(`(?:in\\s+|within\\s+)?${N}\\s*(?:days?|din|दिन|दिनों)(?:\\s*(?:mein|me|में|baad|बाद|ke andar|के अंदर))?${TAIL}`), (m, now) => add(now, num(m[1]))], [re(`(?:in\\s+|within\\s+)?${N}\\s*(?:weeks?|hafte|हफ्ते|हफ़्ते|सप्ताह)(?:\\s*(?:mein|me|में|baad|बाद))?${TAIL}`), (m, now) => add(now, num(m[1]) * 7)],
  [re(`${HEAD}(?:the\\s+)?(end of (?:the )?month|month end|mahine ke ant|महीने के अंत|महीने के आखिर)${TAIL}`), (_, now) => { const d = parse(now); return ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }],
  [re(`${HEAD}(next week|agle hafte|अगले हफ्ते|अगले हफ़्ते|अगले सप्ताह)${TAIL}`), (_, now) => nextDay(now, 1)], [re(`${HEAD}(?:this\\s+|next\\s+|is\\s+|इस\\s+|अगले\\s+)?${DAYWORD}${TAIL}`), (m, now) => nextDay(now, weekday(m[1]))],
];
export function findDate(text, now) { for (const [r, f] of RULES) { const m = text.match(r); const d = m && f(m, now); if (d) return { date: d, at: m.index, len: m[0].length }; } return null; }

const HIGH = re('(urgent(?:ly)?|asap|high priority|important|immediately|zaroori|jaruri|zaruri|turant|jaldi|ज़रूरी|जरूरी|तुरंत|जल्दी|अर्जेंट|महत्वपूर्ण)'); const LOW = re('(low priority|no hurry|aaram se|आराम से|कम ज़रूरी)');
const REPEAT = [[re('(every day|everyday|daily|roz(?:ana)?|har din|रोज़ाना|रोजाना|रोज़|रोज|हर दिन|प्रतिदिन)'), 'Daily'], [re('(every week|weekly|har hafte|हर हफ्ते|हर हफ़्ते|साप्ताहिक)'), 'Weekly'], [re('(every month|monthly|har mahine|हर महीने|मासिक)'), 'Monthly']]; const EVERYDAY = re(`(?:every|har|हर)\\s+${DAYWORD}(?:\\s*(?:ko|को))?`);
const LEAD = /^(?:please|pls|kindly|tell|ask|remind|assign|give|to|that|and|for|कृपया|और|कि|ki|bolo|kaho|बोलो|कहो|को|ko|se|से|ne|ने|,|:|-|\s)+(?![\p{L}\p{M}])/iu; const AFTER_NAME = /^\s*(?:ji|जी)?\s*(?:(?:ko|को|se|से)\s*(?:bol(?:o| do| dena)?|kah(?:o| do| dena)?|बोलो|बोल दो|कहो|कह दो|कहना|बताओ|bata do)?(?:\s*(?:ki|कि))?|to|will|should|must|has to|needs to)(?![\p{L}\p{M}])/iu;

/** One sentence -> a draft task. Nothing is created; the person confirms the draft first. */
export function readTask(text, people, now) {
  let s = text.trim().replace(/^[\s\-*•]+|^\d+[.)]\s+/g, ''); const src = s; const cut = (at, len) => { s = `${s.slice(0, at)} ${s.slice(at + len)}`; };
  const t = { title: '', assignees: [], unsure: [], due_date: null, priority: 'Medium', frequency: 'One Time', language: isHindi(src) ? 'hi' : 'auto', guessed: [] };
  const ev = s.match(EVERYDAY); if (ev) { t.frequency = 'Weekly'; t.day_of_week = DAYS[weekday(ev[1])][0].replace(/^./, (c) => c.toUpperCase()); cut(ev.index, ev[0].length); } else for (const [r, f] of REPEAT) { const m = s.match(r); if (m) { t.frequency = f; cut(m.index, m[0].length); break; } }
  const d = findDate(s, now); if (d) { t.due_date = d.date; cut(d.at, d.len); } else if (t.frequency === 'One Time') { t.due_date = add(now, 1); t.guessed.push('due_date'); }
  if (t.frequency !== 'One Time') { t.start_date = t.due_date || now; t.due_date = null; if (t.frequency === 'Monthly') t.day_of_month = parse(t.start_date).getDate(); }
  const hi = s.match(HIGH); const lo = !hi && s.match(LOW); const pr = hi || lo; if (pr) { t.priority = hi ? 'High' : 'Low'; cut(pr.index, pr[0].length); }
  const found = findPeople(s, people); const sure = found.filter((f) => !f.unsure); t.unsure = found.filter((f) => f.unsure).map((f) => f.p.name);
  // A person is the doer when the name opens the sentence or is told to do it; "quotation for Ritu" keeps the name in the title.
  for (const f of sure) { const before = s.slice(0, f.at).trim(); const rest = s.slice(f.at + f.len); const m = rest.match(AFTER_NAME); if (!before || LEAD.test(`${before} x`) && !before.replace(LEAD, '') || m || /(?:assign(?:ed)? to|tell|ask|remind|give(?: it)? to|for|and|aur|और|,)$/i.test(before)) { t.assignees.push(f.p.mobile); f.cut = [f.at, f.len + (m ? m[0].length : 0)]; } }
  if (!t.assignees.length && sure.length === 1) { t.assignees.push(sure[0].p.mobile); t.guessed.push('assignees'); }
  for (const f of [...sure].reverse()) if (f.cut) { s = `${s.slice(0, f.cut[0])} ${s.slice(f.cut[0] + f.cut[1])}`; }
  s = s.replace(/\s+/g, ' ').replace(/\s+([,.।])/g, '$1').trim(); for (let i = 0; i < 4; i += 1) s = s.replace(LEAD, '').replace(/\s*(?:assign(?:ed)? to|for|to|by|on|और|aur|and|[,.।:;-])\s*$/i, '').trim();
  t.title = (s || src).replace(/^./u, (c) => c.toUpperCase()).slice(0, 200); return t;
}
export const readTasks = (text, people, now) => text.split(/\n+|(?<=[.।;])\s+(?=[\p{Lu}\u0900-\u097f\d])/u).map((x) => x.trim()).filter((x) => x.length > 4).slice(0, 25).map((x) => readTask(x, people, now));

// ---------- learning from past work ----------
const STOP = new Set('the a an and or to of for in on at is with from by ka ki ke ko se me mein karo karna kar dena do send check please का की के को से में और करें करो करना है दे दो'.split(' ')); const tokens = (s) => [...new Set((s.toLowerCase().match(WORD) || []).filter((w) => w.length > 1 && !STOP.has(w)))];
const alike = (a, b) => { const x = tokens(a); const y = new Set(tokens(b)); const n = x.filter((w) => y.has(w)).length; return x.length && y.size ? n / Math.sqrt(x.length * y.size) : 0; };
const median = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };
/** Who, when and how long, judged from similar tasks done before. */
export function suggest(title, tasks, people, now) {
  if (tokens(title).length < 1) return null; const live = new Set(people.map((p) => p.mobile)); const sim = tasks.map((t) => ({ t, s: alike(title, t.title) })).filter((x) => x.s >= 0.5).sort((a, b) => b.s - a.s).slice(0, 60); const same = sim.filter((x) => !done(x.t) && x.s > 0.85).slice(0, 3).map((x) => x.t); if (!sim.length) return { similar: 0, duplicates: [], people: lightest(tasks, people, now).slice(0, 2) };
  const by = new Map(); for (const { t } of sim) if (done(t) && live.has(t.assigned_to)) { const b = by.get(t.assigned_to) || { n: 0, ok: 0 }; b.n += 1; if (!t.due_date || t.completed_date <= t.due_date) b.ok += 1; by.set(t.assigned_to, b); }
  const load = Object.fromEntries(people.map((p) => [p.mobile, tasks.filter((t) => t.assigned_to === p.mobile && !done(t)).length])); const rank = [...by].map(([m, b]) => ({ mobile: m, name: people.find((p) => p.mobile === m).name, done: b.n, on_time: b.ok, open: load[m], v: (b.ok + 1) / (b.n + 2) + Math.min(b.n, 5) * 0.06 - load[m] * 0.03 })).sort((a, b) => b.v - a.v).slice(0, 2);
  const took = sim.filter((x) => done(x.t) && x.t.created_date && x.t.completed_date).map((x) => Math.max(1, between(x.t.created_date, x.t.completed_date))); const most = (k) => { const c = {}; sim.forEach(({ t }) => { if (t[k]) c[t[k]] = (c[t[k]] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || null; }; const hours = median(sim.map((x) => Number(x.t.estimated_hours)).filter((n) => n > 0)); const days = median(took);
  return { similar: sim.length, duplicates: same, people: rank.length ? rank : lightest(tasks, people, now).slice(0, 2), days, due_date: days ? add(now, days) : null, priority: most('priority'), department: most('department'), hours, tags: [...new Set(sim.flatMap((x) => x.t.tags || []))].slice(0, 4) };
}
const lightest = (tasks, people, now) => people.filter((p) => p.role !== 'Admin').map((p) => { const l = tasks.filter((t) => t.assigned_to === p.mobile && !done(t)); return { mobile: p.mobile, name: p.name, department: p.department, open: l.length, overdue: l.filter((t) => isLate(t, now)).length }; }).sort((a, b) => a.open - b.open || a.overdue - b.overdue);

/** Which open tasks are likely to miss their date, and why. */
export function risks(tasks, people, now) {
  const recent = tasks.filter((t) => done(t) && t.due_date && t.completed_date >= add(now, -120)); const lateOf = (l) => l.filter((t) => t.completed_date > t.due_date).length; const team = recent.length ? lateOf(recent) / recent.length : 0.2; const info = {};
  for (const p of people) { const l = recent.filter((t) => t.assigned_to === p.mobile); info[p.mobile] = { n: l.length, late: lateOf(l), rate: (lateOf(l) + team * 4) / (l.length + 4), open: tasks.filter((t) => t.assigned_to === p.mobile && !done(t)).length, over: tasks.filter((t) => t.assigned_to === p.mobile && isLate(t, now)).length }; }
  return tasks.filter((t) => !done(t) && t.due_date >= now && t.due_date <= add(now, 14)).map((t) => {
    const p = info[t.assigned_to] || { n: 0, late: 0, rate: team, open: 0, over: 0 }; const left = between(now, t.due_date); let v = p.rate * 55; const why = [];
    if (p.n >= 4 && p.rate > team + 0.05) why.push(['history', { late: p.late, n: p.n }]); if (p.over) { v += Math.min(24, p.over * 8); why.push(['overdue', { n: p.over }]); } if (p.open >= 6) { v += Math.min(15, (p.open - 5) * 3); why.push(['load', { n: p.open }]); }
    if (t.status === 'Pending' && left <= 2) { v += left === 0 ? 26 : 16; why.push(['notstarted', { left }]); } if (t.status === 'In Progress') v -= 12; if (t.checklist_total && t.checklist_done / t.checklist_total < 0.5 && left <= 2) { v += 10; why.push(['checklist', { done: t.checklist_done, n: t.checklist_total }]); }
    return { task: t, risk: Math.max(3, Math.min(95, Math.round(v))), why };
  }).filter((r) => r.risk >= 25 && r.why.length).sort((a, b) => b.risk - a.risk).slice(0, 12);
}
export const reason = ([k, x], hi) => ({ history: hi ? `पिछले ${x.n} में से ${x.late} काम देर से हुए` : `${x.late} of their last ${x.n} tasks were late`, overdue: hi ? `${x.n} काम पहले से विलंबित` : `already has ${x.n} overdue`, load: hi ? `${x.n} काम बाकी हैं` : `has ${x.n} open tasks`, notstarted: hi ? (x.left ? `${x.left} दिन बचे, अभी शुरू नहीं` : 'आज देना है, अभी शुरू नहीं') : x.left ? `not started, ${x.left} day${x.left > 1 ? 's' : ''} left` : 'due today and not started', checklist: hi ? `चेकलिस्ट ${x.done}/${x.n}` : `checklist ${x.done} of ${x.n}` }[k]);

/** Work to move from the busiest people to someone with room, in the same department where possible. */
export function rebalance(tasks, people, now) {
  const L = lightest(tasks, people, now); if (L.length < 2) return []; const avg = L.reduce((n, p) => n + p.open, 0) / L.length; const load = Object.fromEntries(L.map((p) => [p.mobile, p.open])); const out = [];
  for (const p of [...L].reverse()) for (const t of tasks.filter((x) => x.assigned_to === p.mobile && x.status === 'Pending' && x.due_date >= now).sort((a, b) => b.due_date.localeCompare(a.due_date))) {
    if (load[p.mobile] <= Math.max(3, avg + 1) || out.length >= 5) break; const to = [...L].filter((o) => o.mobile !== p.mobile && load[o.mobile] + 2 <= load[p.mobile] && !o.overdue).sort((a, b) => (b.department === p.department) - (a.department === p.department) || load[a.mobile] - load[b.mobile])[0]; if (!to) break;
    out.push({ task: t, from: p, to: { ...to, open: load[to.mobile] }, had: load[p.mobile] }); load[p.mobile] -= 1; load[to.mobile] += 1;
  }
  return out;
}

export function briefing(tasks, people, user, now, hi) {
  const admin = user.role === 'Admin'; const mine = admin ? tasks : tasks.filter((t) => t.assigned_to === user.mobile); const over = mine.filter((t) => isLate(t, now)); const today = mine.filter((t) => !done(t) && t.due_date === now); const y = mine.filter((t) => done(t) && t.completed_date === add(now, -1)).length; const out = [];
  if (over.length) { const oldest = [...over].sort((a, b) => a.due_date.localeCompare(b.due_date))[0]; const n = between(oldest.due_date, now); out.push(hi ? `${over.length} काम विलंबित हैं। सबसे पुराना “${oldest.title}” है, ${n} दिन से${admin ? ` (${oldest.assigned_name})` : ''}।` : `${over.length} ${over.length > 1 ? 'tasks are' : 'task is'} overdue. The oldest is “${oldest.title}”, ${n} day${n > 1 ? 's' : ''} late${admin ? ` with ${oldest.assigned_name}` : ''}.`); } else out.push(hi ? 'कोई काम विलंबित नहीं है।' : 'Nothing is overdue.');
  out.push(today.length ? (hi ? `आज ${today.length} काम देने हैं: ${today.slice(0, 3).map((t) => t.title).join(', ')}${today.length > 3 ? ' …' : ''}।` : `${today.length} due today: ${today.slice(0, 3).map((t) => t.title).join(', ')}${today.length > 3 ? ' and more' : ''}.`) : (hi ? 'आज कुछ देना नहीं है।' : 'Nothing is due today.')); if (y) out.push(hi ? `कल ${y} काम पूरे हुए।` : `${y} finished yesterday.`);
  if (admin) { const r = risks(tasks, people, now)[0]; if (r) out.push(hi ? `ध्यान दें: “${r.task.title}” (${r.task.assigned_name}) अटक सकता है, ${reason(r.why[0], true)}।` : `Watch “${r.task.title}” with ${r.task.assigned_name}: ${reason(r.why[0])}.`); } return out;
}

// ---------- questions ----------
const Q = { overdue: /overdue|late\b|delay|pending since|विलंब|देर|लेट|der se/i, risk: /risk|slip|miss|stuck|danger|अटक|जोखिम|atak/i, free: /free|available|who can|least|khali|खाली|फ्री|कौन कर सकता/i, busy: /busy|overload|most work|workload|load|सबसे ज़्यादा काम|ज्यादा काम|व्यस्त|busy/i, best: /best|top|perform|productiv|rank|सबसे अच्छा|बेहतर|sabse accha/i, today: /today|aaj|आज/i, tomorrow: /tomorrow|\bkal\b|कल/i, week: /week|upcoming|coming|next|hafte|हफ्ते|हफ़्ते|सप्ताह|आने वाले/i, done: /complet|finish|\bdone\b|पूरे|पूरा|हो गए|ho gaye/i, progress: /in progress|working on|started|चल रह/i, high: /high priority|urgent|important|ज़रूरी|जरूरी|zaroori/i, report: /report|summary|how (?:are|is|was|did)|overview|status|रिपोर्ट|सारांश|कैसा/i, count: /how many|kitne|कितने|count|total/i, help: /^(help|hi|hello|what can you|मदद|नमस्ते)/i };
/** Answers from the tasks the person is allowed to see. */
export function answer(question, { tasks, people, user, now }) {
  const hi = isHindi(question) || /\b(kaun|kitne|kya|hai|kaam|aaj|kiska|kiske|batao)\b/i.test(question); const T = (en, h) => (hi ? h : en); const open = tasks.filter((t) => !done(t)); const who = findPeople(question, people).filter((x) => !x.unsure)[0]?.p; const L = who ? tasks.filter((t) => t.assigned_to === who.mobile) : tasks; const O = L.filter((t) => !done(t)); const of = who ? T(` for ${who.name}`, ` (${who.name})`) : ''; const by = (a, b) => (a.due_date || '9').localeCompare(b.due_date || '9'); const give = (list, en, h, view) => ({ text: list.length ? T(en, h) : T(`Nothing found${of}.`, `कुछ नहीं मिला${of}।`), tasks: [...list].sort(by).slice(0, 8), more: Math.max(0, list.length - 8), link: view && `/tasks?view=${view}${who ? `&person=${who.mobile}` : ''}` });
  const n = (l) => l.length; const s = (l) => (l.length === 1 ? '' : 's');
  if (Q.help.test(question)) return { text: T('Ask me things like: what is overdue, what is Imran working on, who is free, what may slip this week, or how was last month. You can also dictate a task.', 'मुझसे पूछें: क्या विलंबित है, इमरान क्या कर रहा है, कौन खाली है, इस हफ़्ते क्या अटक सकता है, या पिछला महीना कैसा रहा। बोलकर काम भी जोड़ सकते हैं।') };
  if (Q.risk.test(question)) { const r = risks(tasks, people, now).filter((x) => !who || x.task.assigned_to === who.mobile).slice(0, 6); return { text: r.length ? T(`${r.length} task${s(r)} may slip${of}.`, `${r.length} काम अटक सकते हैं${of}।`) : T('I see no task at risk in the next two weeks.', 'अगले दो हफ़्ते में कोई काम अटकता नहीं दिख रहा।'), tasks: r.map((x) => ({ ...x.task, note: `${x.risk}%: ${reason(x.why[0], hi)}` })), link: '/ai' }; }
  if (Q.free.test(question) || Q.busy.test(question)) { const l = lightest(tasks, people, now); const busy = !Q.free.test(question); const a = busy ? [...l].reverse() : l; if (!a.length || user.role !== 'Admin') return { text: T('Only an admin can see everyone’s work.', 'सबका काम केवल एडमिन देख सकता है।') }; return { text: T(`${a[0].name} has the ${busy ? 'most' : 'least'} work: ${a[0].open} open${a[0].overdue ? `, ${a[0].overdue} overdue` : ''}.`, `${a[0].name} के पास सबसे ${busy ? 'ज़्यादा' : 'कम'} काम है: ${a[0].open} बाकी${a[0].overdue ? `, ${a[0].overdue} विलंबित` : ''}।`), bars: a.slice(0, 7).map((p) => ({ name: p.name, value: p.open, bad: p.overdue })) }; }
  if (Q.best.test(question) && user.role === 'Admin') { const r = people.map((p) => { const x = tally(tasks.filter((t) => t.assigned_to === p.mobile && t.due_date >= add(now, -29) && t.due_date <= now), now); return { name: p.name, x, v: scoreOf(x) }; }).filter((p) => p.x.total >= 2).sort((a, b) => b.v - a.v); return r.length ? { text: T(`${r[0].name} leads the last 30 days: ${r[0].x.completed} of ${r[0].x.total} finished, ${r[0].x.on_time_rate}% on time.`, `पिछले 30 दिन में ${r[0].name} सबसे आगे हैं: ${r[0].x.total} में से ${r[0].x.completed} पूरे, ${r[0].x.on_time_rate}% समय पर।`), bars: r.slice(0, 7).map((p) => ({ name: p.name, value: p.v })), link: '/analytics' } : { text: T('Not enough finished tasks yet to compare people.', 'तुलना के लिए अभी पर्याप्त काम पूरे नहीं हुए।') }; }
  if (Q.overdue.test(question)) { const l = O.filter((t) => isLate(t, now)); return give(l, `${n(l)} overdue task${s(l)}${of}.`, `${n(l)} काम विलंबित${of}।`, 'overdue'); }
  if (Q.today.test(question) && Q.done.test(question)) { const l = L.filter((t) => done(t) && t.completed_date === now); return give(l, `${n(l)} finished today${of}.`, `आज ${n(l)} काम पूरे हुए${of}।`, 'completed'); }
  if (Q.today.test(question)) { const l = O.filter((t) => t.due_date === now); return give(l, `${n(l)} due today${of}.`, `आज ${n(l)} काम देने हैं${of}।`, 'today'); }
  if (Q.tomorrow.test(question)) { const l = O.filter((t) => t.due_date === add(now, 1)); return give(l, `${n(l)} due tomorrow${of}.`, `कल ${n(l)} काम देने हैं${of}।`, 'upcoming'); }
  if (Q.high.test(question)) { const l = O.filter((t) => t.priority === 'High'); return give(l, `${n(l)} high-priority task${s(l)} open${of}.`, `${n(l)} ज़रूरी काम बाकी${of}।`, 'open'); }
  if (Q.done.test(question)) { const l = L.filter((t) => done(t) && t.completed_date >= add(now, -6)); return { ...give(l, `${n(l)} finished in the last 7 days${of}.`, `पिछले 7 दिन में ${n(l)} काम पूरे हुए${of}।`, 'completed'), tasks: [...l].sort((a, b) => b.completed_date.localeCompare(a.completed_date)).slice(0, 8) }; }
  if (Q.progress.test(question) && !who) { const l = O.filter((t) => t.status === 'In Progress'); return give(l, `${n(l)} in progress.`, `${n(l)} काम चल रहे हैं।`, 'progress'); }
  if (who || Q.report.test(question) || Q.count.test(question)) { const x = tally(L.filter((t) => t.due_date >= add(now, -29) && t.due_date <= now), now); const late = O.filter((t) => isLate(t, now)); return { text: T(`${who ? who.name : 'The team'} has ${O.length} open, ${late.length} overdue. In the last 30 days ${x.completed} of ${x.total} were finished, ${x.on_time_rate}% on time.`, `${who ? who.name : 'टीम'} के ${O.length} काम बाकी हैं, ${late.length} विलंबित। पिछले 30 दिन में ${x.total} में से ${x.completed} पूरे हुए, ${x.on_time_rate}% समय पर।`), tasks: [...O].sort(by).slice(0, 6), more: Math.max(0, O.length - 6), link: `/tasks?view=open${who ? `&person=${who.mobile}` : ''}` }; }
  if (Q.week.test(question)) { const l = O.filter((t) => t.due_date >= now && t.due_date <= add(now, 7)); return give(l, `${n(l)} due in the next 7 days.`, `अगले 7 दिन में ${n(l)} काम देने हैं।`, 'upcoming'); }
  const w = tokens(question); const l = open.concat(tasks.filter(done)).map((t) => ({ t, s: w.filter((x) => `${t.title} ${t.description} ${(t.tags || []).join(' ')}`.toLowerCase().includes(x)).length })).filter((x) => x.s).sort((a, b) => b.s - a.s).map((x) => x.t);
  return l.length ? { text: T(`I found ${n(l)} matching task${s(l)}.`, `${n(l)} मिलते-जुलते काम मिले।`), tasks: l.slice(0, 8), more: Math.max(0, l.length - 8) } : { text: T('I did not understand that. Try “what is overdue”, “who is free” or a person’s name.', 'समझ नहीं आया। “क्या विलंबित है”, “कौन खाली है” या किसी का नाम लिखकर देखें।'), unsure: true };
}
