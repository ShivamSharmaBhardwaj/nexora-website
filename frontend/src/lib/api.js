const KEY = 'nipunantra_session';

export const session = {
  get() { try { return localStorage.getItem(KEY); } catch { return null; } },
  set(token) { try { token ? localStorage.setItem(KEY, token) : localStorage.removeItem(KEY); } catch { /* private mode */ } },
};

/** Calls this site's own API. Always relative, so it works on any address the site is hosted at. */
export async function api(path, { method, data } = {}) {
  const token = session.get();
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method: method || (data ? 'POST' : 'GET'),
      headers: { ...(data && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
      body: data && JSON.stringify(data),
    });
  } catch {
    throw Object.assign(new Error('No connection to the website. Check your internet and try again.'), { offline: true, errors: {} });
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && path !== '/auth/login') { session.set(null); window.dispatchEvent(new Event('session-ended')); }
    throw Object.assign(new Error(json.message || 'Something went wrong. Please try again.'), { status: res.status, errors: json.errors || {}, body: json });
  }
  return json;
}
