import { useEffect, useState } from 'react';
import { api } from './api';

let cache = null;
export function useProducts() {
  const [state, setState] = useState({ products: cache, error: null });
  useEffect(() => {
    api('/projects').then((p) => { cache = p; setState({ products: p, error: null }); }).catch((e) => setState((s) => ({ ...s, error: e.message })));
  }, []);
  return state;
}
