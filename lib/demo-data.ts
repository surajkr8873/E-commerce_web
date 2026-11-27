import type {
  Address, Category, Coupon, CustomerNote, HeroSlide, MediaItem, Order, OrderItem,
  PageSeo, Product, ProductImage, ProductOption, ProductVariant, Profile, Promotion,
  Review, SeoSettings, ShippingMethod, SiteSettings, SocialPost, Testimonial,
} from "./types";

const img = (id: string, w = 1400) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;
const now = Date.now();
const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString();
const daysAhead = (d: number) => new Date(now + d * 86_400_000).toISOString();

export const DEMO_MODE =
  !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const demoCategories: Category[] = [
  { id: "cat-outerwear", name: "Outerwear", slug: "outerwear", description: "Considered layers cut from natural fibres, built to outlast the season.", image_url: img("photo-1539533018447-63fcce2678e3", 900), parent_id: null, sort_order: 1, created_at: daysAgo(180) },
  { id: "cat-knitwear", name: "Knitwear", slug: "knitwear", description: "Featherweight cashmere and merino, knitted in small batches.", image_url: img("photo-1434389677669-e08b4cac3105", 900), parent_id: null, sort_order: 2, created_at: daysAgo(180) },
  { id: "cat-tailoring", name: "Tailoring", slug: "tailoring", description: "Relaxed precision. Softly structured pieces for every day.", image_url: img("photo-1594633312681-425c7b97ccd1", 900), parent_id: null, sort_order: 3, created_at: daysAgo(180) },
  { id: "cat-dresses", name: "Dresses", slug: "dresses", description: "Fluid silhouettes in silk and linen for longer evenings.", image_url: img("photo-1595777457583-95e059d581b8", 900), parent_id: null, sort_order: 4, created_at: daysAgo(180) },
  { id: "cat-accessories", name: "Accessories", slug: "accessories", description: "Quiet finishing touches, made by hand.", image_url: img("photo-1584917865442-de89df76afd3", 900), parent_id: null, sort_order: 5, created_at: daysAgo(180) },
  { id: "cat-footwear", name: "Footwear", slug: "footwear", description: "Everyday shoes with an architectural point of view.", image_url: img("photo-1549298916-b41d501d3772", 900), parent_id: null, sort_order: 6, created_at: daysAgo(180) },
  { id: "cat-shirts", name: "Shirts", slug: "shirts", description: "Impeccably cut poplin and linen essentials.", image_url: img("photo-1602810318383-e386cc2a3ccf", 900), parent_id: null, sort_order: 7, created_at: daysAgo(180) },
];

interface Seed {
  id: string; title: string; slug: string; cat: string; price: number; sale?: number;
  sku: string; stock: number; short: string; tags: string[]; images: string[];
  colors: string[]; sizes: string[]; rating: number; ratingCount: number; sold: number;
  created: number; description: string;
}

