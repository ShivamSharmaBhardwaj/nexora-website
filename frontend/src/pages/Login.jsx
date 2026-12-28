import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, Field, Spinner } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';

const copy = {
  login: ['Sign in', 'Sign in', '/auth/login'], register: ['Create your account', 'Create account', '/auth/register'],
  forgot: ['Forgot your password?', 'Email me a link', '/auth/forgot-password'], reset: ['Set a new password', 'Save password', '/auth/reset-password'],
};

export default function Login({ reset }) {
  const [params] = useSearchParams();
  const { user, signIn } = useAuth();
  const go = useNavigate();
  const [mode, setMode] = useState(reset ? 'reset' : params.get('forgot') ? 'forgot' : 'login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [s, setS] = useState({ errors: {} });
  const next = params.get('next');
  const home = (u) => (next && /^\/(?![/\\])/.test(next) ? next : u.role === 'admin' ? '/admin' : '/account');
  useEffect(() => { document.title = `${copy[mode][0]} | Krynova Technologies`; }, [mode]);
  useEffect(() => { if (user && mode !== 'reset') go(home(user), { replace: true }); }, [user]); // eslint-disable-line
  const bind = (k) => ({ value: f[k], error: s.errors[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const swap = (m) => { setMode(m); setS({ errors: {} }); };

  const submit = async (e) => {
    e.preventDefault(); setS({ busy: true, errors: {} });
    try {
      const r = await api(copy[mode][2], { data: mode === 'reset' ? { token: window.location.hash.slice(1), password: f.password } : f });
      if (r.token) { signIn(r); go(home(r.user), { replace: true }); } else setS({ errors: {}, ok: r.message });
    } catch (err) { setS({ errors: err.errors, message: Object.keys(err.errors).length ? null : err.message }); }
  };
  return (
    <div className="wrap flex justify-center pt-14 sm:pt-20">
      <div className="w-full max-w-md">
        <h1 className="!text-3xl">{copy[mode][0]}</h1>
        {mode === 'register' && <p className="mt-2">An account keeps your Premium plan on every device. The free tools work without one.</p>}
        <form onSubmit={submit} noValidate className="mt-7 space-y-5">
          {s.message && <Alert>{s.message}</Alert>}{s.ok && <Alert kind="ok">{s.ok}</Alert>}
          {mode === 'register' && <Field label="Your name" autoComplete="name" {...bind('name')} />}
          {mode !== 'reset' && <Field label="Email" type="email" autoComplete="email" {...bind('email')} />}
          {mode !== 'forgot' && <Field label={mode === 'reset' ? 'New password' : 'Password'} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} hint={mode === 'login' ? undefined : 'At least 8 characters'} {...bind('password')} />}
          <button className="btn w-full" disabled={s.busy}>{s.busy && <Spinner />}{copy[mode][1]}</button>
        </form>
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          {mode === 'login' ? <><button type="button" className="link" onClick={() => swap('register')}>Create an account</button><button type="button" className="link" onClick={() => swap('forgot')}>Forgot password?</button></>
            : <button type="button" className="link" onClick={() => (mode === 'reset' ? go('/login') : swap('login'))}>Back to sign in</button>}
        </div>
      </div>
    </div>
  );
}
