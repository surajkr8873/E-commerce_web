import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { FulfillmentStatus, PaymentStatus, Product, ProductVariant } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  amount: number | null | undefined,
  currency = "USD",
  symbol = "$",
  options?: { maximumFractionDigits?: number }
) {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return `${symbol}0.00`;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: options?.maximumFractionDigits ?? 2,
    }).format(amount);
  } catch {
    return `${symbol}${amount.toFixed(2)}`;
  }
}

export function formatCompactCurrency(amount: number, symbol = "$") {
  if (Math.abs(amount) >= 1_000_000) return `${symbol}${(amount / 1_000_000).toFixed(1)}M`;
  if (Math.abs(amount) >= 1_000) return `${symbol}${(amount / 1_000).toFixed(1)}K`;
  return `${symbol}${amount.toFixed(0)}`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export function formatDateTime(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function getEffectivePrice(product: Pick<Product, "price" | "sale_price" | "sale_start" | "sale_end">) {
  if (!product.sale_price) return product.price;
  const now = Date.now();
  if (product.sale_start && new Date(product.sale_start).getTime() > now) return product.price;
  if (product.sale_end && new Date(product.sale_end).getTime() < now) return product.price;
  return product.sale_price;
}

export function isOnSale(product: Pick<Product, "price" | "sale_price" | "sale_start" | "sale_end">) {
  return getEffectivePrice(product) < product.price;
}

export function getDiscountPercent(price: number, salePrice: number) {
  if (!salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

export function getVariantPrice(product: Product, variant: ProductVariant | null) {
  if (variant?.price) return variant.price;
  return getEffectivePrice(product);
}

export function getProductStock(product: Product) {
  if (product.variants.length > 0) {
    return product.variants.reduce((sum, variant) => sum + variant.stock_quantity, 0);
  }
  return product.stock_quantity;
}

export function isProductInStock(product: Product) {
  if (product.status !== "active") return false;
  if (!product.track_inventory) return true;
  if (getProductStock(product) > 0) return true;
  return product.allow_backorders;
}

export function getPrimaryImage(product: Product) {
  return product.images?.slice().sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url || product.og_image_url || "";
}

export function getSecondaryImage(product: Product) {
  return product.images?.slice().sort((a, b) => a.sort_order - b.sort_order)[1]?.image_url || null;
}

export function getProductColors(product: Product): string[] {
  return product.options?.find((o) => o.name.toLowerCase() === "color")?.values.map((v) => v.value) ?? [];
}

export function getProductSizes(product: Product): string[] {
  return product.options?.find((o) => o.name.toLowerCase() === "size")?.values.map((v) => v.value) ?? [];
}

export function colorToHex(color: string) {
  const map: Record<string, string> = {
    black: "#1A1A1A", ivory: "#F4F0E6", cream: "#EFE9DA", white: "#FAFAFA", camel: "#C19A6B",
    tan: "#D2B48C", brown: "#6F4E37", chocolate: "#4B3226", charcoal: "#3A3A3A", grey: "#8A8A8A",
    gray: "#8A8A8A", navy: "#1E2A44", blue: "#2563EB", indigo: "#3F4C6B", olive: "#6B6B47",
    green: "#3F5E4D", forest: "#2F4739", red: "#B23A3A", burgundy: "#6E2B35", pink: "#D8A7B1",
    sand: "#D8C7B0", stone: "#B7B0A4", oat: "#E5D9C5", champagne: "#E8D9C4", silver: "#C0C0C0", gold: "#C6A45C",
  };
  return map[color.toLowerCase()] ?? "#B7B0A4";
}

export function formatOrderStatus(status: FulfillmentStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function orderStatusClasses(status: FulfillmentStatus) {
  return {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    processing: "bg-blue-50 text-blue-700 border-blue-200",
    shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
    delivered: "bg-green-50 text-green-700 border-green-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
  }[status] ?? "bg-neutral-50 text-neutral-600 border-neutral-200";
}

export function paymentStatusClasses(status: PaymentStatus) {
  return {
    paid: "bg-green-50 text-green-700 border-green-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    failed: "bg-red-50 text-red-700 border-red-200",
    refunded: "bg-neutral-100 text-neutral-600 border-neutral-200",
  }[status] ?? "bg-neutral-50 text-neutral-600 border-neutral-200";
}

export function getInitials(name?: string | null) {
  if (!name) return "M";
  return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

export function calculateTax(subtotalAfterDiscount: number, taxRate: number, taxInclusive: boolean) {
  if (!taxRate) return 0;
  if (taxInclusive) return subtotalAfterDiscount - subtotalAfterDiscount / (1 + taxRate / 100);
  return (subtotalAfterDiscount * taxRate) / 100;
}

export function calculateCouponDiscount(coupon: { type: "percentage" | "fixed"; value: number }, subtotal: number) {
  if (coupon.type === "percentage") return Math.round(subtotal * (coupon.value / 100) * 100) / 100;
  return Math.min(coupon.value, subtotal);
}

export function generateSku(title: string) {
  const prefix = title
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.slice(0, 3).toUpperCase())
    .join("-");
  return `${prefix || "MSN"}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function truncate(value: string, length = 120) {
  if (value.length <= length) return value;
  return `${value.slice(0, length).trimEnd()}…`;
}

export function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function absoluteUrl(path = "") {
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function getOrderProgress(status: FulfillmentStatus) {
  return { pending: 1, processing: 2, shipped: 3, delivered: 4, cancelled: 0 }[status] ?? 0;
}
