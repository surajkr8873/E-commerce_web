import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const IMAGE_POOLS: Record<string, string[]> = {
  smartphones: ['1592750475338-74b7b21085ab', '1511707171634-5f897ff02aa9', '1610945265064-0e34e5519bbf', '1605231874004-af2aab83fdc9'],
  'laptops-computers': ['1517336714731-489689fd1ca8', '1496181133206-80ce9b88a853', '1525547719571-a2d4ac8945e2', '1593642632823-8f785ba67e45'],
  'headphones-audio': ['1505740420928-5e560c06d30e', '1546435770-a3e426bf472b', '1583394838336-acd977736f90', '1572569511254-d8f925fe2cbb'],
  smartwatches: ['1546868871-7041f2a55e12', '1523275335684-37898b6baf30', '1579582539101-bcc75ae7b28f', '1625842268584-8f3296236761'],
  gaming: ['1606144042614-b2417e99c4e3', '1511512578047-dfb367046420', '1592610319729-bc863eb51747', '1587147144029-4fe8d80d3b46'],
  cameras: ['1516035069371-29a1b244cc32', '1502920917128-1aa500764cbd', '1516981879613-9f5da904015f', '1603481588273-2f908a9a7a1b'],
  accessories: ['1587829741301-dc798b83add3', '1527864550417-7fd91fc51a46', '1616410011236-7a42121dd981', '1624739243024-7bcf031fd38b'],
};

