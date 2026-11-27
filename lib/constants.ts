export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export const BLUR_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

export const STOREFRONT_NAV = [
  { label: "New Arrivals", href: "/products?sort=newest" },
  { label: "Outerwear", href: "/products?category=outerwear" },
  { label: "Knitwear", href: "/products?category=knitwear" },
  { label: "Tailoring", href: "/products?category=tailoring" },
  { label: "Accessories", href: "/products?category=accessories" },
];

export const FOOTER_LINKS = {
  shop: [
    { label: "New Arrivals", href: "/products?sort=newest" },
    { label: "Best Sellers", href: "/products?sort=best-selling" },
    { label: "Outerwear", href: "/products?category=outerwear" },
    { label: "Knitwear", href: "/products?category=knitwear" },
    { label: "Accessories", href: "/products?category=accessories" },
  ],
  help: [
    { label: "Contact Us", href: "/contact" },
    { label: "FAQ", href: "/faq" },
    { label: "Shipping Policy", href: "/policies/shipping" },
    { label: "Returns & Exchanges", href: "/policies/returns" },
    { label: "Track Order", href: "/account/orders" },
  ],
  company: [
    { label: "Our Story", href: "/about" },
    { label: "Privacy Policy", href: "/policies/privacy" },
    { label: "Terms of Service", href: "/policies/terms" },
  ],
};

export const ACCOUNT_NAV = [
  { label: "Overview", href: "/account", icon: "LayoutDashboard" },
  { label: "Orders", href: "/account/orders", icon: "Package" },
  { label: "Wishlist", href: "/account/wishlist", icon: "Heart" },
  { label: "Addresses", href: "/account/addresses", icon: "MapPin" },
  { label: "Profile", href: "/account/profile", icon: "User" },
];

export const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin", icon: "LayoutDashboard" },
  { label: "Products", href: "/admin/products", icon: "Package" },
  { label: "Categories", href: "/admin/categories", icon: "Folders" },
  { label: "Orders", href: "/admin/orders", icon: "ShoppingBag" },
  { label: "Customers", href: "/admin/customers", icon: "Users" },
  { label: "Coupons", href: "/admin/coupons", icon: "TicketPercent" },
  { label: "Analytics", href: "/admin/analytics", icon: "ChartNoAxesCombined" },
  { label: "Media", href: "/admin/media", icon: "Image" },
  { label: "Site Settings", href: "/admin/settings", icon: "Settings" },
  { label: "SEO", href: "/admin/seo", icon: "Search" },
];

export const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "One Size"];

export const PRODUCT_SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "best-selling", label: "Best Selling" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

export const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;

export const FAQS = [
  { question: "How long will my order take to arrive?", answer: "Standard delivery arrives within 3–5 business days. Express delivery arrives within 1–2 business days. You will receive a tracking link as soon as your order leaves our atelier." },
  { question: "What is your returns policy?", answer: "We accept returns of unworn, unaltered items with tags attached within 30 days of delivery. Start a return from your account or contact our care team and we will arrange a prepaid label." },
  { question: "How should I care for my pieces?", answer: "Each product page includes specific care guidance. As a rule, we recommend cold gentle washing for cotton and linen, hand washing for cashmere and silk, and professional cleaning for structured tailoring." },
  { question: "Do you ship internationally?", answer: "Yes. We ship to over 40 countries. Duties and taxes are calculated at checkout for most destinations, so there are no surprises on delivery." },
  { question: "How do I find my size?", answer: "Every product page includes a detailed size guide with garment measurements. If you are between sizes, our stylists recommend sizing up for a relaxed fit. You can also book a virtual fitting with our team." },
  { question: "Can I modify or cancel my order?", answer: "We begin processing quickly, but if your order has not shipped you can contact us and we will do our best to make changes. Once shipped, you can use our free returns service." },
];

