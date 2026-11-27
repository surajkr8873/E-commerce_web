import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "./supabase/admin";
import { createPublicClient } from "./supabase/public";
import { createSupabaseServerClient } from "./supabase/server";
import {
  demoAddresses, demoCategories, demoCoupons, demoCustomerNotes, demoHeroSlides,
  demoMedia, demoOrders, demoPageSeo, demoProducts, demoPromotion, demoProfiles,
  demoReviews, demoSeoSettings, demoShippingMethods, demoSiteSettings, demoSocialPosts,
  demoTestimonials,
} from "./demo-data";
import type {
  Address, Category, Coupon, CustomerNote, DashboardStats, HeroSlide, MediaItem, Order,
  OrderItem, PageSeo, Product, Profile, Promotion, Review, SeoSettings, ShippingMethod,
  SiteSettings, SocialPost, Testimonial,
} from "./types";

const PRODUCT_SELECT = `
  *,
  category:categories(*),
  images:product_images(*),
  options:product_options(*, values:product_option_values(*)),
  variants:product_variants(*)
`;

function normalizeProduct(row: any): Product {
  return {
    ...row,
    price: Number(row.price ?? 0),
    sale_price: row.sale_price === null || row.sale_price === undefined ? null : Number(row.sale_price),
    stock_quantity: Number(row.stock_quantity ?? 0),
    rating_average: Number(row.rating_average ?? 0),
    rating_count: Number(row.rating_count ?? 0),
    sold_count: Number(row.sold_count ?? 0),
    tags: row.tags ?? [],
    images: (row.images ?? []).sort((a: any, b: any) => a.sort_order - b.sort_order),
    options: (row.options ?? [])
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map((option: any) => ({
        ...option,
        values: (option.values ?? []).sort((a: any, b: any) => a.sort_order - b.sort_order),
      })),
    variants: (row.variants ?? []).map((variant: any) => ({
      ...variant,
      price: variant.price === null || variant.price === undefined ? null : Number(variant.price),
      stock_quantity: Number(variant.stock_quantity ?? 0),
      option_values: variant.option_values ?? [],
    })),
  };
}

function normalizeOrder(row: any): Order {
  const items: OrderItem[] = (row.order_items ?? []).map((item: any) => ({
    ...item,
    quantity: Number(item.quantity ?? 1),
    unit_price: Number(item.unit_price ?? 0),
    line_total: Number(item.line_total ?? 0),
  }));
  return {
    ...row,
    shipping_cost: Number(row.shipping_cost ?? 0),
    subtotal: Number(row.subtotal ?? 0),
    discount_amount: Number(row.discount_amount ?? 0),
    tax_amount: Number(row.tax_amount ?? 0),
    total: Number(row.total ?? 0),
    items,
    timeline: (row.order_timeline ?? []).sort(
      (a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    ),
    customer_name: row.shipping_address?.full_name ?? row.email,
    customer_email: row.email,
  };
}

function filterDemoProducts(opts: {
  category?: string;
  search?: string;
  sort?: string;
  limit?: number;
  includeDrafts?: boolean;
} = {}): Product[] {
  let items = [...demoProducts];
  if (!opts.includeDrafts) items = items.filter((p) => p.status === "active");
  if (opts.category) {
    const category = demoCategories.find((c) => c.slug === opts.category || c.id === opts.category);
    if (category) items = items.filter((p) => p.category_id === category.id);
  }
  if (opts.search) {
    const q = opts.search.toLowerCase();
    items = items.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.short_description ?? "").toLowerCase().includes(q) ||
        (p.tags ?? []).some((tag) => tag.toLowerCase().includes(q)) ||
        p.sku.toLowerCase().includes(q)
    );
  }
  switch (opts.sort) {
    case "newest":
      items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      break;
    case "best-selling":
      items.sort((a, b) => b.sold_count - a.sold_count);
      break;
    case "price-asc":
      items.sort((a, b) => (a.sale_price ?? a.price) - (b.sale_price ?? b.price));
      break;
    case "price-desc":
      items.sort((a, b) => (b.sale_price ?? b.price) - (a.sale_price ?? a.price));
      break;
    case "rating":
      items.sort((a, b) => b.rating_average - a.rating_average);
      break;
    default:
      items.sort(
        (a, b) =>
          Number((b.tags ?? []).includes("featured")) - Number((a.tags ?? []).includes("featured")) ||
          b.sold_count - a.sold_count
      );
  }
  return typeof opts.limit === "number" ? items.slice(0, opts.limit) : items;
}

