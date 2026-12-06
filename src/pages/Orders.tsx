import { Fragment, useCallback, useEffect, useState } from 'react';
import { fetchMyOrders } from '../lib/api';
import type { Order } from '../lib/types';
import { formatCurrency, formatDate, paginationRange, statusColor } from '../lib/utils';

export default function Orders() {
  const [items, setItems] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const pageSize = 10;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await fetchMyOrders({ page, pageSize });
      setItems(r.items);
      setTotalPages(r.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { void load(); }, [load]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Orders</h1>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">{error}</p>}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <th className="px-4 py-3">Order</th><th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th><th className="px-4 py-3">Total</th><th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="px-4 py-6 text-slate-500">Loading…</td></tr>}
            {!loading && items.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-slate-500">No orders yet.</td></tr>}
            {items.map((o) => (
              <Fragment key={o.id}>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <td className="px-4 py-3 font-medium">#{o.id}</td>
                  <td className="px-4 py-3">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColor(o.status)}`}>{o.status}</span></td>
                  <td className="px-4 py-3">{formatCurrency(o.totalAmount)}</td>
                  <td className="px-4 py-3">
                    <button className="text-brand-600 hover:underline" onClick={() => setExpanded(expanded === o.id ? null : o.id)}>
                      {expanded === o.id ? 'Hide items' : 'View items'}
                    </button>
                  </td>
                </tr>
                {expanded === o.id && (
                  <tr key={`${o.id}-items`} className="bg-slate-50 dark:bg-slate-800/50">
                    <td colSpan={5} className="px-4 py-3">
                      <ul className="space-y-1">
                        {o.items.map((i) => (
                          <li key={i.productId} className="flex justify-between">
                            <span>{i.productName} × {i.quantity}</span>
                            <span>{formatCurrency(i.unitPrice * i.quantity)}</span>
                          </li>
                        ))}
                      </ul>
                      {o.shippingAddress && <p className="mt-2 text-xs text-slate-500">Ship to: {o.shippingAddress}</p>}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-1">
        {paginationRange(page, totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`e${i}`} className="px-2 text-slate-400">…</span>
          ) : (
            <button key={p} onClick={() => setPage(p)} className={`rounded-lg px-3 py-1.5 text-sm ${p === page ? 'bg-brand-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>{p}</button>
          ),
        )}
      </div>
    </div>
  );
}