export const TRUST_ITEMS = [
  "Complimentary shipping over $200",
  "30-day considered returns",
  "Carbon-neutral delivery",
  "Crafted in limited quantities",
  "Secure checkout",
  "Dedicated client care",
];

export const POLICY_CONTENT: Record<string, { title: string; eyebrow: string; intro: string; sections: { heading: string; body: string }[] }> = {
  shipping: {
    eyebrow: "Client Care",
    title: "Shipping Policy",
    intro: "Every order is prepared with care in our atelier and dispatched within one business day. Below you will find the details of our delivery service.",
    sections: [
      { heading: "Domestic Shipping", body: "Standard delivery is complimentary on orders over $200, otherwise $12. Orders arrive within 3–5 business days. Express delivery is $28 and arrives within 1–2 business days. Next-day delivery is available for $48 on orders placed before 12pm ET." },
      { heading: "International Shipping", body: "We ship to over 40 countries. International standard delivery takes 5–10 business days. Duties and taxes are calculated at checkout for most destinations. Where they are not, the recipient is responsible for any import charges." },
      { heading: "Order Tracking", body: "Once your order leaves our studio you will receive an email with a tracking number and carrier link. You can also track your order from your account at any time." },
      { heading: "Delivery Issues", body: "If your parcel is delayed, damaged, or lost, contact our client care team within 14 days of the expected delivery date and we will resolve it promptly." },
    ],
  },
  returns: {
    eyebrow: "Client Care",
    title: "Returns & Exchanges",
    intro: "We want you to love every piece. If something is not right, returns are complimentary and considered.",
    sections: [
      { heading: "30-Day Returns", body: "Return unworn, unaltered items with all original tags and packaging within 30 days of delivery. Once we receive and inspect your return, refunds are issued to the original payment method within 5–7 business days." },
      { heading: "Exchanges", body: "Need another size or colour? Contact our care team and we will reserve your replacement while your return is in transit. Exchanges ship free of charge." },
      { heading: "How to Start a Return", body: "Sign in to your account, open the relevant order, and select 'Request a return'. We will email a prepaid shipping label. Drop your parcel at any carrier location." },
      { heading: "Final Sale", body: "Items marked final sale, altered pieces, and intimate apparel cannot be returned. If a piece arrives damaged, please contact us within 48 hours and we will make it right." },
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    intro: "Your privacy matters. This policy explains what we collect, how we use it, and the choices you have.",
    sections: [
      { heading: "Information We Collect", body: "We collect information you provide directly, such as your name, email, shipping address, and payment details. We also collect usage information such as pages viewed and device type to improve your experience." },
      { heading: "How We Use Information", body: "We use your information to fulfil orders, provide customer care, personalise recommendations, prevent fraud, and send marketing communications you have opted into. You can unsubscribe at any time." },
      { heading: "Sharing", body: "We share data only with trusted service providers who help us operate the store, including payment processors, shipping carriers, and analytics providers. We never sell personal information." },
      { heading: "Your Rights", body: "You may request access to, correction of, or deletion of your personal data. Contact privacy@maison.example and we will respond within 30 days." },
    ],
  },
  terms: {
    eyebrow: "Legal",
    title: "Terms of Service",
    intro: "By using this website and placing an order, you agree to the following terms. Please read them carefully.",
    sections: [
      { heading: "Orders and Payment", body: "All orders are subject to acceptance and availability. Prices are shown in USD and include applicable taxes where noted. Payment is captured at the time of purchase via our secure payment partner." },
      { heading: "Product Information", body: "We make every effort to display colours and materials accurately. Natural materials may vary slightly in texture and tone. Such variations are not considered defects." },
      { heading: "Intellectual Property", body: "All content on this site, including imagery, text, and designs, is the property of Maison and may not be reproduced without written permission." },
      { heading: "Limitation of Liability", body: "To the fullest extent permitted by law, our liability is limited to the value of the products purchased. These terms do not affect statutory consumer rights." },
    ],
  },
};