function buildCategoryTree(categories: Category[], counts: Record<string, number>): Category[] {
  const enriched = categories.map((category) => ({
    ...category,
    product_count: counts[category.id] ?? 0,
    children: [] as Category[],
  }));
  const byParent = new Map<string | null, Category[]>();
  enriched.forEach((category) => {
    const key = category.parent_id ?? null;
    byParent.set(key, [...(byParent.get(key) ?? []), category]);
  });
  enriched.forEach((category) => {
    category.children = byParent.get(category.id) ?? [];
  });
  return (byParent.get(null) ?? []).sort((a, b) => a.sort_order - b.sort_order);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const db = createPublicClient();
  if (!db) return demoSiteSettings;
  try {
    const { data, error } = await db.from("site_settings").select("*").limit(1).maybeSingle();
    if (error || !data) return demoSiteSettings;
    return { ...demoSiteSettings, ...data };
  } catch {
    return demoSiteSettings;
  }
}

export async function getSeoSettings(): Promise<SeoSettings> {
  const db = createPublicClient();
  if (!db) return demoSeoSettings;
  try {
    const { data } = await db.from("seo_settings").select("*").limit(1).maybeSingle();
    return data ? { ...demoSeoSettings, ...data } : demoSeoSettings;
  } catch {
    return demoSeoSettings;
  }
}

export async function getPageSeo(slug: string): Promise<PageSeo | null> {
  const db = createPublicClient();
  if (!db) return demoPageSeo.find((page) => page.page_slug === slug) ?? null;
  try {
    const { data } = await db.from("page_seo").select("*").eq("page_slug", slug).maybeSingle();
    return (data as PageSeo | null) ?? null;
  } catch {
    return null;
  }
}

export async function getCategories(): Promise<Category[]> {
  const db = createPublicClient();
  if (!db) {
    const counts: Record<string, number> = {};
    demoProducts.forEach((p) => {
      if (p.category_id) counts[p.category_id] = (counts[p.category_id] ?? 0) + 1;
    });
    return buildCategoryTree(demoCategories, counts);
  }
  try {
    const [{ data: categories }, { data: products }] = await Promise.all([
      db.from("categories").select("*").order("sort_order", { ascending: true }),
      db.from("products").select("category_id").eq("status", "active"),
    ]);
    if (!categories) return [];
    const counts: Record<string, number> = {};
    (products ?? []).forEach((product: any) => {
      if (product.category_id) counts[product.category_id] = (counts[product.category_id] ?? 0) + 1;
    });
    return buildCategoryTree(categories as Category[], counts);
  } catch {
    return buildCategoryTree(demoCategories, {});
  }
}

