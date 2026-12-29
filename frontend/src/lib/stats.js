// Every figure on the dashboard and analytics pages comes from here. All of them are counted from real tasks.
import { add, between, dow, ymd } from './dates.js';

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const done = (t) => t.status === 'Completed';
const late = (t, now) => !done(t) && t.due_date && t.due_date < now;
const onTime = (t) => done(t) && (!t.due_date || (t.completed_date || t.due_date) <= t.due_date);

export function tally(list, now) {
  const c = list.filter(done); const ok = c.filter(onTime); const days = c.filter((t) => t.created_date && t.completed_date).map((t) => Math.max(0, between(t.created_date, t.completed_date)));
  return { total: list.length, completed: c.length, open: list.length - c.length, overdue: list.filter((t) => late(t, now)).length, progress: list.filter((t) => t.status === 'In Progress').length, on_time: ok.length, late: c.length - ok.length,
    completion_rate: pct(c.length, list.length), on_time_rate: pct(ok.length, c.length), avg_days: days.length ? Math.round((days.reduce((a, b) => a + b, 0) / days.length) * 10) / 10 : null };
}

/** 60% finishing the work, 40% finishing it by the date. */
export const scoreOf = (t) => (t.total ? Math.round(t.completion_rate * 0.6 + (t.completed ? t.on_time_rate : 0) * 0.4) : 0);
export const levelOf = (s) => (s >= 90 ? 'Expert' : s >= 70 ? 'Pro' : s >= 50 ? 'Intermediate' : 'Beginner');

export function streakOf(tasks, now) {
  const days = new Set(tasks.filter(done).map((t) => t.completed_date)); let n = 0; let d = now;
  if (!days.has(d)) d = add(d, -1); // today is not over yet
  for (let i = 0; i < 400; i += 1, d = add(d, -1)) { if (days.has(d)) n += 1; else if (dow(d) !== 0) break; }
  return n;
}

function trendOf(tasks, from, to) {
  const span = between(from, to) + 1; const size = span <= 31 ? 1 : span <= 120 ? 7 : 30; const out = [];
  for (let a = from; a <= to; a = add(a, size)) { const b = [add(a, size - 1), to].sort()[0]; const hit = (k) => tasks.filter((t) => t[k] && t[k] >= a && t[k] <= b).length;
    out.push({ date: a, to: b, created: hit('created_date'), completed: tasks.filter((t) => done(t) && t.completed_date >= a && t.completed_date <= b).length, overdue: tasks.filter((t) => t.due_date >= a && t.due_date <= b && (late(t, to) || (done(t) && !onTime(t)))).length }); }
  return out;
}

/** events: [{at: 'YYYY-MM-DD HH:MM:SS'}] from the task history. */
export function insights({ tasks, events = [], now, days = 30 }) {
  const from = add(now, 1 - days); const prev = add(from, -days); const inside = (t, a, b) => t.due_date && t.due_date >= a && t.due_date <= b;
  const cur = tasks.filter((t) => inside(t, from, now)); const old = tasks.filter((t) => inside(t, prev, add(from, -1))); const T = tally(cur, now); const P = tally(old, now); const S = scoreOf(T);
  const finished = tasks.filter((t) => done(t) && t.completed_date >= from && t.completed_date <= now); const finishedBefore = tasks.filter((t) => done(t) && t.completed_date >= prev && t.completed_date < from);
  const work = Array.from({ length: days }, (_, i) => add(from, i)).filter((d) => dow(d) !== 0); const active = new Set(finished.map((t) => t.completed_date)); const high = cur.filter((t) => t.priority === 'High'); const open = tasks.filter((t) => !done(t));
  const heat = Array.from({ length: 7 }, () => Array(12).fill(0)); for (const e of events) { const d = dow(e.at); const h = Number(String(e.at).slice(11, 13)); if (h >= 8 && h < 20) heat[d][h - 8] += 1; }
  const all = tasks.filter(done); const streak = streakOf(tasks, now); const week = tasks.filter((t) => inside(t, add(now, -6), now)); const fast = all.filter((t) => t.due_date && t.completed_date && t.completed_date < t.due_date).length;
  const goal = (name, how, have, need) => ({ name, how, have: Math.min(have, need), need, done: have >= need });
  return {
    from, to: now, days, totals: T, previous: P, change: { completed: finished.length - finishedBefore.length, completion_rate: T.completion_rate - P.completion_rate, on_time_rate: T.on_time_rate - P.on_time_rate }, finished: finished.length,
    now: { open: open.length, overdue: open.filter((t) => late(t, now)).length, today: open.filter((t) => t.due_date === now).length, progress: open.filter((t) => t.status === 'In Progress').length, upcoming: open.filter((t) => t.due_date > now && t.due_date <= add(now, 7)).length, high: open.filter((t) => t.priority === 'High').length },
    score: { value: S, level: levelOf(S), streak },
    status: [{ name: 'Completed', value: T.completed }, { name: 'In Progress', value: T.progress }, { name: 'Pending', value: T.open - T.progress - T.overdue < 0 ? 0 : cur.filter((t) => t.status === 'Pending' && !late(t, now)).length }, { name: 'Overdue', value: T.overdue }],
    trend: trendOf(tasks, from, now),
    radar: [['Completion', T.completion_rate], ['On time', T.on_time_rate], ['Early finish', pct(cur.filter((t) => done(t) && t.completed_date < t.due_date).length, T.completed)], ['Consistency', pct(work.filter((d) => active.has(d)).length, work.length)], ['High priority', pct(high.filter(onTime).length, high.length)], ['Under control', open.length ? pct(open.filter((t) => !late(t, now)).length, open.length) : 100]].map(([name, value]) => ({ name, value })),
    heat, achievements: [goal('Task Master', 'Complete 100 tasks', all.length, 100), goal('Perfect Week', 'Finish everything due in the last 7 days on time', week.filter(onTime).length, Math.max(1, week.length)), goal('Speed Demon', 'Finish 25 tasks before their date', fast, 25), goal('On a Roll', 'Finish something 10 working days in a row', streak, 10), goal('No Backlog', 'Have nothing overdue', open.length ? open.filter((t) => !late(t, now)).length : 1, Math.max(1, open.length))],
  };
}

export function groupBy(tasks, key, now, extra = () => ({})) {
  const m = new Map(); for (const t of tasks) { const k = key(t) || 'General'; (m.get(k) || m.set(k, []).get(k)).push(t); }
  return [...m].map(([name, l]) => { const s = tally(l, now); return { name, ...extra(l[0]), ...s, score: scoreOf(s) }; });
}
export { ymd };
