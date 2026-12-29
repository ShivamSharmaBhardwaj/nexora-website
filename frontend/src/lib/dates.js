const p = (n) => String(n).padStart(2, '0');
export const ymd = (d) => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
export const parse = (s) => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
export const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const between = (a, b) => { const [x, y] = [a, b].map((s) => { const [Y, M, D] = String(s).slice(0, 10).split('-').map(Number); return Date.UTC(Y, M - 1, D); }); return Math.round((y - x) / 864e5); };
export const dow = (s) => parse(s).getDay();
