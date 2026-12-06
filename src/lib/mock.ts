import type { Order, PagedResult, Product } from './types';

const NAMES = [
  'Wireless Headphones', 'Smart Watch', 'Ergonomic Chair', 'Mechanical Keyboard', 'LED Desk Lamp',
  'Leather Wallet', 'Trail Backpack', 'Insulated Bottle', 'Bluetooth Speaker', 'Yoga Mat',
  'Ceramic Mug Set', 'Standing Desk', 'Noise-Cancel Earbuds', 'Portable Blender', 'Linen Bedsheet Set',
  'Running Shoes', 'Sunglasses', 'Canvas Tote', 'Air Purifier', 'Espresso Maker',
  'Gaming Mouse', 'USB-C Hub', 'Monitor Stand', 'Weighted Blanket',
];

export const mockProducts: Product[] = NAMES.map((name, i) => ({
  id: i + 1,
  categoryId: (i % 8) + 1,
  sku: `SKU-${String(i + 1).padStart(4, '0')}`,
  name,
  description: `Demo product — ${name}`,
  price: Math.round((19 + ((i * 37) % 380) + (i % 7) * 0.99) * 100) / 100,
  isActive: true,
}));

const STATUSES = ['delivered', 'paid', 'shipped', 'pending', 'delivered', 'paid'];

export const mockOrders: Order[] = Array.from({ length: 36 }, (_, i) => {
  const items = [0, 1].slice(0, (i % 2) + 1).map((j) => {
    const p = mockProducts[(i * 3 + j * 5) % mockProducts.length];
    return { productId: p.id, productName: p.name, quantity: (i % 3) + 1, unitPrice: p.price };
  });
  const daysAgo = 35 - i;
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return {
    id: String(1000 + i),
    status: STATUSES[i % STATUSES.length],
    totalAmount: Math.round(items.reduce((s, it) => s + it.quantity * it.unitPrice, 0) * 100) / 100,
    shippingAddress: `${i + 12} Demo Street`,
    createdAt: d.toISOString(),
    items,
  };
});

export function paginate<T>(all: T[], page: number, pageSize: number): PagedResult<T> {
  const totalCount = all.length;
  const totalPages = Math.ceil(totalCount / pageSize);
  return {
    items: all.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageSize,
    totalCount,
    totalPages,
    hasNext: page < totalPages,
    hasPrevious: page > 1,
  };
}