export async function getProducts(options: {
  category?: string;
  search?: string;
  sort?: string;
  limit?: number;
  includeDrafts?: boolean;
} = {}): Promise<Product[]> {
  const db = createPublicClient();
  if (!db) return filterDemoProducts(options);

  try {
    let categoryId: string | null = null;
    if (options.category) {
      const { data: category } = await db
        .from("categories")
        .select("id")
        .or(`slug.eq.${options.category},id.eq.${options.category}`)
        .maybeSingle();
      categoryId = category?.id ?? null;
    }

    let query = db.from("products").select(PRODUCT_SELECT);
    if (!options.includeDrafts) query = query.eq("status", "active");
    if (categoryId) query = query.eq("category_id", categoryId);
    if (options.search) {
      const term = options.search.replace(/[%,()]/g, " ").trim();
      query = query.or(
        `title.ilike.%${term}%,short_description.ilike.%${term}%,sku.ilike.%${term}%`
      );
    }

    switch (options.sort) {
      case "newest":
        query = query.order("created_at", { ascending: false });
        break;
      case "best-selling":
        query = query.order("sold_count", { ascending: false });
        break;
      case "price-asc":
        query = query.order("price", { ascending: true });
        break;
      case "price-desc":
        query = query.order("price", { ascending: false });
        break;
      case "rating":
        query = query.order("rating_average", { ascending: false });
        break;
      default:
        query = query.order("created_at", { ascending: false });
    }

    if (options.limit) query = query.limit(options.limit);
    const { data, error } = await query;
    if (error) return filterDemoProducts(options);
    return (data ?? []).map(normalizeProduct);
  } catch {
    return filterDemoProducts(options);
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const db = createPublicClient();
  if (!db) return demoProducts.find((p) => p.slug === slug) ?? null;
  try {
    const { data, error } = await db
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("slug", slug)
      .maybeSingle();
    if (error || !data) return null;
    return normalizeProduct(data);
  } catch {
    return null;
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  const db = createPublicClient();
  if (!db) return demoProducts.find((p) => p.id === id) ?? null;
  try {
    const { data } = await db.from("products").select(PRODUCT_SELECT).eq("id", id).maybeSingle();
    return data ? normalizeProduct(data) : null;
  } catch {
    return null;
  }
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const db = createPublicClient();
  if (!db) {
    const related = demoProducts.filter(
      (p) => p.id !== product.id && (p.category_id === product.category_id || (p.tags ?? []).some((t) => (product.tags ?? []).includes(t)))
    );
    return (related.length ? related : demoProducts.filter((p) => p.id !== product.id)).slice(0, limit);
  }
  try {
    let query = db.from("products").select(PRODUCT_SELECT).eq("status", "active").neq("id", product.id);
    if (product.category_id) query = query.eq("category_id", product.category_id);
    const { data } = await query.limit(limit);
    if (data && data.length) return data.map(normalizeProduct);
    const { data: fallback } = await db
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("status", "active")
      .neq("id", product.id)
      .limit(limit);
    return (fallback ?? []).map(normalizeProduct);
  } catch {
    return [];
  }
}

export async function getReviews(productId: string): Promise<Review[]> {
  const db = createPublicClient();
  if (!db) return demoReviews.filter((review) => review.product_id === productId);
  try {
    const { data } = await db
      .from("reviews")
      .select("*, profile:profiles(full_name)")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    return (data ?? []).map((review: any) => ({
      ...review,
      author_name: review.profile?.full_name ?? "Verified Client",
      profile: undefined,
    }));
  } catch {
    return [];
  }
}

export function getRatingBreakdown(reviews: Review[]) {
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } as Record<number, number>;
  reviews.forEach((review) => {
    const rating = Math.round(review.rating);
    if (rating >= 1 && rating <= 5) counts[rating] += 1;
  });
  const total = reviews.length || 1;
  return {
    counts,
    total: reviews.length,
    average: reviews.length
      ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
      : 0,
    percentages: [5, 4, 3, 2, 1].map((star) => ({
      star,
      percentage: Math.round((counts[star] / total) * 100),
    })),
  };
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  const db = createPublicClient();
  if (!db) return demoHeroSlides;
  try {
    const { data } = await db
      .from("hero_slides")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    return (data as HeroSlide[] | null) ?? [];
  } catch {
    return demoHeroSlides;
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const db = createPublicClient();
  if (!db) return demoTestimonials;
  try {
    const { data } = await db
      .from("testimonials")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    return (data as Testimonial[] | null) ?? [];
  } catch {
    return demoTestimonials;
  }
}

export async function getSocialPosts(): Promise<SocialPost[]> {
  const db = createPublicClient();
  if (!db) return demoSocialPosts;
  try {
    const { data } = await db
      .from("social_posts")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    return (data as SocialPost[] | null) ?? [];
  } catch {
    return demoSocialPosts;
  }
}

export async function getShippingMethods(): Promise<ShippingMethod[]> {
  const db = createPublicClient();
  if (!db) return demoShippingMethods;
  try {
    const { data } = await db
      .from("shipping_methods")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    return (data as ShippingMethod[] | null) ?? [];
  } catch {
    return demoShippingMethods;
  }
}

export async function getActivePromotion(): Promise<Promotion | null> {
  const db = createPublicClient();
  if (!db) return demoPromotion;
  try {
    const { data } = await db
      .from("promotions")
      .select("*")
      .eq("is_active", true)
      .order("starts_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return (data as Promotion | null) ?? null;
  } catch {
    return null;
  }
}

/* ─── Account ─────────────────────────────────────────────────────────────── */

export async function getUserOrders(userId: string): Promise<Order[]> {
  const db = createSupabaseServerClient();
  if (!db) return [];
  const { data } = await db
    .from("orders")
    .select("*, order_items(*), order_timeline(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data ?? []).map(normalizeOrder);
}

export async function getUserOrder(userId: string, orderId: string): Promise<Order | null> {
  const db = createSupabaseServerClient();
  if (!db) return null;
  const { data } = await db
    .from("orders")
    .select("*, order_items(*), order_timeline(*)")
    .eq("user_id", userId)
    .eq("id", orderId)
    .maybeSingle();
  return data ? normalizeOrder(data) : null;
}

export async function getUserAddresses(userId: string): Promise<Address[]> {
  const db = createSupabaseServerClient();
  if (!db) return [];
  const { data } = await db
    .from("addresses")
    .select("*")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });
  return (data as Address[] | null) ?? [];
}

export async function getWishlistProducts(userId: string): Promise<Product[]> {
  const db = createSupabaseServerClient();
  if (!db) return [];
  const { data: rows } = await db.from("wishlist").select("product_id").eq("user_id", userId);
  const ids = (rows ?? []).map((row: any) => row.product_id);
  if (!ids.length) return [];
  const { data } = await db.from("products").select(PRODUCT_SELECT).in("id", ids);
  return (data ?? []).map(normalizeProduct);
}

/* ─── Admin ───────────────────────────────────────────────────────────────── */

function adminDb(): SupabaseClient | null {
  return createAdminClient() ?? createSupabaseServerClient();
}

export async function getAdminProducts(): Promise<Product[]> {
  const db = adminDb();
  if (!db) return [...demoProducts].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const { data } = await db
    .from("products")
    .select(PRODUCT_SELECT)
    .order("created_at", { ascending: false });
  return (data ?? []).map(normalizeProduct);
}

export async function getAdminCategories(): Promise<Category[]> {
  const db = adminDb();
  if (!db) {
    const counts: Record<string, number> = {};
    demoProducts.forEach((product) => {
      if (product.category_id) counts[product.category_id] = (counts[product.category_id] ?? 0) + 1;
    });
    return buildCategoryTree(demoCategories, counts);
  }
  const { data } = await db.from("categories").select("*").order("sort_order", { ascending: true });
  return buildCategoryTree((data as Category[] | null) ?? [], {});
}

export async function getAdminOrders(filters: {
  search?: string;
  status?: string;
  payment?: string;
  from?: string;
  to?: string;
  minTotal?: number;
  maxTotal?: number;
  limit?: number;
} = {}): Promise<Order[]> {
  const db = adminDb();
  if (!db) {
    let orders = [...demoOrders];
    if (filters.status) orders = orders.filter((o) => o.fulfillment_status === filters.status);
    if (filters.payment) orders = orders.filter((o) => o.payment_status === filters.payment);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      orders = orders.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          o.email.toLowerCase().includes(q) ||
          (o.customer_name ?? "").toLowerCase().includes(q)
      );
    }
    if (filters.minTotal !== undefined) orders = orders.filter((o) => o.total >= filters.minTotal!);
    if (filters.maxTotal !== undefined) orders = orders.filter((o) => o.total <= filters.maxTotal!);
    return typeof filters.limit === "number" ? orders.slice(0, filters.limit) : orders;
  }

  let query = db
    .from("orders")
    .select("*, order_items(*), order_timeline(*)")
    .order("created_at", { ascending: false });
  if (filters.status) query = query.eq("fulfillment_status", filters.status);
  if (filters.payment) query = query.eq("payment_status", filters.payment);
  if (filters.from) query = query.gte("created_at", filters.from);
  if (filters.to) query = query.lte("created_at", filters.to);
  if (filters.minTotal !== undefined) query = query.gte("total", filters.minTotal);
  if (filters.maxTotal !== undefined) query = query.lte("total", filters.maxTotal);
  if (filters.search) {
    const term = filters.search.replace(/[%,()]/g, " ").trim();
    query = query.or(`order_number.ilike.%${term}%,email.ilike.%${term}%`);
  }
  if (filters.limit) query = query.limit(filters.limit);
  const { data } = await query;
  return (data ?? []).map(normalizeOrder);
}

