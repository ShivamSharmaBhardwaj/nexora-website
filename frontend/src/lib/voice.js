import { useEffect, useRef, useState } from 'react';
const R = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
/** Voice typing by the browser (Chrome and Edge). Returns null where it is not available. */
export function useVoice(onText, lang = 'hi-IN') {
  const [on, setOn] = useState(false); const [note, setNote] = useState(''); const ref = useRef(null); const [ready, setReady] = useState(false); useEffect(() => setReady(true), []);
  if (!R || !ready) return null;
  const toggle = () => { if (on) { ref.current?.stop(); return; } const r = new R(); ref.current = r; r.lang = lang; r.interimResults = false; r.onresult = (e) => onText(e.results[0][0].transcript); r.onerror = (e) => setNote(e.error === 'not-allowed' ? 'The browser did not allow the microphone.' : 'Nothing was heard. Please try again.'); r.onend = () => setOn(false); setNote(''); setOn(true); try { r.start(); } catch { setOn(false); } };
  return { on, note, toggle };
}