const img = (id: string, i = 0) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=85${i ? `&crop=entropy&fp-x=${0.3 + i * 0.15}` : ''}`;

type SeedProduct = {
  name: string;
  brand: string;
  category: string;
  price: number;
  discountPrice: number;
  stock: number;
  featured?: boolean;
  newArrival?: boolean;
  bestSeller?: boolean;
  rating?: number;
  specs: Record<string, string>;
  variants?: string[];
  keywords?: string[];
  description?: string;
};

const PRODUCTS: SeedProduct[] = [
  { name: 'Apple iPhone 15 Pro 256GB', brand: 'Apple', category: 'smartphones', price: 119900, discountPrice: 109900, stock: 24, featured: true, bestSeller: true, rating: 4.8, specs: { Display: '6.1-inch Super Retina XDR', Chip: 'A17 Pro', Camera: '48MP Main + 12MP Ultra Wide', Storage: '256GB', Battery: 'Up to 23 hours video playback', Connectivity: '5G, Wi-Fi 6E, USB-C' }, variants: ['Natural Titanium', 'Blue Titanium', 'Black Titanium'], keywords: ['iphone', 'apple phone', 'iphone 15'] },
  { name: 'Samsung Galaxy S24 Ultra 512GB', brand: 'Samsung', category: 'smartphones', price: 139999, discountPrice: 124999, stock: 18, featured: true, newArrival: true, rating: 4.7, specs: { Display: '6.8-inch Dynamic AMOLED 2X', Chip: 'Snapdragon 8 Gen 3', Camera: '200MP quad camera', Storage: '512GB', Battery: '5000mAh' }, variants: ['Titanium Gray', 'Titanium Black', 'Titanium Violet'], keywords: ['samsung galaxy', 'galaxy s24', 'android phone'] },
  { name: 'OnePlus 12 5G 256GB', brand: 'OnePlus', category: 'smartphones', price: 69999, discountPrice: 64999, stock: 32, bestSeller: true, rating: 4.6, specs: { Display: '6.82-inch AMOLED 120Hz', Chip: 'Snapdragon 8 Gen 3', Camera: '50MP Hasselblad triple camera', Storage: '256GB', Battery: '5400mAh with 100W charging' }, variants: ['Flowy Emerald', 'Silky Black'], keywords: ['oneplus', 'android phone'] },
  { name: 'Google Pixel 8 Pro 128GB', brand: 'Google', category: 'smartphones', price: 79999, discountPrice: 69999, stock: 14, newArrival: true, rating: 4.5, specs: { Display: '6.7-inch LTPO OLED', Chip: 'Google Tensor G3', Camera: '50MP triple camera', Storage: '128GB', Battery: '5050mAh' }, variants: ['Obsidian', 'Porcelain', 'Bay'], keywords: ['pixel', 'google phone'] },
  { name: 'Apple iPhone 14 128GB', brand: 'Apple', category: 'smartphones', price: 69900, discountPrice: 61900, stock: 40, rating: 4.6, specs: { Display: '6.1-inch Super Retina XDR', Chip: 'A15 Bionic', Camera: '12MP dual camera', Storage: '128GB' }, variants: ['Midnight', 'Starlight', '(PRODUCT)RED'], keywords: ['iphone', 'apple phone'] },
  { name: 'Xiaomi 14 5G 256GB', brand: 'Xiaomi', category: 'smartphones', price: 59999, discountPrice: 54999, stock: 27, newArrival: true, rating: 4.4, specs: { Display: '6.36-inch AMOLED', Chip: 'Snapdragon 8 Gen 3', Camera: '50MP Leica triple camera', Storage: '256GB' }, variants: ['Jade Green', 'White', 'Black'], keywords: ['xiaomi', 'android phone'] },

  { name: 'Apple MacBook Air 13-inch M3', brand: 'Apple', category: 'laptops-computers', price: 99900, discountPrice: 91900, stock: 16, featured: true, bestSeller: true, rating: 4.9, specs: { Display: '13.6-inch Liquid Retina', Chip: 'Apple M3', Memory: '8GB unified memory', Storage: '256GB SSD', Battery: 'Up to 18 hours' }, variants: ['Midnight', 'Starlight', 'Silver'], keywords: ['macbook', 'apple laptop'] },
  { name: 'Apple MacBook Pro 14-inch M3 Pro', brand: 'Apple', category: 'laptops-computers', price: 199900, discountPrice: 184900, stock: 9, featured: true, rating: 4.9, specs: { Display: '14.2-inch Liquid Retina XDR', Chip: 'Apple M3 Pro', Memory: '18GB unified memory', Storage: '512GB SSD' }, variants: ['Space Black', 'Silver'], keywords: ['macbook pro', 'apple laptop'] },
  { name: 'Dell XPS 13 Plus 13th Gen', brand: 'Dell', category: 'laptops-computers', price: 129990, discountPrice: 119990, stock: 12, rating: 4.5, specs: { Display: '13.4-inch OLED 3.5K', Processor: 'Intel Core i7-1360P', Memory: '16GB LPDDR5', Storage: '512GB SSD' }, variants: ['Platinum', 'Graphite'], keywords: ['dell laptop', 'xps'] },
  { name: 'Lenovo ThinkPad X1 Carbon Gen 11', brand: 'Lenovo', category: 'laptops-computers', price: 139990, discountPrice: 129990, stock: 10, rating: 4.6, specs: { Display: '14-inch WUXGA', Processor: 'Intel Core i7-1355U', Memory: '16GB', Storage: '512GB SSD', Weight: '1.12 kg' }, variants: ['Black'], keywords: ['thinkpad', 'lenovo laptop'] },
  { name: 'HP Spectre x360 14', brand: 'HP', category: 'laptops-computers', price: 119990, discountPrice: 109990, stock: 15, newArrival: true, rating: 4.4, specs: { Display: '13.5-inch OLED 2.8K', Processor: 'Intel Core Ultra 7', Memory: '16GB', Storage: '1TB SSD' }, variants: ['Nightfall Black', 'Poseidon Blue'], keywords: ['hp laptop', 'spectre'] },
  { name: 'ASUS ROG Zephyrus G14', brand: 'ASUS', category: 'laptops-computers', price: 149990, discountPrice: 139990, stock: 11, bestSeller: true, rating: 4.7, specs: { Display: '14-inch QHD+ 165Hz', Processor: 'AMD Ryzen 9 7940HS', Graphics: 'NVIDIA RTX 4070', Memory: '16GB' }, variants: ['Eclipse Gray', 'White'], keywords: ['asus laptop', 'rog', 'gaming laptop'] },

  { name: 'Sony WH-1000XM5 Wireless Headphones', brand: 'Sony', category: 'headphones-audio', price: 34990, discountPrice: 29990, stock: 45, featured: true, bestSeller: true, rating: 4.8, specs: { Type: 'Over-ear, closed-back', Driver: '30mm carbon fibre', ANC: 'Industry-leading noise cancelling', Battery: 'Up to 30 hours', Connectivity: 'Bluetooth 5.2, 3.5mm' }, variants: ['Black', 'Silver', 'Midnight Blue'], keywords: ['sony headphones', 'noise cancelling'] },
  { name: 'Apple AirPods Pro 2nd Generation', brand: 'Apple', category: 'headphones-audio', price: 24900, discountPrice: 21900, stock: 60, bestSeller: true, rating: 4.7, specs: { Type: 'In-ear', Chip: 'Apple H2', ANC: 'Active Noise Cancellation', Battery: '6 hours (30 with case)' }, variants: ['White'], keywords: ['airpods', 'apple earbuds'] },
  { name: 'Bose QuietComfort Ultra Headphones', brand: 'Bose', category: 'headphones-audio', price: 32900, discountPrice: 28900, stock: 22, newArrival: true, rating: 4.6, specs: { Type: 'Over-ear', ANC: 'Immersive Audio', Battery: 'Up to 24 hours', Connectivity: 'Bluetooth 5.3' }, variants: ['Black', 'White Smoke'], keywords: ['bose headphones'] },
  { name: 'Sennheiser Momentum 4 Wireless', brand: 'Sennheiser', category: 'headphones-audio', price: 29990, discountPrice: 24990, stock: 18, rating: 4.5, specs: { Type: 'Over-ear', Driver: '42mm', Battery: 'Up to 60 hours', Codec: 'aptX Adaptive' }, variants: ['Black', 'White'], keywords: ['sennheiser headphones'] },
  { name: 'JBL Flip 6 Portable Speaker', brand: 'JBL', category: 'headphones-audio', price: 12999, discountPrice: 9999, stock: 55, rating: 4.4, specs: { Type: 'Portable Bluetooth speaker', Output: '30W RMS', Battery: '12 hours', Rating: 'IP67 waterproof' }, variants: ['Black', 'Blue', 'Red'], keywords: ['jbl speaker', 'bluetooth speaker'] },
  { name: 'Sony WF-1000XM5 Earbuds', brand: 'Sony', category: 'headphones-audio', price: 21990, discountPrice: 18990, stock: 34, newArrival: true, rating: 4.6, specs: { Type: 'In-ear', Driver: '8.4mm', ANC: 'Dual processor', Battery: '8 hours (24 with case)' }, variants: ['Black', 'Silver'], keywords: ['sony earbuds'] },

  { name: 'Apple Watch Series 9 45mm', brand: 'Apple', category: 'smartwatches', price: 45900, discountPrice: 41900, stock: 28, featured: true, bestSeller: true, rating: 4.7, specs: { Display: '45mm Retina LTPO OLED', Chip: 'S9 SiP', Battery: '18 hours', Health: 'ECG, blood oxygen, temperature' }, variants: ['Midnight', 'Starlight', 'Product Red'], keywords: ['smartwatch', 'apple watch'] },
  { name: 'Samsung Galaxy Watch6 Classic', brand: 'Samsung', category: 'smartwatches', price: 32999, discountPrice: 28999, stock: 20, rating: 4.5, specs: { Display: '47mm Super AMOLED', OS: 'Wear OS 4', Battery: '40 hours', Features: 'Rotating bezel, ECG' }, variants: ['Black', 'Silver'], keywords: ['smartwatch', 'galaxy watch'] },
  { name: 'Garmin Forerunner 265', brand: 'Garmin', category: 'smartwatches', price: 49900, discountPrice: 45900, stock: 12, newArrival: true, rating: 4.8, specs: { Display: '1.3-inch AMOLED', Battery: 'Up to 13 days', GPS: 'Multi-band GNSS' }, variants: ['Black', 'White'], keywords: ['garmin watch', 'fitness watch'] },
  { name: 'Noise ColorFit Pro 5', brand: 'Noise', category: 'smartwatches', price: 4999, discountPrice: 3499, stock: 90, rating: 4.2, specs: { Display: '1.85-inch AMOLED', Battery: 'Up to 7 days', Features: 'Bluetooth calling, 100+ sports modes' }, variants: ['Jet Black', 'Rose Pink'], keywords: ['smartwatch', 'budget watch'] },

  { name: 'Sony PlayStation 5 Slim', brand: 'Sony', category: 'gaming', price: 54990, discountPrice: 51990, stock: 14, featured: true, bestSeller: true, rating: 4.9, specs: { Storage: '1TB SSD', Graphics: 'AMD Radeon RDNA 2', Output: '4K 120Hz', Controller: 'DualSense wireless' }, variants: ['Disc Edition', 'Digital Edition'], keywords: ['ps5', 'playstation', 'gaming console'] },
  { name: 'Microsoft Xbox Series X', brand: 'Microsoft', category: 'gaming', price: 49990, discountPrice: 46990, stock: 16, rating: 4.7, specs: { Storage: '1TB NVMe SSD', Graphics: '12 TFLOPS RDNA 2', Output: '4K 120Hz' }, variants: ['Black'], keywords: ['xbox', 'gaming console'] },
  { name: 'Logitech G PRO X SUPERLIGHT Mouse', brand: 'Logitech', category: 'gaming', price: 14990, discountPrice: 11990, stock: 38, bestSeller: true, rating: 4.8, specs: { Sensor: 'HERO 2, 32K DPI', Weight: '63g', Battery: '95 hours' }, variants: ['Black', 'White'], keywords: ['gaming mouse', 'logitech'] },
  { name: 'Razer BlackWidow V4 Pro Keyboard', brand: 'Razer', category: 'gaming', price: 19990, discountPrice: 16990, stock: 21, newArrival: true, rating: 4.6, specs: { Switches: 'Razer Green mechanical', Layout: 'Full-size', Lighting: 'Per-key RGB' }, variants: ['Black'], keywords: ['gaming keyboard', 'razer'] },
  { name: 'Nintendo Switch OLED Model', brand: 'Nintendo', category: 'gaming', price: 33990, discountPrice: 31990, stock: 19, rating: 4.7, specs: { Display: '7-inch OLED', Storage: '64GB', Modes: 'TV, tabletop, handheld' }, variants: ['White', 'Neon Red/Blue'], keywords: ['nintendo switch', 'gaming console'] },

  { name: 'Sony Alpha A7 IV Camera', brand: 'Sony', category: 'cameras', price: 249990, discountPrice: 229990, stock: 7, featured: true, rating: 4.9, specs: { Sensor: '33MP full-frame BSI CMOS', Video: '4K 60p 10-bit', Mount: 'Sony E', ISO: '100-51200' }, variants: ['Body Only', 'with 28-70mm Lens'], keywords: ['sony camera', 'mirrorless camera'] },
  { name: 'Canon EOS R6 Mark II', brand: 'Canon', category: 'cameras', price: 219990, discountPrice: 199990, stock: 8, rating: 4.8, specs: { Sensor: '24.2MP full-frame CMOS', Video: '4K 60p', Mount: 'Canon RF' }, variants: ['Body Only', 'with 24-105mm Lens'], keywords: ['canon camera', 'mirrorless camera'] },
  { name: 'Fujifilm X100V Digital Camera', brand: 'Fujifilm', category: 'cameras', price: 139990, discountPrice: 129990, stock: 6, newArrival: true, rating: 4.8, specs: { Sensor: '26.1MP APS-C X-Trans', Lens: '23mm f/2 fixed', Video: '4K 30p' }, variants: ['Silver', 'Black'], keywords: ['fujifilm camera'] },
  { name: 'GoPro HERO12 Black', brand: 'GoPro', category: 'cameras', price: 42990, discountPrice: 38990, stock: 25, rating: 4.5, specs: { Video: '5.3K 60fps', Sensor: '1/1.9-inch', Waterproof: '10m' }, variants: ['Black'], keywords: ['gopro', 'action camera'] },

  { name: 'Apple MagSafe Charger', brand: 'Apple', category: 'accessories', price: 4900, discountPrice: 3900, stock: 80, bestSeller: true, rating: 4.6, specs: { Power: '15W wireless', Connector: 'USB-C', Compatibility: 'iPhone & AirPods' }, variants: ['White'], keywords: ['magsafe', 'charger'] },
  { name: 'Anker 140W GaN Charger', brand: 'Anker', category: 'accessories', price: 5999, discountPrice: 4499, stock: 65, rating: 4.7, specs: { Output: '140W max', Ports: '3× USB-C', Technology: 'GaN III' }, variants: ['Black'], keywords: ['charger', 'gan charger'] },
  { name: 'Logitech MX Master 3S', brand: 'Logitech', category: 'accessories', price: 9995, discountPrice: 8495, stock: 48, bestSeller: true, rating: 4.8, specs: { Sensor: '8K DPI', Buttons: '7 programmable', Connectivity: 'Bluetooth / USB receiver' }, variants: ['Graphite', 'Pale Grey'], keywords: ['mouse', 'wireless mouse'] },
  { name: 'SanDisk Extreme Pro 1TB SSD', brand: 'SanDisk', category: 'accessories', price: 12990, discountPrice: 9990, stock: 52, rating: 4.7, specs: { Capacity: '1TB', Interface: 'USB 3.2 Gen 2', Speed: 'Up to 1050 MB/s' }, variants: ['Black'], keywords: ['ssd', 'storage'] },
  { name: 'Belkin Thunderbolt 4 Dock', brand: 'Belkin', category: 'accessories', price: 24990, discountPrice: 21990, stock: 17, newArrival: true, rating: 4.4, specs: { Ports: '11-in-1', Power: '100W PD', Display: 'Dual 4K' }, variants: ['Black'], keywords: ['dock', 'thunderbolt'] },
];

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@velmax.local';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'VelmaxAdmin@2026!';
  const adminHash = await bcrypt.hash(adminPassword, 12);
  const customerHash = await bcrypt.hash('Customer@123', 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: 'ADMIN', isActive: true, name: 'Velmax Admin' },
    create: { name: 'Velmax Admin', email: adminEmail, phone: '9999999999', passwordHash: adminHash, role: 'ADMIN', emailVerified: new Date() },
  });
  const customer = await prisma.user.upsert({
    where: { email: 'demo@velmax.local' },
    update: {},
    create: { name: 'Aarav Sharma', email: 'demo@velmax.local', phone: '9876543210', passwordHash: customerHash, role: 'CUSTOMER', emailVerified: new Date() },
  });

  const categoryRecords: Record<string, string> = {};
  for (const [slug, images] of Object.entries(IMAGE_POOLS)) {
    const name = slug === 'laptops-computers' ? 'Laptops & Computers' : slug === 'headphones-audio' ? 'Headphones & Audio' : slug.charAt(0).toUpperCase() + slug.slice(1);
    const category = await prisma.category.upsert({
      where: { slug },
      update: { name, image: img(images[0]), isActive: true },
      create: { name, slug, image: img(images[0]), description: `Explore our ${name.toLowerCase()} collection.` },
    });
    categoryRecords[slug] = category.id;
  }

  const brandNames = Array.from(new Set(PRODUCTS.map((p) => p.brand)));
  for (const name of brandNames) {
    await prisma.brand.upsert({
      where: { slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
      update: { isActive: true },
      create: { name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
    });
  }
  const brands = await prisma.brand.findMany();
  const brandMap = Object.fromEntries(brands.map((b) => [b.name, b.id]));

  let index = 0;
  for (const item of PRODUCTS) {
    index += 1;
    const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const sku = `VM-${String(index).padStart(4, '0')}`;
    const pool = IMAGE_POOLS[item.category];
    const product = await prisma.product.upsert({
      where: { sku },
      update: {
        name: item.name,
        price: item.price,
        discountPrice: item.discountPrice,
        stock: item.stock,
        rating: item.rating ?? 4.5,
        reviewCount: 12 + (index % 20),
        isFeatured: Boolean(item.featured),
        isNewArrival: Boolean(item.newArrival),
        isBestSeller: Boolean(item.bestSeller),
        specs: item.specs,
        keywords: item.keywords ?? [],
        categoryId: categoryRecords[item.category],
        brandId: brandMap[item.brand],
      },
      create: {
        name: item.name,
        slug,
        sku,
        description: item.description ?? `${item.name} delivers ${item.brand}'s signature blend of considered design and precise engineering. Built for people who expect more from their technology, it pairs refined materials with dependable everyday performance. Backed by VELMAX's curated guarantee and concierge support.`,
        shortDesc: `${item.brand} · ${Object.values(item.specs).slice(0, 2).join(' · ')}`,
        price: item.price,
        discountPrice: item.discountPrice,
        stock: item.stock,
        rating: item.rating ?? 4.5,
        reviewCount: 12 + (index % 20),
        isFeatured: Boolean(item.featured),
        isNewArrival: Boolean(item.newArrival),
        isBestSeller: Boolean(item.bestSeller),
        categoryId: categoryRecords[item.category],
        brandId: brandMap[item.brand],
        specs: item.specs,
        keywords: item.keywords ?? [],
        images: {
          create: pool.map((id, i) => ({ url: img(id, i), alt: `${item.name} — view ${i + 1}`, sortOrder: i })),
        },
        variants: {
          create: (item.variants ?? []).map((value, i) => ({ name: value.includes(' ')? 'Configuration' : 'Colour', value, sku: `${sku}-V${i + 1}`, stock: Math.max(1, Math.floor(item.stock / (item.variants?.length ?? 1))), sortOrder: i })),
        },
      },
    });
    await prisma.inventory.upsert({
      where: { productId: product.id },
      update: { quantity: item.stock },
      create: { productId: product.id, quantity: item.stock, lowStockThreshold: 5 },
    });
  }

  const published = await prisma.product.findMany({ take: 12 });
  for (const [i, product] of published.entries()) {
    await prisma.review.upsert({
      where: { productId_userId: { productId: product.id, userId: customer.id } },
      update: { rating: 5, status: 'APPROVED' },
      create: {
        productId: product.id,
        userId: customer.id,
        rating: 5,
        title: i % 2 ? 'Exactly as described' : 'Superb quality',
        body: 'Arrived beautifully packaged and the product is exactly as described. The VELMAX team kept me updated throughout delivery. Highly recommended.',
        status: 'APPROVED',
      },
    });
  }

  const coupons = [
    { code: 'VELMAX10', type: 'PERCENT' as const, value: 10, description: '10% off your order', maxDiscount: 15000, minOrderAmount: 9999 },
    { code: 'WELCOME500', type: 'FIXED' as const, value: 500, description: '₹500 off for new customers', minOrderAmount: 4999 },
    { code: 'AUDIO15', type: 'PERCENT' as const, value: 15, description: '15% off audio (max ₹3000)', maxDiscount: 3000, minOrderAmount: 4999 },
  ];
  for (const coupon of coupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: { ...coupon, isActive: true },
      create: { ...coupon, expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) },
    });
  }

  await prisma.banner.upsert({
    where: { id: 'seed-hero' },
    update: {},
    create: {
      id: 'seed-hero',
      title: 'The new standard in sound',
      subtitle: 'Wireless noise-cancelling headphones, engineered for the quiet moments that matter.',
      image: img(IMAGE_POOLS['headphones-audio'][0]),
      href: '/shop/headphones-audio',
    },
  });

  await prisma.setting.upsert({
    where: { key: 'shipping' },
    update: {},
    create: { key: 'shipping', value: { freeThreshold: 49999, fee: 490, codEnabled: true } },
  });
  await prisma.setting.upsert({
    where: { key: 'tax' },
    update: {},
    create: { key: 'tax', value: { rate: 0.18, enabled: true } },
  });
  await prisma.setting.upsert({
    where: { key: 'store' },
    update: {},
    create: { key: 'store', value: { name: 'VELMAX', tagline: 'Technology. Refined.', currency: 'INR' } },
  });

  console.log(`Seeded ${PRODUCTS.length} products, ${brandNames.length} brands, ${Object.keys(categoryRecords).length} categories.`);
  console.log(`Admin: ${adminEmail} / ${adminPassword}`);
  console.log(`Demo customer: demo@velmax.local / Customer@123`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
