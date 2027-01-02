/* Runs the real program's own pages on the website without a server. Questions to the server are answered from
 * recorded sample data. Nothing is saved or sent anywhere. Loaded before the program itself. */
(() => {
  const me = document.currentScript; const app = me.dataset.app; const at = new Date(me.dataset.now).getTime();
  // own little storage, so a demo never touches the website's sign-in or settings
  const shelf = (n) => { let m = {}; const k = `demo:${app}:${n}`; try { m = JSON.parse(sessionStorage.getItem(k)) || {}; } catch { /* starts empty */ } const real = (() => { try { return window.sessionStorage; } catch { return null; } })(); const keep = () => { try { real.setItem(k, JSON.stringify(m)); } catch { /* memory only */ } }; return { getItem: (x) => (x in m ? m[x] : null), setItem: (x, v) => { m[x] = String(v); keep(); }, removeItem: (x) => { delete m[x]; keep(); }, clear: () => { m = {}; keep(); }, key: (i) => Object.keys(m)[i] ?? null, get length() { return Object.keys(m).length; } }; };
  const L = shelf('l'); const S = shelf('s');
  Object.defineProperty(window, 'localStorage', { value: L, configurable: true }); Object.defineProperty(window, 'sessionStorage', { value: S, configurable: true });
  const roles = (me.dataset.roles || '').split(',').filter(Boolean);
  const want = new URLSearchParams(location.search).get('as'); if (roles.includes(want)) S.setItem('as', want); const who = roles.includes(S.getItem('as')) ? S.getItem('as') : roles[0];
  if (!roles.length) return; // TaskFlow answers by itself
  // the sample company stands still on the day it was recorded
  const Real = Date; const shift = at - Real.now();
  window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + shift); } static now() { return Real.now() + shift; } };
  if (app === 'hrms') { L.setItem('token', 'demo'); L.setItem('company', 'Sample Company'); const u = JSON.parse(me.dataset.users)[who]; L.setItem('user', JSON.stringify(u)); }
  if (app === 'billing') S.setItem('billing.token', 'demo');

  const real = window.fetch.bind(window); const base = `${me.src.replace(/demo\.js.*$/, '')}${app}/data/`; const data = real(`${base}${who}.json`).then((r) => r.json());
  const NO = 'This is the demo, so nothing is saved here. In your own copy this works.'; const NONE = 'The sample company has no data for this choice. In your own copy this works.';
  const json = (s, b) => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json' } });
  const no = (s, m) => json(s, { error: m, message: m, detail: m });
  const out = async (v) => { if (v?.__at) return new Response(await (await real(`${base}${v.__at[1]}`)).blob(), { status: 200, headers: { 'content-type': v.__at[0] } }); if (!v || !v.__file) return json(200, v); const b = atob(v.__file[1]); return new Response(Uint8Array.from(b, (c) => c.charCodeAt(0)), { status: 200, headers: { 'content-type': v.__file[0] } }); };
  const sift = (v, t) => (Array.isArray(v) ? v.filter((x) => JSON.stringify(x).toLowerCase().includes(t)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Array.isArray(x) ? sift(x, t) : x])) : v);
  const SEARCH = ['q', 'search', 'text'];
  const find = (G, key) => {
    if (key in G) return G[key]; const [path, qs] = key.split('?'); const P = new URLSearchParams(qs); let best = null; let score = -99;
    for (const k in G) { const [p2, q2] = k.split('?'); if (p2 !== path) continue; const Q = new URLSearchParams(q2); let s = 0; let bad = false; for (const n of new Set([...P.keys(), ...Q.keys()])) { const a = P.get(n) || ''; const b = Q.get(n) || ''; if (a === b) s += 2; else if (SEARCH.includes(n) && !b) s += 1; else if (!SEARCH.includes(n) && a && b) bad = true; else s -= 1; } if (!bad && s > score) { score = s; best = k; } }
    if (!best) return undefined; const t = SEARCH.map((n) => P.get(n)).find(Boolean); const had = SEARCH.map((n) => new URLSearchParams(best.split('?')[1]).get(n)).find(Boolean); return t && t !== had ? sift(G[best], t.toLowerCase()) : G[best];
  };
  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url || String(input); const u = new URL(url, location.href); const i = u.pathname.indexOf('/api'); if (u.origin !== location.origin || i < 0 || u.pathname.includes('/data/')) return real(input, init);
    const D = await data; const key = decodeURIComponent(u.pathname.slice(i + 4)) + decodeURIComponent(u.search); const raw = u.pathname.slice(i + 4) + u.search; const method = (init.method || input.method || 'GET').toUpperCase();
    if (method === 'GET') { const hit = raw in D.get ? D.get[raw] : find(D.get, key); return hit === undefined ? no(404, NONE) : out(hit); }
    const path = raw.split('?')[0]; if (/\/(log-?out|sign-?out)/.test(path)) return json(200, { ok: true });
    let body = init.body; if (body === undefined && input.clone) body = await input.clone().text(); const full = `${raw}|${typeof body === 'string' ? body : ''}`; if (full in D.post) return out(D.post[full]);
    if (/\/(assistant|ask|helper)\b/.test(path)) {
      let q = ''; try { const b = JSON.parse(body); q = String(b.q || b.question || ''); } catch { /* no question */ }
      const words = (x) => x.toLowerCase().replace(/[?.,!।]/g, '').split(/\s+/).filter((w) => w.length > 2); const mine = words(q); let best = null; let score = 0;
      for (const k in D.ask || {}) { const w = words(k); const same = w.filter((x) => mine.includes(x)).length / Math.max(w.length, mine.length, 1); if (same > score) { score = same; best = k; } }
      if (best && score >= 0.5) return json(200, D.ask[best]);
      const t = 'In this demo I answer set questions about the sample company, such as the ones shown above. In your own copy I answer from your records.'; return json(200, { answer: t, text: t, reply: t, message: t });
    }
    if (/preview|\/calc/.test(path)) { const k = Object.keys(D.post).find((x) => x.startsWith(`${raw}|`)); if (k) return out(D.post[k]); }
    return no(409, NO);
  };
  // file links point to the server: open the recorded file, or say why not
  let tip; const say = (m) => { tip ||= document.body.appendChild(Object.assign(document.createElement('div'), { role: 'status', style: 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);max-width:90vw;background:#0a1b33;color:#fff;padding:11px 18px;border-radius:12px;font:600 14px/1.4 system-ui;z-index:99999;box-shadow:0 8px 30px #0005' })); tip.textContent = m; tip.hidden = false; clearTimeout(tip.t); tip.t = setTimeout(() => { tip.hidden = true; }, 4200); };
  document.addEventListener('click', async (e) => {
    const a = e.target.closest?.('a[href]'); if (!a) return; const u = new URL(a.href, location.href); if (u.origin !== location.origin) return;
    if (/\/(api|uploads)\//.test(u.pathname)) { e.preventDefault(); e.stopPropagation(); const r = await window.fetch(a.href); if (r.ok && !(r.headers.get('content-type') || '').includes('json')) { const b = URL.createObjectURL(await r.blob()); window.open(b, '_blank'); } else say('Files open in your own copy. This sample has no file here.'); } else if (!u.pathname.startsWith(`/live/${app}`) && u.protocol !== 'blob:') { e.preventDefault(); e.stopPropagation(); say('This opens in your own copy.'); }
  }, true);
})();