const seeds: Seed[] = [
  { id: "prod-wool-coat", title: "The Sculpted Wool Coat", slug: "the-sculpted-wool-coat", cat: "cat-outerwear", price: 489, sale: 389, sku: "MSN-COA-001", stock: 26, short: "A softly structured wool-cashmere coat with a clean, elongated line.", tags: ["outerwear", "wool", "new", "featured"], images: ["photo-1539533018447-63fcce2678e3", "photo-1591047139829-d91aecb6caea", "photo-1544022613-e87ca75a784a", "photo-1485462537746-965f33f7f6a7"], colors: ["Camel", "Charcoal", "Ivory"], sizes: ["XS", "S", "M", "L", "XL"], rating: 4.8, ratingCount: 34, sold: 148, created: 6, description: "<p>Cut from a heavyweight Italian wool-cashmere blend, the Sculpted Coat is our study in quiet structure. A relaxed shoulder and gently tapered waist create a silhouette that feels both generous and precise.</p><p>Fully lined in cupro, with hidden horn buttons, deep welt pockets, and a centre-back vent for movement. Designed to layer over tailoring or knitwear without bulk.</p>" },
  { id: "prod-cashmere-crew", title: "Ribbed Cashmere Crewneck", slug: "ribbed-cashmere-crewneck", cat: "cat-knitwear", price: 185, sku: "MSN-KNT-002", stock: 42, short: "A featherweight everyday crewneck in two-ply Mongolian cashmere.", tags: ["knitwear", "cashmere", "bestseller", "featured"], images: ["photo-1576566588028-4147f3842f27", "photo-1434389677669-e08b4cac3105", "photo-1523381210434-271e8be1f52b"], colors: ["Oat", "Charcoal", "Forest"], sizes: ["XS", "S", "M", "L", "XL"], rating: 4.9, ratingCount: 58, sold: 312, created: 20, description: "<p>Knitted from grade-A Mongolian cashmere in a fine two-ply gauge, this crewneck is light enough to layer yet warm enough to stand alone. The ribbed neckline, cuffs, and hem hold their shape season after season.</p><p>Finished by hand and washed in soft water for an exceptionally smooth hand feel.</p>" },
  { id: "prod-wide-leg-trouser", title: "Tailored Wide-Leg Trouser", slug: "tailored-wide-leg-trouser", cat: "cat-tailoring", price: 165, sku: "MSN-TRL-003", stock: 38, short: "High-rise tailoring with a fluid wide leg and pressed crease.", tags: ["tailoring", "trousers", "bestseller"], images: ["photo-1594633312681-425c7b97ccd1", "photo-1594633313593-bab3825d0caf", "photo-1506629082955-511b1aa562c8"], colors: ["Black", "Sand", "Navy"], sizes: ["XS", "S", "M", "L", "XL"], rating: 4.7, ratingCount: 26, sold: 204, created: 34, description: "<p>Our signature trouser is cut from a breathable wool-linen suiting that moves with the body. A high rise, extended waistband, and single forward pleat create an elegant, lengthening line.</p><p>Unfinished hems allow for personalised tailoring. Side pockets and a clean back welt pocket.</p>" },
  { id: "prod-silk-slip-dress", title: "Bias-Cut Silk Slip Dress", slug: "bias-cut-silk-slip-dress", cat: "cat-dresses", price: 245, sale: 196, sku: "MSN-DRS-004", stock: 18, short: "A bias-cut slip in sandwashed silk with adjustable straps.", tags: ["dresses", "silk", "new"], images: ["photo-1595777457583-95e059d581b8", "photo-1496747611176-843222e1e57c", "photo-1539109136881-3be0616acf4b"], colors: ["Ivory", "Burgundy", "Black"], sizes: ["XS", "S", "M", "L"], rating: 4.6, ratingCount: 19, sold: 96, created: 12, description: "<p>Cut on the bias from 22-momme sandwashed silk, this dress skims the body with a fluid, forgiving drape. Delicate adjustable straps and a cowl back add a quiet sensuality.</p><p>Wear alone or layered under a knit and tailoring. French seams throughout.</p>" },
  { id: "prod-leather-tote", title: "The Essential Leather Tote", slug: "the-essential-leather-tote", cat: "cat-accessories", price: 320, sku: "MSN-ACC-005", stock: 14, short: "An unlined, vegetable-tanned leather tote that softens with wear.", tags: ["accessories", "leather", "bestseller", "featured"], images: ["photo-1584917865442-de89df76afd3", "photo-1548036328-c9fa89d128fa", "photo-1590874103328-eac38a683ce7"], colors: ["Tan", "Black", "Chocolate"], sizes: ["One Size"], rating: 4.9, ratingCount: 41, sold: 267, created: 48, description: "<p>Made in a family-run atelier outside Florence, the Essential Tote is cut from a single hide of vegetable-tanned leather. Unlined and beautifully unfinished, it develops a rich patina over years of use.</p><p>Fits a 13-inch laptop, with an internal slip pocket and magnetic closure.</p>" },
  { id: "prod-leather-sneaker", title: "Minimalist Leather Sneaker", slug: "minimalist-leather-sneaker", cat: "cat-footwear", price: 210, sku: "MSN-FTW-006", stock: 31, short: "A pared-back court sneaker in soft Italian nappa leather.", tags: ["footwear", "sneakers", "bestseller"], images: ["photo-1549298916-b41d501d3772", "photo-1542291026-7eec264c27ff", "photo-1560343090-f0409e92791a"], colors: ["White", "Stone"], sizes: ["36", "37", "38", "39", "40", "41", "42"], rating: 4.8, ratingCount: 63, sold: 389, created: 70, description: "<p>Our take on the everyday sneaker: a clean court silhouette, hand-finished in Italy from supple nappa leather. A lightly cushioned insole and natural rubber sole keep it comfortable from first wear.</p><p>Unbranded and uncomplicated, designed to go with everything.</p>" },
  { id: "prod-merino-cardigan", title: "Merino Travel Cardigan", slug: "merino-travel-cardigan", cat: "cat-knitwear", price: 195, sku: "MSN-KNT-007", stock: 22, short: "A lightweight merino cardigan that packs flat and travels well.", tags: ["knitwear", "merino", "new"], images: ["photo-1434389677669-e08b4cac3105", "photo-1516762689617-e1cffcef479d", "photo-1445205170230-053b83016050"], colors: ["Oat", "Olive", "Navy"], sizes: ["XS", "S", "M", "L", "XL"], rating: 4.5, ratingCount: 17, sold: 74, created: 3, description: "<p>Knitted from extra-fine merino in a compact jersey stitch, this cardigan is naturally temperature-regulating and resistant to creasing. Corozo buttons and ribbed trim give it a refined finish.</p><p>An easy layer for long journeys and cool evenings.</p>" },
  { id: "prod-linen-blazer", title: "Structured Linen Blazer", slug: "structured-linen-blazer", cat: "cat-tailoring", price: 275, sku: "MSN-TRL-008", stock: 16, short: "A single-breasted blazer in a crisp linen-wool weave.", tags: ["tailoring", "linen", "new"], images: ["photo-1591047139829-d91aecb6caea", "photo-1551028719-00167b16eac5", "photo-1617137968427-85924c800a22"], colors: ["Sand", "Charcoal"], sizes: ["XS", "S", "M", "L", "XL"], rating: 4.7, ratingCount: 21, sold: 88, created: 9, description: "<p>Cut with a soft shoulder and a clean single-breasted front, this blazer brings ease to tailoring. The linen-wool cloth is woven in Portugal with a subtle slub that catches the light.</p><p>Half-lined for lightness, with patch pockets and a two-button closure.</p>" },
  { id: "prod-pleated-skirt", title: "Pleated Satin Midi Skirt", slug: "pleated-satin-midi-skirt", cat: "cat-dresses", price: 145, sku: "MSN-DRS-009", stock: 27, short: "Knife-pleated satin with a fluid, light-catching movement.", tags: ["dresses", "skirts", "bestseller"], images: ["photo-1490481651871-ab68de25d43d", "photo-1485968579580-b6d095142e6e", "photo-1529139574466-a303027c1d8b"], colors: ["Champagne", "Black", "Olive"], sizes: ["XS", "S", "M", "L"], rating: 4.4, ratingCount: 14, sold: 121, created: 40, description: "<p>Fine knife pleats give this midi skirt a liquid movement. Cut from a matte satin with a soft sheen, it sits at the natural waist with an elasticated back for comfort.</p><p>Pairs equally well with a fine knit or a tailored blazer.</p>" },
  { id: "prod-poplin-shirt", title: "Classic Poplin Shirt", slug: "classic-poplin-shirt", cat: "cat-shirts", price: 120, sku: "MSN-SHT-010", stock: 54, short: "An impeccably cut shirt in crisp organic cotton poplin.", tags: ["shirts", "cotton", "bestseller"], images: ["photo-1596755094514-f87e34085b2c", "photo-1602810318383-e386cc2a3ccf", "photo-1603252109303-2751441dd157"], colors: ["White", "Blue", "Sand"], sizes: ["XS", "S", "M", "L", "XL"], rating: 4.8, ratingCount: 72, sold: 431, created: 55, description: "<p>The foundation of a considered wardrobe. Cut from long-staple organic cotton poplin with a subtle lustre, this shirt has a relaxed but precise fit, a clean collar, and mother-of-pearl buttons.</p><p>Wear it tucked, untucked, alone, or layered.</p>" },
  { id: "prod-chelsea-boot", title: "Suede Chelsea Boot", slug: "suede-chelsea-boot", cat: "cat-footwear", price: 265, sku: "MSN-FTW-011", stock: 12, short: "A refined Chelsea boot in soft Italian suede with a stacked heel.", tags: ["footwear", "boots", "new"], images: ["photo-1523779917675-b6ed3a42a561", "photo-1543163521-1bf539c55dd2", "photo-1533867617858-e7b97e060509"], colors: ["Chocolate", "Black"], sizes: ["36", "37", "38", "39", "40", "41", "42"], rating: 4.6, ratingCount: 23, sold: 67, created: 15, description: "<p>Handmade in Italy, the Chelsea Boot is cut from velvety suede with elasticated side panels and a pull tab. A 40mm stacked leather heel and leather sole give it a quietly elevated profile.</p><p>Blake-stitched for flexibility and longevity.</p>" },
  { id: "prod-meridian-watch", title: "Meridian Leather Watch", slug: "meridian-leather-watch", cat: "cat-accessories", price: 295, sku: "MSN-ACC-012", stock: 9, short: "A quietly precise timepiece with a hand-stitched leather strap.", tags: ["accessories", "watches", "new"], images: ["photo-1523170335258-f5ed11844a49", "photo-1611085583191-a3b181a88401", "photo-1509941943102-10c232535736"], colors: ["Tan", "Black"], sizes: ["One Size"], rating: 4.7, ratingCount: 11, sold: 39, created: 2, description: "<p>A 36mm brushed steel case, sapphire crystal, and Japanese quartz movement, finished with a hand-stitched Italian leather strap. Understated enough for every day, refined enough for evening.</p><p>Water resistant to 5 ATM. Two-year warranty.</p>" },
];

