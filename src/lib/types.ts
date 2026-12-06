export interface Product {
  id: number;
  categoryId: number;
  sku: string;
  name: string;
  description: string | null;
  price: number;
  isActive: boolean;
}

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  status: string;
  totalAmount: number;
  shippingAddress: string | null;
  createdAt: string;
  items: OrderItem[];
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface AuthUser {
  userId: string;
  email: string;
  fullName: string;
  role: string;
  accessToken: string;
}
