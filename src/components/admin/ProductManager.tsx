'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Edit, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useToast } from '@/components/providers/AppProviders';
import { cn, formatPrice } from '@/lib/utils';

export type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  shortDesc: string | null;
  price: number;
  discountPrice: number | null;
  stock: number;
  categoryId: string;
  brandId: string;
  tags: string[];
  keywords: string[];
  specs: Record<string, string>;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  images: { url: string; alt?: string | null; sortOrder: number }[];
  variants: { name: string; value: string; priceDelta: number; stock: number; sku?: string | null }[];
  categoryName?: string;
};

type Meta = { id: string; name: string };

const blank: AdminProduct = {
  id: '', name: '', slug: '', sku: '', description: '', shortDesc: '', price: 0, discountPrice: null, stock: 0,
  categoryId: '', brandId: '', tags: [], keywords: [], specs: {}, isFeatured: false, isNewArrival: false, isBestSeller: false,
  isActive: true, images: [{ url: '', alt: '', sortOrder: 0 }], variants: [],
};

export function ProductManager({ products, categories, brands }: { products: AdminProduct[]; categories: Meta[]; brands: Meta[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [rows, setRows] = useState(products);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => rows.filter((p) => `${p.name} ${p.sku}`.toLowerCase().includes(query.toLowerCase())), [rows, query]);

  function startNew() {
    setEditing({ ...blank, categoryId: categories[0]?.id ?? '', brandId: brands[0]?.id ?? '', images: [{ url: '', alt: '', sortOrder: 0 }] });
  }

  async function save(product: AdminProduct) {
    setBusy(true);
    try {
      const payload = {
        name: product.name,
        description: product.description,
        shortDesc: product.shortDesc ?? '',
        sku: product.sku,
        price: Number(product.price),
        discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
        stock: Number(product.stock),
        categoryId: product.categoryId,
        brandId: product.brandId,
        tags: product.tags,
        keywords: product.keywords,
        specs: product.specs,
        isFeatured: product.isFeatured,
        isNewArrival: product.isNewArrival,
        isBestSeller: product.isBestSeller,
        isActive: product.isActive,
        images: product.images.filter((image) => image.url).map((image, index) => ({ url: image.url, alt: image.alt || product.name, sortOrder: index })),
        variants: product.variants.filter((variant) => variant.name && variant.value),
      };
      if (!payload.images.length) { toast('Add at least one image URL', 'error'); return; }
      const response = await fetch(product.id ? `/api/admin/products/${product.id}` : '/api/admin/products', {
        method: product.id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string; fields?: Record<string, string> };
      if (!response.ok) { toast(data.error ?? Object.values(data.fields ?? {})[0] ?? 'Could not save product', 'error'); return; }
      toast(product.id ? 'Product updated' : 'Product created');
      setEditing(null);
      router.refresh();
      const refreshed = await fetch('/api/admin/products?limit=200').then((r) => r.json()) as { products: AdminProduct[] };
      if (refreshed.products) setRows(refreshed.products.map(normalize));
    } catch {
      toast('Network error. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm('Delete this product permanently?')) return;
    const response = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    const data = (await response.json()) as { error?: string };
    if (response.ok) { setRows((current) => current.filter((p) => p.id !== id)); toast('Product deleted'); router.refresh(); }
    else toast(data.error ?? 'Could not delete product', 'error');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="eyebrow">Catalogue</p><h2 className="mt-2 font-display text-3xl">Products</h2></div>
        <button onClick={startNew} className="btn-gold"><Plus className="h-4 w-4" /> Add product</button>
      </div>
      <div className="flex flex-wrap gap-3">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products or SKU" className="input max-w-sm" />
      </div>
      <div className="overflow-x-auto border border-ink-line bg-ink-card">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-ink-line text-[10px] uppercase tracking-luxe text-muted">
            <tr><th className="px-5 py-4">Product</th><th className="px-5 py-4">SKU</th><th className="px-5 py-4">Price</th><th className="px-5 py-4">Stock</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-ink-line">
            {filtered.map((product) => (
              <tr key={product.id}>
                <td className="px-5 py-4"><p className="text-white">{product.name}</p><p className="mt-1 text-xs text-muted">{product.categoryName ?? ''}</p></td>
                <td className="px-5 py-4 text-xs text-muted">{product.sku}</td>
                <td className="px-5 py-4">{formatPrice(product.price)}</td>
                <td className={cn('px-5 py-4', product.stock <= 5 ? 'text-gold' : '')}>{product.stock}</td>
                <td className="px-5 py-4"><span className={cn('text-[10px] uppercase tracking-luxe', product.isActive ? 'text-gold' : 'text-muted')}>{product.isActive ? 'Active' : 'Hidden'}</span></td>
                <td className="px-5 py-4 text-right">
                  <button onClick={() => setEditing(product)} aria-label="Edit product" className="p-2 text-muted hover:text-gold"><Edit className="h-4 w-4" /></button>
                  <button onClick={() => void remove(product.id)} aria-label="Delete product" className="p-2 text-muted hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-muted">No products found.</td></tr>}
          </tbody>
        </table>
      </div>
      {editing && <ProductEditor product={editing} categories={categories} brands={brands} busy={busy} onClose={() => setEditing(null)} onSave={save} />}
    </div>
  );
}

type RowProduct = AdminProduct & { categoryName?: string };

function normalize(product: AdminProduct): RowProduct {
  return product;
}

function ProductEditor({ product, categories, brands, busy, onClose, onSave }: { product: AdminProduct; categories: Meta[]; brands: Meta[]; busy: boolean; onClose: () => void; onSave: (product: AdminProduct) => void }) {
  const [draft, setDraft] = useState<AdminProduct>(product);
  const [specsText, setSpecsText] = useState(JSON.stringify(product.specs ?? {}, null, 2));
  const [tagsText, setTagsText] = useState((product.tags ?? []).join(', '));
  const [keywordsText, setKeywordsText] = useState((product.keywords ?? []).join(', '));
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  function set<K extends keyof AdminProduct>(key: K, value: AdminProduct[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function compile(): AdminProduct {
    let specs: Record<string, string> = {};
    try { specs = JSON.parse(specsText) as Record<string, string>; } catch { toast('Specs must be valid JSON', 'error'); throw new Error('Invalid specs'); }
    return { ...draft, specs, tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean), keywords: keywordsText.split(',').map((t) => t.trim()).filter(Boolean) };
  }

  async function upload(file: File, index: number) {
    setUploading(true);
    try {
      const body = new FormData();
      body.set('file', file);
      const response = await fetch('/api/admin/upload', { method: 'POST', body });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) { toast(data.error ?? 'Upload failed', 'error'); return; }
      set('images', draft.images.map((image, i) => i === index ? { ...image, url: data.url as string } : image));
      toast('Image uploaded');
    } catch { toast('Upload failed', 'error'); }
    finally { setUploading(false); }
  }

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-ink/95 p-4 backdrop-blur-xl sm:p-8">
      <div className="mx-auto max-w-4xl border border-ink-line bg-ink-card">
        <div className="flex items-center justify-between border-b border-ink-line px-7 py-5">
          <div><p className="eyebrow">{draft.id ? 'Edit product' : 'New product'}</p><h3 className="mt-1 font-display text-2xl">{draft.name || 'Untitled'}</h3></div>
          <button onClick={onClose} aria-label="Close editor" className="text-muted hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <form
          onSubmit={(event) => { event.preventDefault(); try { onSave(compile()); } catch { /* toast already shown */ } }}
          className="grid gap-5 p-7 sm:grid-cols-2"
        >
          <Field label="Name" full><input required className="input" value={draft.name} onChange={(e) => set('name', e.target.value)} /></Field>
          <Field label="SKU" full><input required className="input" value={draft.sku} onChange={(e) => set('sku', e.target.value)} /></Field>
          <Field label="Description" full><textarea required minLength={20} rows={4} className="input" value={draft.description} onChange={(e) => set('description', e.target.value)} /></Field>
          <Field label="Short description" full><input className="input" value={draft.shortDesc ?? ''} onChange={(e) => set('shortDesc', e.target.value)} /></Field>
          <Field label="Category"><select required className="input" value={draft.categoryId} onChange={(e) => set('categoryId', e.target.value)}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label="Brand"><select required className="input" value={draft.brandId} onChange={(e) => set('brandId', e.target.value)}>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
          <Field label="Price"><input required type="number" min="1" step="0.01" className="input" value={draft.price} onChange={(e) => set('price', Number(e.target.value))} /></Field>
          <Field label="Discount price"><input type="number" min="0" step="0.01" className="input" value={draft.discountPrice ?? ''} onChange={(e) => set('discountPrice', e.target.value ? Number(e.target.value) : null)} /></Field>
          <Field label="Stock"><input required type="number" min="0" className="input" value={draft.stock} onChange={(e) => set('stock', Number(e.target.value))} /></Field>
          <Field label="Status"><select className="input" value={draft.isActive ? 'active' : 'hidden'} onChange={(e) => set('isActive', e.target.value === 'active')}><option value="active">Active</option><option value="hidden">Hidden</option></select></Field>
          <Field label="Tags" full><input className="input" value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="premium, wireless, flagship" /></Field>
          <Field label="Search keywords" full><input className="input" value={keywordsText} onChange={(e) => setKeywordsText(e.target.value)} placeholder="iphone, apple smartphone" /></Field>
          <Field label="Specifications (JSON)" full><textarea rows={4} className="input font-mono text-xs" value={specsText} onChange={(e) => setSpecsText(e.target.value)} placeholder={'{"Display":"6.1 inch"}'} /></Field>
          <div className="flex flex-wrap gap-5 sm:col-span-2">
            {([['isFeatured', 'Featured'], ['isNewArrival', 'New arrival'], ['isBestSeller', 'Best seller']] as const).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={draft[key]} onChange={(e) => set(key, e.target.checked)} className="accent-[#D6B46A]" /> {label}</label>
            ))}
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between"><p className="label">Images</p><button type="button" onClick={() => set('images', [...draft.images, { url: '', alt: '', sortOrder: draft.images.length }])} className="text-[10px] uppercase tracking-luxe text-gold">Add image</button></div>
            <div className="space-y-3">
              {draft.images.map((image, index) => (
                <div key={index} className="flex flex-col gap-2 border border-ink-line p-3 sm:flex-row sm:items-center">
                  {image.url && <div className="relative h-12 w-12 shrink-0 bg-ink-soft"><Image src={image.url} alt="" fill sizes="48px" className="object-cover" unoptimized /></div>}
                  <input className="input flex-1" placeholder="https://… image URL" value={image.url} onChange={(e) => set('images', draft.images.map((item, i) => i === index ? { ...item, url: e.target.value } : item))} />
                  <label className="btn-dark cursor-pointer !px-4 !py-3 !text-[9px]">{uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload<input type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(file, index); }} /></label>
                  <button type="button" onClick={() => set('images', draft.images.filter((_, i) => i !== index))} aria-label="Remove image" className="p-2 text-muted hover:text-red-400"><X className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-muted">Paste image URLs, or upload to configured Cloudinary storage.</p>
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between"><p className="label">Variants</p><button type="button" onClick={() => set('variants', [...draft.variants, { name: 'Color', value: '', priceDelta: 0, stock: 0, sku: '' }])} className="text-[10px] uppercase tracking-luxe text-gold">Add variant</button></div>
            <div className="space-y-3">
              {draft.variants.map((variant, index) => (
                <div key={index} className="grid gap-2 border border-ink-line p-3 sm:grid-cols-5">
                  <input className="input !py-2 text-xs" placeholder="Name" value={variant.name} onChange={(e) => set('variants', draft.variants.map((v, i) => i === index ? { ...v, name: e.target.value } : v))} />
                  <input className="input !py-2 text-xs" placeholder="Value" value={variant.value} onChange={(e) => set('variants', draft.variants.map((v, i) => i === index ? { ...v, value: e.target.value } : v))} />
                  <input className="input !py-2 text-xs" type="number" placeholder="Price +" value={variant.priceDelta} onChange={(e) => set('variants', draft.variants.map((v, i) => i === index ? { ...v, priceDelta: Number(e.target.value) } : v))} />
                  <input className="input !py-2 text-xs" type="number" placeholder="Stock" value={variant.stock} onChange={(e) => set('variants', draft.variants.map((v, i) => i === index ? { ...v, stock: Number(e.target.value) } : v))} />
                  <button type="button" onClick={() => set('variants', draft.variants.filter((_, i) => i !== index))} aria-label="Remove variant" className="text-muted hover:text-red-400"><X className="h-4 w-4" /></button>
                </div>
              ))}
              {!draft.variants.length && <p className="text-xs text-muted">No variants. Add size/colour options if this product has them.</p>}
            </div>
          </div>

          <div className="flex gap-3 border-t border-ink-line pt-5 sm:col-span-2">
            <button type="submit" disabled={busy || uploading} className="btn-gold">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save product</button>
            <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return <div className={full ? 'sm:col-span-2' : ''}><label className="label">{label}</label>{children}</div>;
}