function buildOptionsAndVariants(seed: Seed) {
  const options: ProductOption[] = [];
  const variants: ProductVariant[] = [];
  const colorId = `opt-color-${seed.id}`;
  options.push({
    id: colorId, product_id: seed.id, name: "Color", sort_order: 1,
    values: seed.colors.map((value, i) => ({ id: `optv-color-${seed.id}-${i}`, option_id: colorId, value, sort_order: i + 1 })),
  });
  if (seed.sizes[0] !== "One Size") {
    const sizeId = `opt-size-${seed.id}`;
    options.push({
      id: sizeId, product_id: seed.id, name: "Size", sort_order: 2,
      values: seed.sizes.map((value, i) => ({ id: `optv-size-${seed.id}-${i}`, option_id: sizeId, value, sort_order: i + 1 })),
    });
  }
  let n = 0;
  seed.colors.forEach((color) => {
    seed.sizes.forEach((size, si) => {
      n += 1;
      variants.push({
        id: `var-${seed.id}-${n}`, product_id: seed.id,
        sku: `${seed.sku}-${color.slice(0, 2).toUpperCase()}-${size}`,
        price: null,
        stock_quantity: Math.max(0, Math.round(seed.stock / (seed.colors.length * seed.sizes.length)) + (si === 0 ? 2 : 0) - (si === 2 ? 1 : 0)),
        option_values: [
          { option_name: "Color", value: color },
          ...(seed.sizes[0] === "One Size" ? [] : [{ option_name: "Size", value: size }]),
        ],
        created_at: daysAgo(seed.created),
      });
    });
  });
  return { options, variants };
}

