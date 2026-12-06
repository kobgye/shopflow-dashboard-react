import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fetchAllOrdersForDashboard, fetchProducts } from '../lib/api';
import type { Order } from '../lib/types';
import { formatCurrency, formatDate, statusColor } from '../lib/utils';

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [productCount, setProductCount] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [os, ps] = await Promise.all([
          fetchAllOrdersForDashboard(),
          fetchProducts({ page: 1, pageSize: 1 }),
        ]);
        setOrders(os);
        setProductCount(ps.totalCount);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const revenue = orders
      .filter((o) => ['paid', 'shipped', 'delivered'].includes(o.status))
      .reduce((s, o) => s + o.totalAmount, 0);
    const pending = orders.filter((o) => o.status === 'pending').length;
    const aov = orders.length ? orders.reduce((s, o) => s + o.totalAmount, 0) / orders.length : 0;
    return { revenue, pending, aov, count: orders.length };
  }, [orders]);

  const chartData = useMemo(() => {
    const byDay = new Map<string, number>();
    for (const o of orders) {
      if (!['paid', 'shipped', 'delivered'].includes(o.status)) continue;
      const day = o.createdAt.slice(0, 10);
      byDay.set(day, (byDay.get(day) ?? 0) + o.totalAmount);
    }
    return [...byDay.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([day, revenue]) => ({ day: formatDate(day), revenue: Math.round(revenue) }));
  }, [orders]);

  if (loading) return <p className="text-slate-500">Loading dashboard…</p>;
  if (error) return <p className="rounded-lg bg-rose-50 px-3 py-2 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">{error}</p>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Revenue (paid orders)" value={formatCurrency(stats.revenue)} />
        <StatCard label="Orders" value={String(stats.count)} sub={`${stats.pending} pending`} />
        <StatCard label="Average order value" value={formatCurrency(stats.aov)} />
        <StatCard label="Active products" value={String(productCount)} />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 font-semibold">Revenue — last 14 days</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => formatCurrency(Number(v))} />
              <Bar dataKey="revenue" fill="#0284c7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 font-semibold">Recent orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Items</th><th className="py-2 pr-3">Status</th><th className="py-2">Total</th>
              </tr>
            </thead>
            <tbody>
              {[...orders].slice(-8).reverse().map((o) => (
                <tr key={o.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                  <td className="py-2 pr-3 font-medium">#{o.id}</td>
                  <td className="py-2 pr-3">{formatDate(o.createdAt)}</td>
                  <td className="py-2 pr-3">{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                  <td className="py-2 pr-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColor(o.status)}`}>{o.status}</span>
                  </td>
                  <td className="py-2">{formatCurrency(o.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
