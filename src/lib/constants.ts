export const SITE = {
  name: 'VELMAX',
  tagline: 'Technology. Refined.',
  description:
    'Discover premium electronics designed for the way you live, work and create. VELMAX — technology, refined.',
  email: 'concierge@velmax.example',
  phone: '+91 1800 123 4567',
  address: 'Velmax House, 12 Meridian Road, New Delhi 110001, India',
} as const;

export const CATEGORIES = [
  { name: 'Smartphones', slug: 'smartphones', tagline: 'Pocket-sized perfection', image: 'photo-1592750475338-74b7b21085ab' },
  { name: 'Laptops & Computers', slug: 'laptops-computers', tagline: 'Power without compromise', image: 'photo-1517336714731-489689fd1ca8' },
  { name: 'Headphones & Audio', slug: 'headphones-audio', tagline: 'Sound, in its purest form', image: 'photo-1505740420928-5e560c06d30e' },
  { name: 'Smartwatches', slug: 'smartwatches', tagline: 'Time, intelligently kept', image: 'photo-1546868871-7041f2a55e12' },
  { name: 'Gaming', slug: 'gaming', tagline: 'Play without limits', image: 'photo-1606144042614-b2417e99c4e3' },
  { name: 'Cameras', slug: 'cameras', tagline: 'Every moment, considered', image: 'photo-1516035069371-29a1b244cc32' },
  { name: 'Accessories', slug: 'accessories', tagline: 'The finer details', image: 'photo-1587829741301-dc798b83add3' },
] as const;

export function categoryHref(slug: string) {
  return `/shop/${slug}`;
}

export const SORT_OPTIONS = [
  { value: 'relevant', label: 'Most Relevant' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest First' },
  { value: 'bestselling', label: 'Best Selling' },
  { value: 'rating', label: 'Top Rated' },
] as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  RETURN_REQUESTED: 'Return Requested',
  RETURNED: 'Returned',
};

export const ORDER_TRACK_STEPS = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
] as const;

export const FREE_SHIPPING_THRESHOLD = 49999;
export const DEFAULT_SHIPPING_FEE = 490;
export const TAX_RATE = 0.18;

export function unsplash(id: string, width = 1000) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
}
