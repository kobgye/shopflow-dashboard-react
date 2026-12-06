import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BACKENDS, getApiBase } from '../lib/api';

const links = [
  { to: '/', label: 'Dashboard', icon: '▦' },
  { to: '/products', label: 'Products', icon: '▤' },
  { to: '/orders', label: 'Orders', icon: '▣' },
];

export default function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem('sf_theme') === 'dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [apiBase, setApiBase] = useState(getApiBase());

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('sf_theme', dark ? 'dark' : 'light');
  }, [dark]);

  const switchBackend = (value: string) => {
    setApiBase(value);
    localStorage.setItem('sf_api_base', value);
    localStorage.removeItem('sf_demo');
    window.location.reload();
  };

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
      isActive
        ? 'bg-brand-600 text-white'
        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
    }`;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 transform border-r border-slate-200 bg-white p-4 transition-transform dark:border-slate-800 dark:bg-slate-900 md:static md:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-lg text-white">S</span>
          <div>
            <p className="font-bold leading-tight">ShopFlow</p>
            <p className="text-xs text-slate-500">Admin Dashboard</p>
          </div>
        </div>
        <nav className="space-y-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkCls} onClick={() => setMenuOpen(false)}>
              <span aria-hidden>{l.icon}</span> {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-8 border-t border-slate-200 pt-4 dark:border-slate-800">
          <label className="mb-1 block px-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Backend API
          </label>
          <select
            value={apiBase}
            onChange={(e) => switchBackend(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {BACKENDS.map((b) => (
              <option key={b.value} value={b.value}>{b.label}</option>
            ))}
            {!BACKENDS.some((b) => b.value === apiBase) && <option value={apiBase}>{apiBase}</option>}
          </select>
          <p className="mt-2 px-2 text-xs text-slate-500">
            Same contract, two implementations — the dashboard works with either.
          </p>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
          <button className="rounded-lg px-2 py-1 text-xl md:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu">
            ☰
          </button>
          <div className="hidden text-sm text-slate-500 md:block">
            {localStorage.getItem('sf_demo') === '1' ? 'Demo mode — mock data, no backend needed' : `API: ${apiBase}`}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDark((v) => !v)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700"
            >
              {dark ? '☀ Light' : '☾ Dark'}
            </button>
            <div className="text-right">
              <p className="text-sm font-medium leading-tight">{user?.fullName}</p>
              <p className="text-xs text-slate-500 leading-tight">{user?.role}</p>
            </div>
            <button
              onClick={() => { signOut(); navigate('/login'); }}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white dark:bg-slate-100 dark:text-slate-900"
            >
              Sign out
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