export async function getAdminOrderById(id: string): Promise<Order | null> {
  const db = adminDb();
  if (!db) return demoOrders.find((o) => o.id === id || o.order_number === id) ?? null;
  const { data } = await db
    .from("orders")
    .select("*, order_items(*), order_timeline(*)")
    .eq("id", id)
    .maybeSingle();
  if (data) return normalizeOrder(data);
  const { data: byNumber } = await db
    .from("orders")
    .select("*, order_items(*), order_timeline(*)")
    .eq("order_number", id)
    .maybeSingle();
  return byNumber ? normalizeOrder(byNumber) : null;
}

export interface CustomerWithStats extends Profile {
  order_count: number;
  total_spent: number;
  last_order_at: string | null;
}

export async function getAdminCustomers(): Promise<CustomerWithStats[]> {
  const db = adminDb();
  if (!db) {
    return demoProfiles
      .filter((profile) => profile.role === "customer")
      .map((profile) => {
        const orders = demoOrders.filter((order) => order.user_id === profile.id);
        return {
          ...profile,
          order_count: orders.length,
          total_spent: orders.filter((o) => o.payment_status === "paid").reduce((sum, o) => sum + o.total, 0),
          last_order_at: orders[0]?.created_at ?? null,
        };
      })
      .sort((a, b) => b.total_spent - a.total_spent);
  }

  const [{ data: profiles }, { data: orders }] = await Promise.all([
    db.from("profiles").select("*").eq("role", "customer").order("created_at", { ascending: false }),
    db.from("orders").select("user_id, total, payment_status, created_at").order("created_at", { ascending: false }),
  ]);
  return ((profiles as Profile[] | null) ?? []).map((profile) => {
    const customerOrders = (orders ?? []).filter((order: any) => order.user_id === profile.id);
    return {
      ...profile,
      order_count: customerOrders.length,
      total_spent: customerOrders
        .filter((order: any) => order.payment_status === "paid")
        .reduce((sum: number, order: any) => sum + Number(order.total ?? 0), 0),
      last_order_at: customerOrders[0]?.created_at ?? null,
    };
  }).sort((a, b) => b.total_spent - a.total_spent);
}

