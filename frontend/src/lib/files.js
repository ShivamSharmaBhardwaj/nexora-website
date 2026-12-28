import { zipSync } from 'fflate';

export const size = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);
export const base = (name) => name.replace(/\.[^.]+$/, '') || 'file';

export function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export async function zip(files) {
  const out = {};
  for (const f of files) {
    let name = f.name;
    for (let i = 2; out[name]; i += 1) name = f.name.replace(/(\.[^.]+)?$/, ` (${i})$1`);
    out[name] = new Uint8Array(await f.blob.arrayBuffer());
  }
  return new Blob([zipSync(out, { level: 0 })], { type: 'application/zip' });
}
export function csv(rows) {
  // A leading = + - @ would run as a formula when opened in Excel, so it is neutralised.
  const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t]/.test(s) && !/^[+-]?[\d.,]+$/.test(s)) s = `'${s}`; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
}