export const demoProducts: Product[] = seeds.map((seed) => {
  const { options, variants } = buildOptionsAndVariants(seed);
  const images: ProductImage[] = seed.images.map((id, i) => ({
    id: `img-${seed.id}-${i}`, product_id: seed.id, image_url: img(id, i === 0 ? 1400 : 1200),
    sort_order: i, alt_text: `${seed.title} — view ${i + 1}`,
  }));
  return {
    id: seed.id, title: seed.title, slug: seed.slug, description: seed.description,
    short_description: seed.short, category_id: seed.cat, price: seed.price,
    sale_price: seed.sale ?? null, sale_start: seed.sale ? daysAgo(2) : null,
    sale_end: seed.sale ? daysAhead(10) : null, sku: seed.sku, stock_quantity: seed.stock,
    track_inventory: true, allow_backorders: false, status: "active",
    meta_title: `${seed.title} | Maison`, meta_description: seed.short,
    og_image_url: images[0].image_url, tags: seed.tags, rating_average: seed.rating,
    rating_count: seed.ratingCount, sold_count: seed.sold, created_at: daysAgo(seed.created),
    updated_at: daysAgo(seed.created), category: demoCategories.find((c) => c.id === seed.cat) ?? null,
    images, options, variants,
  };
});

export const demoReviews: Review[] = [
  { id: "rev-1", product_id: "prod-wool-coat", user_id: "cust-1", rating: 5, title: "The coat I will keep forever", body: "The weight and drape are extraordinary. I sized up for a slightly oversized fit and it layers beautifully over a blazer. The camel is a perfect warm neutral.", is_verified: true, created_at: daysAgo(8), author_name: "Eleanor W." },
  { id: "rev-2", product_id: "prod-wool-coat", user_id: "cust-2", rating: 4, title: "Beautiful, runs slightly large", body: "Exceptional quality and finishing. I am between sizes and took the smaller one, which was right. Sleeves are a touch long but easily tailored.", is_verified: true, created_at: daysAgo(19), author_name: "Sofia M." },
  { id: "rev-3", product_id: "prod-cashmere-crew", user_id: "cust-3", rating: 5, title: "Impossibly soft", body: "I have worn this at least twice a week since it arrived and it still looks new. No pilling, no stretching. Worth every penny.", is_verified: true, created_at: daysAgo(4), author_name: "Amelia R." },
  { id: "rev-4", product_id: "prod-cashmere-crew", user_id: "cust-4", rating: 5, title: "The perfect weight", body: "Light enough to wear under a coat but warm enough on its own. The forest colour is even better in person.", is_verified: true, created_at: daysAgo(16), author_name: "James L." },
  { id: "rev-5", product_id: "prod-leather-tote", user_id: "cust-5", rating: 5, title: "Already developing a beautiful patina", body: "Structured but not stiff, and the leather smells incredible. It holds my laptop, notebook, and water bottle with room to spare.", is_verified: true, created_at: daysAgo(11), author_name: "Clara B." },
  { id: "rev-6", product_id: "prod-leather-sneaker", user_id: "cust-1", rating: 5, title: "Immediately comfortable", body: "No break-in period at all. They look refined enough to wear with tailoring and are my default weekend shoe.", is_verified: true, created_at: daysAgo(23), author_name: "Eleanor W." },
  { id: "rev-7", product_id: "prod-silk-slip-dress", user_id: "cust-2", rating: 4, title: "Lovely silk, delicate straps", body: "The sandwashed silk is gorgeous and the fit is true to size. The straps are quite fine, so handle with care.", is_verified: true, created_at: daysAgo(6), author_name: "Sofia M." },
  { id: "rev-8", product_id: "prod-poplin-shirt", user_id: "cust-3", rating: 5, title: "My most-worn shirt", body: "The cut is relaxed without being sloppy, and the cotton is substantial. I bought it in white and came back for blue.", is_verified: true, created_at: daysAgo(14), author_name: "Amelia R." },
];

