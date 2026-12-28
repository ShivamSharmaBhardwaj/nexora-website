import { useEffect, useRef, useState } from 'react';
import { drawPage, openPdf } from '../lib/pdf';
import { Spinner } from './ui';

/** Shows the real PDF, so the preview is exactly what will be downloaded. */
export default function PdfPreview({ make, deps }) {
  const box = useRef(null);
  const turn = useRef(0);
  const [state, setState] = useState('busy');
  useEffect(() => {
    const me = ++turn.current;
    const timer = setTimeout(async () => {
      try {
        const { blob } = await make();
        const pdf = await openPdf(blob);
        const pages = [];
        for (let i = 1; i <= Math.min(pdf.numPages, 5); i += 1) pages.push(await drawPage(await pdf.getPage(i), 1.6));
        await pdf.destroy();
        if (turn.current !== me || !box.current) return;
        pages.forEach((c, i) => { c.className = 'w-full rounded border border-line bg-white'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Preview of page ${i + 1}`); });
        box.current.replaceChildren(...pages); setState('ok');
      } catch (e) { console.error(e); if (turn.current === me) setState('The preview could not be drawn. You can still download.'); }
    }, 450);
    return () => clearTimeout(timer);
  }, deps); // eslint-disable-line
  return <div>{state === 'busy' ? <div className="flex aspect-[210/297] items-center justify-center rounded border border-line bg-mist"><Spinner /></div> : state !== 'ok' && <p>{state}</p>}<div ref={box} className="space-y-4" /></div>;
}