export async function getAdminCustomer(id: string): Promise<{
  profile: Profile | null;
  orders: Order[];
  addresses: Address[];
  notes: CustomerNote[];
}> {
  const db = adminDb();
  if (!db) {
    return {
      profile: demoProfiles.find((profile) => profile.id === id) ?? null,
      orders: demoOrders.filter((order) => order.user_id === id),
      addresses: demoAddresses.filter((address) => address.user_id === id),
      notes: demoCustomerNotes.filter((note) => note.user_id === id),
    };
  }
  const [{ data: profile }, { data: orders }, { data: addresses }, { data: notes }] = await Promise.all([
    db.from("profiles").select("*").eq("id", id).maybeSingle(),
    db.from("orders").select("*, order_items(*), order_timeline(*)").eq("user_id", id).order("created_at", { ascending: false }),
    db.from("addresses").select("*").eq("user_id", id).order("is_default", { ascending: false }),
    db.from("customer_notes").select("*").eq("user_id", id).order("created_at", { ascending: false }),
  ]);
  return {
    profile: (profile as Profile | null) ?? null,
    orders: (orders ?? []).map(normalizeOrder),
    addresses: (addresses as Address[] | null) ?? [],
    notes: (notes as CustomerNote[] | null) ?? [],
  };
}

export async function getAdminCoupons(): Promise<Coupon[]> {
  const db = adminDb();
  if (!db) return demoCoupons;
  const { data } = await db.from("coupons").select("*").order("created_at", { ascending: false });
  return ((data as Coupon[] | null) ?? []).map((coupon) => ({
    ...coupon,
    value: Number(coupon.value),
    min_order_amount: coupon.min_order_amount === null ? null : Number(coupon.min_order_amount),
  }));
}

