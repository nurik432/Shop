import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format price in Russian rubles
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

/**
 * Get full Strapi media URL
 */
export function getStrapiMedia(url: string | null | undefined): string {
  if (!url) return '/placeholder.svg';
  if (url.startsWith('http')) return url;
  return `${process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337'}${url}`;
}

/**
 * Generate order status badge classes
 */
export function getStatusBadgeClass(status: string): string {
  const map: Record<string, string> = {
    new: 'badge-new',
    packing: 'badge-packing',
    shipping: 'badge-shipping',
    delivered: 'badge-delivered',
    canceled: 'badge-canceled',
  };
  return map[status] || 'badge';
}

/**
 * Translate order status to Russian
 */
export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    new: 'Новый',
    packing: 'Сборка',
    shipping: 'В пути',
    delivered: 'Доставлен',
    canceled: 'Отменён',
  };
  return map[status] || status;
}
