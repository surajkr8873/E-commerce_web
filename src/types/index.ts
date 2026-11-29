export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  image: string;
  images: string[];
  category: { name: string; slug: string };
  brand: { name: string; slug: string };
  createdAt: string;
};

export type ProductDetailData = ProductCardData & {
  description: string;
  shortDesc: string | null;
  tags: string[];
  keywords: string[];
  specs: Record<string, string>;
  variants: { id: string; name: string; value: string; priceDelta: number; stock: number; sku: string | null }[];
  reviews: { id: string; rating: number; title: string | null; body: string; createdAt: string; user: { name: string } }[];
  avgRating: number;
};

export type CartLine = {
  id: string;
  quantity: number;
  product: ProductCardData;
  variant: string | null;
  unitPrice: number;
  lineTotal: number;
};

export type CartTotals = {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  couponCode: string | null;
  couponMessage?: string;
};

export type ApiError = { error: string; fields?: Record<string, string> };

export type ToastKind = 'success' | 'error' | 'info';