export const demoProfiles: Profile[] = [
  { id: "admin-1", email: "admin@maison.example", full_name: "Margot Laurent", phone: "+1 212 555 0142", avatar_url: img("photo-1494790108377-be9c29b29330", 200), role: "admin", created_at: daysAgo(365), updated_at: daysAgo(10) },
  { id: "cust-1", email: "eleanor@example.com", full_name: "Eleanor Whitmore", phone: "+1 415 555 0128", avatar_url: img("photo-1534528741775-53994a69daeb", 200), role: "customer", created_at: daysAgo(160), updated_at: daysAgo(12) },
  { id: "cust-2", email: "sofia@example.com", full_name: "Sofia Marchetti", phone: "+39 02 555 0193", avatar_url: img("photo-1524504388940-b1c1722653e1", 200), role: "customer", created_at: daysAgo(122), updated_at: daysAgo(20) },
  { id: "cust-3", email: "amelia@example.com", full_name: "Amelia Rousseau", phone: "+33 1 55 55 01 77", avatar_url: img("photo-1531123897727-8f129e1688ce", 200), role: "customer", created_at: daysAgo(88), updated_at: daysAgo(5) },
  { id: "cust-4", email: "james@example.com", full_name: "James Liu", phone: "+44 20 7946 0158", avatar_url: img("photo-1507003211169-0a1dd7228f2d", 200), role: "customer", created_at: daysAgo(64), updated_at: daysAgo(8) },
  { id: "cust-5", email: "clara@example.com", full_name: "Clara Bennett", phone: "+1 646 555 0174", avatar_url: img("photo-1544005313-94ddf0286df2", 200), role: "customer", created_at: daysAgo(31), updated_at: daysAgo(3) },
];

const cIds = ["cust-1", "cust-2", "cust-3", "cust-4", "cust-5"];
const cNames = ["Eleanor Whitmore", "Sofia Marchetti", "Amelia Rousseau", "James Liu", "Clara Bennett"];
const cEmails = ["eleanor@example.com", "sofia@example.com", "amelia@example.com", "james@example.com", "clara@example.com"];

