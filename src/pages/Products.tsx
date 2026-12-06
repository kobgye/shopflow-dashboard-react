import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { createProduct, deleteProduct, fetchProducts, updateProduct } from '../lib/api';
import { isDemo } from '../lib/api';
import type { Product } from '../lib/types';
import { formatCurrency, paginationRange } from '../lib/utils';

interface FormState { categoryId: number; sku: string; name: string; description: string; price: number; }

const emptyForm: FormState = { categoryId: 1, sku: '', name: '', description: '', price: 0 };

export default function Products() {
  const [items, setItems] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const pageSize = 10;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await fetchProducts({ page, pageSize, search: search || undefined });
      setItems(r.items.filter((p) => p.isActive));
      setTotalPages(r.totalPages);
      setTotalCount(r.totalCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { void load(); }, [load]);

  const submitForm = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await updateProduct(editing.id, { name: form.name, description: form.description, price: form.price, isActive: true });
      } else {
        await createProduct({ categoryId: form.categoryId, sku: form.sku, name: form.name, description: form.description, price: form.price });
      }
      setEditing(null);
      setCreating(false);
      setForm(emptyForm);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed. (Creating/editing needs an admin account on a real backend.)');
    }
  };

  const remove = async (p: Product) => {
    if (!window.confirm(`Delete (deactivate) "${p.name}"?`)) return;
    try {
      await deleteProduct(p.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Products <span className="text-sm font-normal text-slate-500">({totalCount})</span></h1>
        <div className="flex gap-2">
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products…"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            onClick={() => { setCreating(true); setEditing(null); setForm(emptyForm); }}
            className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            + New product
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">{error}</p>}

      {(creating || editing) && (
        <form onSubmit={submitForm} className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-5">
          {!editing && (
            <>
              <input required placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
              <input required type="number" min={1} placeholder="Category ID" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            </>
          )}
          <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <input required type="number" min={0} step="0.01" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
          <div className="flex gap-2">
            <button className="rounded-lg bg-brand-600 px-3 py-2 text-sm text-white">{editing ? 'Save' : 'Create'}</button>
            <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700">Cancel</button>
          </div>
          {!isDemo() && <p className="col-span-full text-xs text-slate-500">Product changes require an admin JWT from the connected backend.</p>}
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <th className="px-4 py-3">SKU</th><th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="px-4 py-6 text-slate-500">Loading…</td></tr>}
            {!loading && items.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-slate-500">No products found.</td></tr>}
            {items.map((p) => (
              <tr key={p.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3">{p.categoryId}</td>
                <td className="px-4 py-3">{formatCurrency(p.price)}</td>
                <td className="px-4 py-3">
                  <button className="mr-2 text-brand-600 hover:underline" onClick={() => { setEditing(p); setCreating(false); setForm({ categoryId: p.categoryId, sku: p.sku, name: p.name, description: p.description ?? '', price: p.price }); }}>Edit</button>
                  <button className="text-rose-600 hover:underline" onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-1">
        {paginationRange(page, totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`e${i}`} className="px-2 text-slate-400">…</span>
          ) : (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`rounded-lg px-3 py-1.5 text-sm ${p === page ? 'bg-brand-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}
            >
              {p}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
