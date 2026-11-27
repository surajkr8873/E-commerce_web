import type { SupabaseClient } from "@supabase/supabase-js";

export const isRazorpayConfigured = Boolean(
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
);

export async function getRazorpayInstance(): Promise<import("razorpay") | null> {
  if (!isRazorpayConfigured) return null;
  const mod = await import("razorpay");
  const Razorpay = mod.default;
  return new Razorpay({
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });
}

export interface RazorpayOrderLike {
  id: string;
  amount: number;
  currency: string;
  receipt?: string;
}

export async function createRazorpayOrder(
  amountInPaise: number,
  receipt: string,
  notes?: Record<string, string>
): Promise<RazorpayOrderLike | null> {
  const razorpay = await getRazorpayInstance();
  if (!razorpay) return null;
  const order = await razorpay.orders.create({
    amount: Math.round(amountInPaise),
    currency: "INR",
    receipt,
    notes,
  });
  return order as unknown as RazorpayOrderLike;
}

export async function findOrderByRazorpayPayment(
  supabase: SupabaseClient,
  paymentId: string
) {
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, total, payment_status")
    .eq("razorpay_payment_id", paymentId)
    .maybeSingle();
  return data;
}