function makeOrder(i: number, ci: number, days: number, status: Order["fulfillment_status"], payment: Order["payment_status"], productIds: string[]): Order {
  const items: OrderItem[] = productIds.map((pid, ii) => {
    const p = demoProducts.find((x) => x.id === pid)!;
    const price = p.sale_price ?? p.price;
    return {
      id: `oi-${i}-${ii}`, order_id: `order-${i}`, product_id: p.id,
      variant_id: p.variants[0]?.id ?? null, title: p.title,
      variant_info: p.variants[0]?.option_values.reduce((acc, cur) => ({ ...acc, [cur.option_name]: cur.value }), {}) ?? null,
      quantity: 1, unit_price: price, line_total: price,
      product_image: p.images[0]?.image_url ?? null, product_slug: p.slug,
    };
  });
  const subtotal = items.reduce((s, it) => s + it.line_total, 0);
  const shipping = subtotal > 200 ? 0 : 12;
  const tax = Math.round(subtotal * 0.0825 * 100) / 100;
  const created = daysAgo(days);
  const timeline: Order["timeline"] = [
    { id: `tl-${i}-1`, order_id: `order-${i}`, status: "pending", note: "Order placed", created_by: null, created_at: created },
    ...(status !== "pending" ? [{ id: `tl-${i}-2`, order_id: `order-${i}`, status: "processing", note: "Payment confirmed, preparing your order", created_by: "admin-1", created_at: new Date(new Date(created).getTime() + 3_600_000).toISOString() }] : []),
    ...(status === "shipped" || status === "delivered" ? [{ id: `tl-${i}-3`, order_id: `order-${i}`, status: "shipped", note: "Handed to carrier", created_by: "admin-1", created_at: new Date(new Date(created).getTime() + 86_400_000).toISOString() }] : []),
    ...(status === "delivered" ? [{ id: `tl-${i}-4`, order_id: `order-${i}`, status: "delivered", note: "Delivered to recipient", created_by: "admin-1", created_at: new Date(new Date(created).getTime() + 3 * 86_400_000).toISOString() }] : []),
  ];
  return {
    id: `order-${i}`, order_number: `ORD-${10000 + i}`, user_id: cIds[ci], email: cEmails[ci],
    shipping_address: { full_name: cNames[ci], phone: "+1 212 555 0100", address_line1: `${100 + i} Madison Avenue`, address_line2: i % 2 === 0 ? "Apt 4B" : undefined, city: "New York", state: "NY", zip: "10016", country: "United States" },
    billing_address: null, shipping_method: i % 3 === 0 ? "Express Delivery" : "Standard Delivery",
    shipping_cost: shipping, subtotal, discount_amount: 0, tax_amount: tax, total: subtotal + shipping + tax,
    coupon_code: null, payment_status: payment, fulfillment_status: status,
    razorpay_payment_id: payment === "paid" ? `pay_demo_${i}abc123` : null,
    tracking_number: status === "shipped" || status === "delivered" ? `MSN${900000 + i}` : null,
    tracking_carrier: status === "shipped" || status === "delivered" ? "DHL Express" : null,
    notes: null, created_at: created, updated_at: created, items, timeline,
    customer_name: cNames[ci], customer_email: cEmails[ci],
  };
}

export const demoOrders: Order[] = [
  makeOrder(1, 0, 1, "processing", "paid", ["prod-wool-coat", "prod-poplin-shirt"]),
  makeOrder(2, 1, 2, "pending", "pending", ["prod-silk-slip-dress"]),
  makeOrder(3, 2, 4, "shipped", "paid", ["prod-cashmere-crew", "prod-meridian-watch"]),
  makeOrder(4, 3, 6, "delivered", "paid", ["prod-leather-sneaker"]),
  makeOrder(5, 4, 8, "delivered", "paid", ["prod-leather-tote", "prod-pleated-skirt"]),
  makeOrder(6, 0, 11, "delivered", "paid", ["prod-linen-blazer"]),
  makeOrder(7, 1, 14, "cancelled", "refunded", ["prod-chelsea-boot"]),
  makeOrder(8, 2, 17, "delivered", "paid", ["prod-poplin-shirt", "prod-cashmere-crew"]),
  makeOrder(9, 3, 20, "delivered", "paid", ["prod-wide-leg-trouser"]),
  makeOrder(10, 4, 24, "delivered", "paid", ["prod-meridian-watch"]),
  makeOrder(11, 0, 27, "delivered", "paid", ["prod-cashmere-crew"]),
  makeOrder(12, 2, 29, "delivered", "paid", ["prod-leather-sneaker", "prod-poplin-shirt"]),
];

export const demoAddresses: Address[] = [
  { id: "addr-1", user_id: "cust-1", full_name: "Eleanor Whitmore", phone: "+1 415 555 0128", address_line1: "1420 Pacific Avenue", address_line2: "Apt 6", city: "San Francisco", state: "CA", zip: "94109", country: "United States", is_default: true, created_at: daysAgo(150) },
  { id: "addr-2", user_id: "cust-1", full_name: "Eleanor Whitmore", phone: "+1 415 555 0128", address_line1: "88 Crosby Street", address_line2: null, city: "New York", state: "NY", zip: "10012", country: "United States", is_default: false, created_at: daysAgo(70) },
];

export const demoCoupons: Coupon[] = [
  { id: "coupon-welcome", code: "WELCOME10", type: "percentage", value: 10, min_order_amount: 100, usage_limit: 1000, per_customer_limit: 1, times_used: 284, valid_from: daysAgo(60), valid_to: daysAhead(60), applicable_products: null, applicable_categories: null, is_active: true, created_at: daysAgo(60) },
  { id: "coupon-maison25", code: "MAISON25", type: "fixed", value: 25, min_order_amount: 200, usage_limit: 500, per_customer_limit: 2, times_used: 97, valid_from: daysAgo(20), valid_to: daysAhead(20), applicable_products: null, applicable_categories: null, is_active: true, created_at: daysAgo(20) },
  { id: "coupon-archived", code: "SPRING15", type: "percentage", value: 15, min_order_amount: 150, usage_limit: 200, per_customer_limit: 1, times_used: 200, valid_from: daysAgo(120), valid_to: daysAgo(30), applicable_products: null, applicable_categories: null, is_active: false, created_at: daysAgo(120) },
];