export async function getAdminMedia(): Promise<MediaItem[]> {
  const db = adminDb();
  if (!db) return demoMedia;
  const { data } = await db.from("media").select("*").order("created_at", { ascending: false });
  return (data as MediaItem[] | null) ?? [];
}

export async function getAdminHeroSlides(): Promise<HeroSlide[]> {
  const db = adminDb();
  if (!db) return demoHeroSlides;
  const { data } = await db.from("hero_slides").select("*").order("sort_order", { ascending: true });
  return (data as HeroSlide[] | null) ?? [];
}

export async function getAdminShippingMethods(): Promise<ShippingMethod[]> {
  const db = adminDb();
  if (!db) return demoShippingMethods;
  const { data } = await db.from("shipping_methods").select("*").order("sort_order", { ascending: true });
  return (data as ShippingMethod[] | null) ?? [];
}

export async function getAdminPromotions(): Promise<Promotion[]> {
  const db = adminDb();
  if (!db) return [demoPromotion];
  const { data } = await db.from("promotions").select("*").order("starts_at", { ascending: false });
  return (data as Promotion[] | null) ?? [];
}

export async function getAdminSeoSettings(): Promise<SeoSettings> {
  const db = adminDb();
  if (!db) return demoSeoSettings;
  const { data } = await db.from("seo_settings").select("*").limit(1).maybeSingle();
  return data ? { ...demoSeoSettings, ...data } : demoSeoSettings;
}

export async function getAdminPageSeo(): Promise<PageSeo[]> {
  const db = adminDb();
  if (!db) return demoPageSeo;
  const { data } = await db.from("page_seo").select("*").order("page_slug", { ascending: true });
  return (data as PageSeo[] | null) ?? [];
}

/* ─── Analytics / dashboard ───────────────────────────────────────────────── */

function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function dateKey(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toISOString().slice(0, 10);
}

