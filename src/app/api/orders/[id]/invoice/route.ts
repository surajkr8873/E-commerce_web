export const dynamic = 'force-dynamic';

import { apiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';
import { getInvoiceData } from '@/lib/services/orders';
import { dateLabel, formatPrice } from '@/lib/utils';

const esc = (value: unknown) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char));

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to view this invoice', 401);
    const order = await getInvoiceData(params.id, user.id);
    if (!order) return apiError('Order not found', 404);
    const rows = order.items
      .map(
        (item) => `<tr><td style="padding:12px 0;border-bottom:1px solid #eee">${esc(item.name)}${item.variant ? ` <small>(${esc(item.variant)})</small>` : ''}<br><small>${esc(item.sku)}</small></td><td>${item.quantity}</td><td>${formatPrice(Number(item.price))}</td><td>${formatPrice(Number(item.price) * item.quantity)}</td></tr>`,
      )
      .join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${esc(order.orderNumber)}</title>
      <style>body{font-family:Arial,sans-serif;color:#111;margin:48px;max-width:800px}h1{letter-spacing:6px;color:#D6B46A}table{width:100%;border-collapse:collapse;margin-top:24px}td{font-size:13px}th{text-align:left;font-size:12px;text-transform:uppercase;color:#666;border-bottom:2px solid #111}.right{text-align:right}small{color:#666}@media print{body{margin:24px}}</style></head><body>
      <h1>VELMAX</h1><p style="color:#666">Technology. Refined.</p>
      <div style="display:flex;justify-content:space-between;margin-top:32px"><div><strong>Invoice</strong><br>${esc(order.orderNumber)}<br>${dateLabel(order.createdAt)}</div><div class="right"><strong>Bill to</strong><br>${esc(order.shipName)}<br>${esc(order.shipLine1)}, ${esc(order.shipLine2 ?? '')}<br>${esc(order.shipCity)}, ${esc(order.shipState)} ${esc(order.shipPostalCode)}<br>${esc(order.shipCountry)}</div></div>
      <table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th class="right">Amount</th></tr></thead><tbody>${rows}</tbody></table>
      <div style="margin-top:24px;margin-left:auto;max-width:280px"><div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>${formatPrice(Number(order.subtotal))}</span></div><div style="display:flex;justify-content:space-between"><span>Discount</span><span>-${formatPrice(Number(order.discount))}</span></div><div style="display:flex;justify-content:space-between"><span>Shipping</span><span>${formatPrice(Number(order.shipping))}</span></div><div style="display:flex;justify-content:space-between"><span>Tax</span><span>${formatPrice(Number(order.tax))}</span></div><div style="display:flex;justify-content:space-between;border-top:2px solid #111;padding-top:8px;margin-top:8px;font-weight:bold"><span>Total</span><span>${formatPrice(Number(order.total))}</span></div></div>
      <p style="margin-top:48px;font-size:11px;color:#666">Payment: ${esc(order.paymentStatus)} via ${esc(order.paymentProvider)}. Thank you for choosing VELMAX.</p>
      <script>window.addEventListener('load',()=>window.print())</script></body></html>`;
    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `attachment; filename="VELMAX-${order.orderNumber}.html"`,
      },
    });
  } catch (error) {
    console.error(error);
    return apiError('Could not generate invoice', 500);
  }
}
