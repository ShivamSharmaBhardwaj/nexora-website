import { useEffect, useState } from 'react';

/** Form contents that survive an accidental reload. Kept only in this browser. */
export function useDraft(key, initial) {
  const [v, setV] = useState(() => { try { return { ...initial, ...JSON.parse(localStorage.getItem(key)) }; } catch { return initial; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage full or blocked */ } }, [key, v]);
  return [v, setV, () => setV(initial)];
}