function percentChange(current: number, previous: number) {
  if (previous === 0) return current === 0 ? 0 : 100;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export function buildDashboardStats(orders: Order[], customers: number, products: Product[]): DashboardStats {
  const now = new Date();
  const periodStart = startOfDay(new Date(now.getTime() - 29 * 86_400_000));
  const previousStart = startOfDay(new Date(now.getTime() - 59 * 86_400_000));
  const paidOrders = orders.filter((order) => order.payment_status === "paid");

  const current = paidOrders.filter((order) => new Date(order.created_at) >= periodStart);
  const previous = paidOrders.filter(
    (order) => new Date(order.created_at) >= previousStart && new Date(order.created_at) < periodStart
  );
  const revenue = current.reduce((sum, order) => sum + order.total, 0);
  const previousRevenue = previous.reduce((sum, order) => sum + order.total, 0);
  const avg = current.length ? revenue / current.length : 0;
  const previousAvg = previous.length ? previousRevenue / previous.length : 0;

  const seriesMap = new Map<string, { revenue: number; orders: number }>();
  for (let i = 29; i >= 0; i -= 1) {
    const date = new Date(now.getTime() - i * 86_400_000);
    seriesMap.set(dateKey(date), { revenue: 0, orders: 0 });
  }
  paidOrders.forEach((order) => {
    const key = dateKey(order.created_at);
    const entry = seriesMap.get(key);
    if (entry) {
      entry.revenue += order.total;
      entry.orders += 1;
    }
  });
  const revenueSeries = Array.from(seriesMap.entries()).map(([date, values]) => ({
    date,
    revenue: Math.round(values.revenue * 100) / 100,
    orders: values.orders,
  }));

  const productSales = new Map<string, { name: string; units: number; revenue: number }>();
  paidOrders.forEach((order) => {
    order.items.forEach((item) => {
      const existing = productSales.get(item.product_id ?? item.title) ?? {
        name: item.title,
        units: 0,
        revenue: 0,
      };
      existing.units += item.quantity;
      existing.revenue += item.line_total;
      productSales.set(item.product_id ?? item.title, existing);
    });
  });
  const topProducts = Array.from(productSales.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return {
    revenue,
    orders: current.length,
    customers,
    avgOrderValue: avg,
    revenueChange: percentChange(revenue, previousRevenue),
    ordersChange: percentChange(current.length, previous.length),
    customersChange: 0,
    aovChange: percentChange(avg, previousAvg),
    revenueSeries,
    recentOrders: [...orders]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 10),
    topProducts,
    lowStock: products
      .filter((product) => product.stock_quantity < 10)
      .sort((a, b) => a.stock_quantity - b.stock_quantity)
      .slice(0, 6),
  };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const db = adminDb();
  if (!db) {
    return buildDashboardStats(
      demoOrders,
      demoProfiles.filter((profile) => profile.role === "customer").length,
      demoProducts
    );
  }
  const [orders, customers, products] = await Promise.all([
    getAdminOrders(),
    getAdminCustomers(),
    getAdminProducts(),
  ]);
  return buildDashboardStats(orders, customers.length, products);
}

export interface AnalyticsData {
  revenueSeries: { date: string; revenue: number; orders: number }[];
  topProducts: { name: string; units: number; revenue: number }[];
  topCategories: { name: string; revenue: number; units: number }[];
  customersSeries: { date: string; customers: number }[];
  totals: { revenue: number; orders: number; customers: number; avgOrderValue: number };
}

export async function getAnalyticsData(): Promise<AnalyticsData> {
  const [orders, products, customers] = await Promise.all([
    getAdminOrders(),
    getAdminProducts(),
    getAdminCustomers(),
  ]);
  const paid = orders.filter((order) => order.payment_status === "paid");
  const seriesMap = new Map<string, { revenue: number; orders: number }>();
  for (let i = 89; i >= 0; i -= 1) {
    const date = new Date(Date.now() - i * 86_400_000);
    seriesMap.set(dateKey(date), { revenue: 0, orders: 0 });
  }
  paid.forEach((order) => {
    const entry = seriesMap.get(dateKey(order.created_at));
    if (entry) {
      entry.revenue += order.total;
      entry.orders += 1;
    }
  });
  const revenueSeries = Array.from(seriesMap.entries()).map(([date, values]) => ({
    date,
    revenue: Math.round(values.revenue * 100) / 100,
    orders: values.orders,
  }));

  const productMap = new Map<string, { name: string; units: number; revenue: number }>();
  paid.forEach((order) =>
    order.items.forEach((item) => {
      const entry = productMap.get(item.title) ?? { name: item.title, units: 0, revenue: 0 };
      entry.units += item.quantity;
      entry.revenue += item.line_total;
      productMap.set(item.title, entry);
    })
  );
  const topProducts = Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 8);

  const categoryMap = new Map<string, { name: string; revenue: number; units: number }>();
  paid.forEach((order) =>
    order.items.forEach((item) => {
      const product = products.find((p) => p.id === item.product_id);
      const name = product?.category?.name ?? "Uncategorised";
      const entry = categoryMap.get(name) ?? { name, revenue: 0, units: 0 };
      entry.revenue += item.line_total;
      entry.units += item.quantity;
      categoryMap.set(name, entry);
    })
  );

  const customerSeriesMap = new Map<string, number>();
  for (let i = 89; i >= 0; i -= 1) {
    const date = new Date(Date.now() - i * 86_400_000);
    customerSeriesMap.set(dateKey(date), 0);
  }
  customers.forEach((customer) => {
    const key = dateKey(customer.created_at);
    if (customerSeriesMap.has(key)) {
      customerSeriesMap.set(key, (customerSeriesMap.get(key) ?? 0) + 1);
    }
  });

  const revenue = paid.reduce((sum, order) => sum + order.total, 0);
  return {
    revenueSeries,
    topProducts,
    topCategories: Array.from(categoryMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
    customersSeries: Array.from(customerSeriesMap.entries()).map(([date, count]) => ({ date, customers: count })),
    totals: {
      revenue,
      orders: paid.length,
      customers: customers.length,
      avgOrderValue: paid.length ? revenue / paid.length : 0,
    },
  };
}

export async function getNewsletterCount(): Promise<number> {
  const db = adminDb();
  if (!db) return 2480;
  const { count } = await db.from("subscribers").select("*", { count: "exact", head: true });
  return count ?? 0;
}
