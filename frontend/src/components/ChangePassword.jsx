import { useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Alert, Field } from './ui';

export default function ChangePassword() {
  const { signIn } = useAuth();
  const [f, setF] = useState({ old_password: '', new_password: '' });
  const [s, setS] = useState({ errors: {} });
  const submit = async (e) => {
    e.preventDefault();
    try { signIn(await api('/auth/change-password', { data: f })); setF({ old_password: '', new_password: '' }); setS({ errors: {}, ok: true }); } catch (err) { setS({ errors: err.errors, message: Object.keys(err.errors).length ? null : err.message }); }
  };
  const bind = (k) => ({ type: 'password', value: f[k], error: s.errors[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  return (
    <form onSubmit={submit} noValidate className="max-w-sm space-y-4">
      <h2 className="!text-xl">Change password</h2>
      {s.ok && <Alert kind="ok">Password changed. Other devices have been signed out.</Alert>}{s.message && <Alert>{s.message}</Alert>}
      <Field label="Current password" autoComplete="current-password" {...bind('old_password')} /><Field label="New password" autoComplete="new-password" hint="At least 8 characters" {...bind('new_password')} />
      <button className="btn-line">Change password</button>
    </form>
  );
}