export const demoSiteSettings: SiteSettings = {
  id: "settings-1", site_name: "MAISON", tagline: "Considered essentials, made to last.",
  logo_url: null, logo_inverted_url: null, favicon_url: null,
  contact_email: "care@maison.example", contact_phone: "+1 (212) 555-0142",
  business_address: "18 Crosby Street, New York, NY 10013", currency_code: "USD", currency_symbol: "$",
  tax_rate: 8.25, tax_inclusive: false, announcement_bar_active: true,
  announcement_bar_text: "Complimentary shipping on orders over $200 — and 30-day returns.",
  announcement_bar_link: "/products", announcement_bar_color: "#1A1A1A",
  social_instagram: "https://instagram.com", social_facebook: "https://facebook.com",
  social_twitter: "https://x.com", social_tiktok: "https://tiktok.com", social_youtube: "https://youtube.com",
  free_shipping_threshold: 200, updated_at: daysAgo(1),
};

export const demoSeoSettings: SeoSettings = {
  id: "seo-1", meta_title_template: "{Page Title} | Maison",
  default_meta_description: "Maison creates considered essentials in natural fibres — quietly luxurious pieces designed to be worn for years, not seasons.",
  og_default_image_url: img("photo-1441986300917-64674bd600d8", 1200),
  ga_tracking_id: "", fb_pixel_id: "", search_console_meta: "",
  robots_txt: "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /account\n\nSitemap: https://maison.example/sitemap.xml",
  updated_at: daysAgo(5),
};

export const demoPageSeo: PageSeo[] = [
  { id: "ps-1", page_slug: "home", meta_title: "Maison — Considered Essentials", meta_description: "Quietly luxurious essentials, made to last.", og_image_url: null },
  { id: "ps-2", page_slug: "about", meta_title: "Our Story | Maison", meta_description: "The story behind Maison.", og_image_url: null },
  { id: "ps-3", page_slug: "contact", meta_title: "Contact | Maison", meta_description: "Get in touch with our client care team.", og_image_url: null },
  { id: "ps-4", page_slug: "policies", meta_title: "Policies | Maison", meta_description: "Shipping, returns, privacy and terms.", og_image_url: null },
];

export const demoHeroSlides: HeroSlide[] = [
  { id: "hero-1", image_url: img("photo-1490481651871-ab68de25d43d", 2000), heading: "Quiet luxury, considered.", subheading: "The Autumn Collection — natural fibres, precise tailoring, and pieces designed to live in.", cta_text: "Explore the collection", cta_link: "/products?sort=newest", sort_order: 1, is_active: true },
  { id: "hero-2", image_url: img("photo-1539109136881-3be0616acf4b", 2000), heading: "The art of fewer, better.", subheading: "Cashmere, silk, and Italian leather. Made in small quantities, meant for a lifetime.", cta_text: "Discover knitwear", cta_link: "/products?category=knitwear", sort_order: 2, is_active: true },
  { id: "hero-3", image_url: img("photo-1483985988355-763728e1935b", 2000), heading: "An edit for every day.", subheading: "Softly structured tailoring and accessories that finish the thought.", cta_text: "Shop best sellers", cta_link: "/products?sort=best-selling", sort_order: 3, is_active: true },
];

export const demoTestimonials: Testimonial[] = [
  { id: "test-1", author_name: "Isabella Chen", author_title: "Architect, New York", avatar_url: img("photo-1529626455594-4ff0802cfb7e", 200), quote: "The tailoring is extraordinary. I have worn my blazer three times a week for a year and it still looks impeccable. This is the kind of quality you feel immediately.", rating: 5, is_active: true, sort_order: 1 },
  { id: "test-2", author_name: "Marcus Reid", author_title: "Creative Director, London", avatar_url: img("photo-1506794778202-cad84cf45f1d", 200), quote: "Maison understands restraint. Every piece is considered, nothing is loud, and everything works together. My wardrobe has never felt so complete.", rating: 5, is_active: true, sort_order: 2 },
  { id: "test-3", author_name: "Camille Dubois", author_title: "Editor, Paris", avatar_url: img("photo-1524504388940-b1c1722653e1", 200), quote: "The cashmere is the softest I own, and the silk dress has become my evening uniform. Beautifully packaged, beautifully made.", rating: 5, is_active: true, sort_order: 3 },
  { id: "test-4", author_name: "Daniel Okafor", author_title: "Photographer, Lagos", avatar_url: img("photo-1500648767791-00dcc994a43e", 200), quote: "From the first order to a seamless exchange, the client care has been exceptional. The clothes are even better in person.", rating: 5, is_active: true, sort_order: 4 },
];

