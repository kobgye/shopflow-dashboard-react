import { mockOrders, mockProducts, paginate } from './mock';
import type { AuthUser, Order, PagedResult, Product } from './types';

/**
 * API client for the ShopFlow contract. The same code talks to either backend —
 * switch the base URL in Settings (localStorage `sf_api_base`):
 *   .NET  -> http://localhost:8080
 *   Node  -> http://localhost:3000
 * Demo mode (`sf_demo` = '1') serves realistic mock data so the dashboard can be
 * explored on a static host (e.g. Vercel) with no backend running.
 */

export const BACKENDS = [
  { label: '.NET API (port 8080)', value: 'http://localhost:8080' },
  { label: 'Node API (port 3000)', value: 'http://localhost:3000' },
] as const;

export function getApiBase(): string {
  return localStorage.getItem('sf_api_base') ?? import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
}

export function isDemo(): boolean {
  return localStorage.getItem('sf_demo') === '1';
}

export function getToken(): string | null {
  return localStorage.getItem('sf_token');
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${getApiBase()}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    throw new Error(body.error ?? body.message ?? `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function login(email: string, password: string): Promise<AuthUser> {
  if (isDemo()) {
    if (!email.includes('@') || password.length < 1) throw new Error('Enter any email to try the demo.');
    return { userId: 'demo-user', email, fullName: 'Demo Admin', role: 'admin', accessToken: 'demo-token' };
  }
  const data = await request<AuthUser>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return data;
}

export async function fetchProducts(params: {
  page: number;
  pageSize: number;
  search?: string;
  categoryId?: number;
}): Promise<PagedResult<Product>> {
  if (isDemo()) {
    let all = [...mockProducts];
    if (params.search) all = all.filter((p) => p.name.toLowerCase().includes(params.search!.toLowerCase()));
    if (params.categoryId) all = all.filter((p) => p.categoryId === params.categoryId);
    return paginate(all, params.page, params.pageSize);
  }
  const q = new URLSearchParams({ page: String(params.page), pageSize: String(params.pageSize) });
  if (params.search) q.set('search', params.search);
  if (params.categoryId) q.set('categoryId', String(params.categoryId));
  return request<PagedResult<Product>>(`/api/products?${q.toString()}`);
}

export async function createProduct(body: Omit<Product, 'id' | 'isActive'>): Promise<Product> {
  if (isDemo()) {
    const p: Product = { ...body, id: Math.max(...mockProducts.map((x) => x.id)) + 1, isActive: true };
    mockProducts.unshift(p);
    return p;
  }
  return request<Product>('/api/products', { method: 'POST', body: JSON.stringify(body) });
}

export async function updateProduct(id: number, body: { name: string; description?: string; price: number; isActive: boolean }): Promise<Product> {
  if (isDemo()) {
    const p = mockProducts.find((x) => x.id === id);
    if (!p) throw new Error('Product not found.');
    Object.assign(p, body);
    return p;
  }
  return request<Product>(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(body) });
}

export async function deleteProduct(id: number): Promise<void> {
  if (isDemo()) {
    const p = mockProducts.find((x) => x.id === id);
    if (p) p.isActive = false;
    return;
  }
  await request<void>(`/api/products/${id}`, { method: 'DELETE' });
}

export async function fetchMyOrders(params: { page: number; pageSize: number }): Promise<PagedResult<Order>> {
  if (isDemo()) return paginate([...mockOrders].reverse(), params.page, params.pageSize);
  const q = new URLSearchParams({ page: String(params.page), pageSize: String(params.pageSize) });
  return request<PagedResult<Order>>(`/api/orders/mine?${q.toString()}`);
}

export async function fetchAllOrdersForDashboard(): Promise<Order[]> {
  if (isDemo()) return mockOrders;
  const page = await fetchMyOrders({ page: 1, pageSize: 100 });
  return page.items;
}
