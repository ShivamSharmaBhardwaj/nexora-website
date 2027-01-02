import { useEffect, useState } from 'react';
import { api } from './api';

// The server writes the products into the page, so the first picture is already complete.
let cache = null;
export const setProducts = (l) => { cache = l; };
let asked = false;
export function useProducts() {
  const [state, setState] = useState({ products: cache, error: null });
  useEffect(() => {
    if (asked && cache) return; asked = true;
    api('/projects').then((p) => { cache = p; setState({ products: p, error: null }); }).catch((e) => setState((s) => ({ ...s, error: e.message })));
  }, []);
  return state;
}