export const demoSocialPosts: SocialPost[] = [
  { id: "soc-1", image_url: img("photo-1483985988355-763728e1935b", 800), caption: "The Autumn Edit", link_url: "https://instagram.com", sort_order: 1, is_active: true },
  { id: "soc-2", image_url: img("photo-1515886657613-9f3515b0c78f", 800), caption: "Atelier notes", link_url: "https://instagram.com", sort_order: 2, is_active: true },
  { id: "soc-3", image_url: img("photo-1469334031218-e382a71b716b", 800), caption: "Worn in the city", link_url: "https://instagram.com", sort_order: 3, is_active: true },
  { id: "soc-4", image_url: img("photo-1487222477894-8943e31ef7b2", 800), caption: "Cashmere season", link_url: "https://instagram.com", sort_order: 4, is_active: true },
  { id: "soc-5", image_url: img("photo-1529139574466-a303027c1d8b", 800), caption: "The daily uniform", link_url: "https://instagram.com", sort_order: 5, is_active: true },
  { id: "soc-6", image_url: img("photo-1524504388940-b1c1722653e1", 800), caption: "Considered details", link_url: "https://instagram.com", sort_order: 6, is_active: true },
];

export const demoShippingMethods: ShippingMethod[] = [
  { id: "ship-standard", name: "Standard Delivery", description: "Carbon-neutral delivery, tracked end to end.", price: 12, estimated_delivery: "3–5 business days", free_threshold: 200, is_active: true, sort_order: 1 },
  { id: "ship-express", name: "Express Delivery", description: "Priority handling, delivered in a signature box.", price: 28, estimated_delivery: "1–2 business days", free_threshold: null, is_active: true, sort_order: 2 },
  { id: "ship-next", name: "Next-Day Delivery", description: "Order before 12pm ET for delivery tomorrow.", price: 48, estimated_delivery: "Next business day", free_threshold: null, is_active: true, sort_order: 3 },
];

export const demoPromotion: Promotion = {
  id: "promo-autumn", title: "The Autumn Edit",
  subtitle: "Up to 20% off selected coats, knitwear, and dresses. Quiet luxury, briefly considered.",
  cta_text: "Shop the edit", cta_link: "/products?sale=true", image_url: null,
  background_color: "#1A1A1A", starts_at: daysAgo(3), ends_at: daysAhead(6), is_active: true,
};

export const demoMedia: MediaItem[] = [
  "photo-1490481651871-ab68de25d43d", "photo-1539533018447-63fcce2678e3",
  "photo-1434389677669-e08b4cac3105", "photo-1584917865442-de89df76afd3",
  "photo-1549298916-b41d501d3772", "photo-1595777457583-95e059d581b8",
  "photo-1591047139829-d91aecb6caea", "photo-1441986300917-64674bd600d8",
  "photo-1483985988355-763728e1935b", "photo-1469334031218-e382a71b716b",
  "photo-1487222477894-8943e31ef7b2", "photo-1529139574466-a303027c1d8b",
].map((id, i) => ({
  id: `media-${i + 1}`, url: img(id, 1200), filename: `maison-editorial-${i + 1}.jpg`,
  size: 1_200_000 + i * 84_000, mime_type: "image/jpeg", uploaded_by: "admin-1", created_at: daysAgo(i * 3 + 1),
}));

export const demoCustomerNotes: CustomerNote[] = [
  { id: "note-1", user_id: "cust-1", note: "VIP client. Prefers camel and ivory tones, size S. Always chooses express shipping.", created_by: "admin-1", created_at: daysAgo(20) },
  { id: "note-2", user_id: "cust-3", note: "Asked to be notified when the Meridian Watch is restocked.", created_by: "admin-1", created_at: daysAgo(4) },
];

export function getDemoCustomerStats() {
  return demoProfiles.filter((p) => p.role === "customer").map((profile) => {
    const orders = demoOrders.filter((o) => o.user_id === profile.id);
    return {
      ...profile,
      order_count: orders.length,
      total_spent: orders.filter((o) => o.payment_status === "paid").reduce((s, o) => s + o.total, 0),
      last_order_at: orders[0]?.created_at ?? null,
    };
  }).sort((a, b) => b.total_spent - a.total_spent);
}

export function getDemoProductBySlug(slug: string) {
  return demoProducts.find((p) => p.slug === slug) ?? null;
}
