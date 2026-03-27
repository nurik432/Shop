/**
 * Strapi API Client
 *
 * Functions for interacting with the Strapi backend REST API.
 */

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';

// ────── Types ──────

export interface StrapiImage {
  url: string;
  alternativeText?: string;
  width?: number;
  height?: number;
  formats?: {
    small?: { url: string };
    medium?: { url: string };
    thumbnail?: { url: string };
  };
}

export interface Category {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  image?: StrapiImage;
}

export interface Product {
  id: number;
  documentId: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category?: Category;
  image?: StrapiImage[];
}

export interface OrderItem {
  product: string;  // documentId
  quantity: number;
  price_at_purchase: number;
}

export interface Order {
  id: number;
  documentId: string;
  id_public: string;
  customer_phone: string;
  delivery_address: string;
  total_amount: number;
  status: 'new' | 'packing' | 'shipping' | 'delivered' | 'canceled';
  payment_method: 'cash' | 'card_online' | 'card_on_delivery';
  delivery_time?: string;
  items: OrderItem[];
  assigned_courier?: { id: number; documentId: string; username: string };
}

export interface StockValidationResult {
  available: boolean;
  unavailable: Array<{
    product: string;
    name?: string;
    reason: string;
    requested: number;
    available: number;
  }>;
}

// ────── Generic Helpers ──────

async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${STRAPI_URL}/api${endpoint}`;

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const res = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error?.error?.message || `API Error: ${res.status}`);
  }

  return res.json();
}

function authHeaders(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}` };
}

// ────── Categories ──────

export async function getCategories(): Promise<Category[]> {
  const data = await fetchAPI<{ data: Category[] }>(
    '/categories?populate=image&sort=name:asc'
  );
  return data.data;
}

// ────── Products ──────

export async function getProducts(params?: {
  categorySlug?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ data: Product[]; meta: { pagination: { total: number; page: number; pageSize: number; pageCount: number } } }> {
  const searchParams = new URLSearchParams();
  searchParams.set('populate[image]', 'true');
  searchParams.set('populate[category]', 'true');
  searchParams.set('sort', 'name:asc');

  if (params?.categorySlug) {
    searchParams.set('filters[category][slug][$eq]', params.categorySlug);
  }

  if (params?.search) {
    searchParams.set('filters[name][$containsi]', params.search);
  }

  searchParams.set('pagination[page]', String(params?.page || 1));
  searchParams.set('pagination[pageSize]', String(params?.pageSize || 25));

  return fetchAPI(`/products?${searchParams.toString()}`);
}

export async function getProduct(documentId: string): Promise<Product> {
  const data = await fetchAPI<{ data: Product }>(
    `/products/${documentId}?populate[image]=true&populate[category]=true`
  );
  return data.data;
}

// ────── Orders ──────

export async function validateStock(
  items: Array<{ product: string; quantity: number }>
): Promise<StockValidationResult> {
  return fetchAPI('/orders/validate-stock', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

export async function createOrder(orderData: {
  customer_phone: string;
  delivery_address: string;
  total_amount: number;
  payment_method: string;
  delivery_time?: string;
  items: OrderItem[];
}): Promise<Order> {
  const data = await fetchAPI<{ data: Order }>('/orders', {
    method: 'POST',
    body: JSON.stringify({ data: orderData }),
  });
  return data.data;
}

// ────── Courier API ──────

export async function courierLogin(
  identifier: string,
  password: string
): Promise<{ jwt: string; user: { id: number; documentId: string; username: string } }> {
  return fetchAPI('/auth/local', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });
}

export async function getCourierOrders(
  token: string,
  courierDocumentId: string
): Promise<Order[]> {
  const params = new URLSearchParams();
  params.set('filters[status][$eq]', 'shipping');
  params.set('filters[assigned_courier][documentId][$eq]', courierDocumentId);
  params.set('populate[items][populate][product]', 'true');
  params.set('sort', 'createdAt:desc');

  const data = await fetchAPI<{ data: Order[] }>(`/orders?${params.toString()}`, {
    headers: authHeaders(token),
  });
  return data.data;
}

export async function updateOrderStatus(
  token: string,
  documentId: string,
  status: string
): Promise<Order> {
  const data = await fetchAPI<{ data: Order }>(`/orders/${documentId}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ data: { status } }),
  });
  return data.data;
}
