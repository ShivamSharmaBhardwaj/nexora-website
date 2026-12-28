import { useEffect, useState } from 'react';
import QR from 'qrcode';
import { ToolShell, useTool } from '../components/ToolShell';
import { Alert, Choice, Field } from '../components/ui';
import { download } from '../lib/files';

const esc = (s) => s.replace(/([\\;,:"])/g, '\\$1');
const vesc = (s) => s.replace(/([\\;,])/g, '\\$1');
const kinds = {
  link: { name: 'Link or text', fields: [['text', 'Link or text', { placeholder: 'https://example.com' }]], make: (f) => f.text },
  upi: { name: 'UPI payment', fields: [['pa', 'UPI ID', { placeholder: 'name@bank' }], ['pn', 'Payee name', {}], ['am', 'Amount in ₹', { optional: true, type: 'number', min: 1 }], ['tn', 'Note', { optional: true, maxLength: 50 }]],
    check: (f) => (!/^[\w.-]{2,}@[a-zA-Z][\w.-]+$/.test(f.pa || '') ? 'Enter a UPI ID such as name@bank.' : !f.pn ? 'Enter the payee name.' : null),
    make: (f) => `upi://pay?${[['pa', f.pa], ['pn', f.pn], ['am', +f.am > 0 ? (+f.am).toFixed(2) : ''], ['cu', 'INR'], ['tn', f.tn]].filter((x) => x[1]).map(([k, v]) => `${k}=${encodeURIComponent(v).replace('%40', '@')}`).join('&')}` },
  whatsapp: { name: 'WhatsApp', fields: [['num', 'Number with country code', { type: 'tel', placeholder: '91 98765 43210' }], ['msg', 'Ready-made message', { optional: true }]],
    check: (f) => { const n = (f.num || '').replace(/\D/g, ''); return n.length < 11 || n.length > 15 ? 'Include the country code, for example 91 for India.' : null; }, make: (f) => `https://wa.me/${f.num.replace(/\D/g, '')}${f.msg ? `?text=${encodeURIComponent(f.msg)}` : ''}` },
  wifi: { name: 'WiFi', fields: [['ssid', 'Network name', {}], ['pass', 'Password', { optional: true }]], check: (f) => (f.ssid ? null : 'Enter the network name.'), make: (f) => `WIFI:T:${f.pass ? 'WPA' : 'nopass'};S:${esc(f.ssid)};${f.pass ? `P:${esc(f.pass)};` : ''};` },
  contact: { name: 'Contact card', fields: [['n', 'Name', {}], ['tel', 'Phone', { type: 'tel' }], ['mail', 'Email', { optional: true }], ['org', 'Company', { optional: true }]], check: (f) => (f.n && f.tel ? null : 'Enter a name and phone number.'),
    make: (f) => ['BEGIN:VCARD', 'VERSION:3.0', `N:${vesc(f.n)}`, `FN:${vesc(f.n)}`, `TEL:${f.tel}`, f.mail && `EMAIL:${f.mail}`, f.org && `ORG:${vesc(f.org)}`, 'END:VCARD'].filter(Boolean).join('\n') },
};
const light = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

export default function QrCode() {
  const tool = useTool('qr-generator');
  const [kind, setKind] = useState('link');
  const [f, setF] = useState({});
  const [color, setColor] = useState('#0b1b45');
  const [px, setPx] = useState(1000);
  const [view, setView] = useState({});
  const k = kinds[kind];
  const problem = k.fields.some(([n]) => f[n]) ? k.check?.(f) : null;
  const text = problem ? '' : (k.check?.(f) ? '' : k.make(f) || '').trim();
  const pale = light(color) > 0.3;
  const opts = { errorCorrectionLevel: 'M', margin: 4, color: { dark: color, light: '#ffffff' } };
  useEffect(() => {
    let live = true;
    if (!text) { setView({}); return undefined; }
    QR.toString(text, { ...opts, type: 'svg' }).then((svg) => live && setView({ svg })).catch(() => live && setView({ error: 'That is too long for a QR code. Please shorten it.' }));
    return () => { live = false; };
  }, [text, color]); // eslint-disable-line
  const save = async (type) => {
    const files = await tool.run(async () => {
      const blob = type === 'svg' ? new Blob([view.svg], { type: 'image/svg+xml' }) : await (await fetch(await QR.toDataURL(text, { ...opts, width: px }))).blob();
      return [{ name: `qr-code.${type}`, blob }];
    });
    if (files) download(files[0].blob, files[0].name);
  };
  return (
    <ToolShell id="qr-generator" tool={tool} wide help={['Test the code with your phone before printing it.', 'The code never expires. It holds the information itself and does not pass through our website.', 'Use SVG for banners and signboards; it stays sharp at any size.']}>
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <Choice label="What should it open?" value={kind} onChange={(v) => { setKind(v); setF({}); tool.reset(); }} options={Object.entries(kinds).map(([a, b]) => [a, b.name])} />
          {k.fields.map(([n, label, p]) => <Field key={kind + n} label={label} maxLength={1500} {...p} value={f[n] || ''} onChange={(e) => setF({ ...f, [n]: e.target.value })} />)}
          {problem && <p className="text-sm text-bad">{problem}</p>}
          <div className="flex flex-wrap gap-8"><Field label="Colour" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-28 [&_input]:!h-11 [&_input]:!p-1" /><Choice label="PNG size" value={px} onChange={setPx} options={[[500, '500'], [1000, '1000'], [2000, '2000']]} /></div>
          {pale && <Alert kind="warn">This colour is light. Many phones may not be able to scan it.</Alert>}
        </div>
        <div className="card h-fit p-5">
          <div className="mx-auto flex aspect-square max-w-[300px] items-center justify-center rounded-lg bg-white p-2 text-center text-[#44526f]">
            {view.svg ? <img alt="QR code preview" className="h-full w-full" src={`data:image/svg+xml;utf8,${encodeURIComponent(view.svg)}`} /> : <p className="px-6">{view.error || 'Fill in the details to see your code'}</p>}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3"><button type="button" className="btn" disabled={!view.svg || tool.busy} onClick={() => save('png')}>PNG</button><button type="button" className="btn-line" disabled={!view.svg || tool.busy} onClick={() => save('svg')}>SVG</button></div>
        </div>
      </div>
    </ToolShell>
  );
}
