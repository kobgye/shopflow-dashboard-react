import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@shopflow.dev');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent, demo: boolean) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (demo) localStorage.setItem('sf_demo', '1');
      else localStorage.removeItem('sf_demo');
      await signIn(email, demo ? 'demo' : password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 dark:bg-slate-950">
      <form onSubmit={(e) => submit(e, false)} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow dark:bg-slate-900">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-xl text-white">S</span>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">ShopFlow Dashboard</h1>
          <p className="text-sm text-slate-500">Sign in to manage your store</p>
        </div>
        <label className="mb-3 block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Email</span>
          <input
            type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </label>
        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Password</span>
          <input
            type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            placeholder="Your API account password"
          />
        </label>
        {error && <p className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-brand-600 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <button
          type="button" disabled={busy}
          onClick={(e) => submit(e as unknown as FormEvent, true)}
          className="mt-3 w-full rounded-lg border border-slate-300 py-2 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Try the live demo (no backend needed)
        </button>
        <p className="mt-4 text-center text-xs text-slate-500">
          Connects to the ShopFlow API (.NET or Node) — pick the backend in the sidebar after signing in.
        </p>
      </form>
    </div>
  );
}
