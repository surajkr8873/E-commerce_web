'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ApiError, ToastKind } from '@/types';

type Toast = { id: number; message: string; kind: ToastKind };
type ToastContextValue = { toast: (message: string, kind?: ToastKind) => void };
const ToastContext = createContext<ToastContextValue>({ toast: () => undefined });

export function useToast() {
  return useContext(ToastContext);
}

type CartContextValue = {
  count: number;
  loading: boolean;
  refresh: () => Promise<void>;
  add: (productId: string, quantity?: number, variantId?: string | null) => Promise<boolean>;
  setCount: (count: number) => void;
};
const CartContext = createContext<CartContextValue>({
  count: 0,
  loading: false,
  refresh: async () => undefined,
  add: async () => false,
  setCount: () => undefined,
});

export function useCart() {
  return useContext(CartContext);
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const toast = useCallback((message: string, kind: ToastKind = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, kind }]);
    setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), 4200);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/cart', { cache: 'no-store' });
      if (!response.ok) return;
      const data = (await response.json()) as { cart: { itemCount: number } };
      setCount(data.cart.itemCount);
    } catch {
      // Header count is non-critical; retry happens on next interaction.
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const add = useCallback(
    async (productId: string, quantity = 1, variantId?: string | null) => {
      setLoading(true);
      try {
        const response = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId, quantity, variantId }),
        });
        const data = (await response.json()) as { cart?: { itemCount: number } } & ApiError;
        if (!response.ok) {
          toast(data.error ?? 'Could not add this item', 'error');
          return false;
        }
        setCount(data.cart?.itemCount ?? 0);
        toast('Added to your bag');
        return true;
      } catch {
        toast('Network error. Please try again.', 'error');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [toast],
  );

  const cartValue = useMemo(() => ({ count, loading, refresh, add, setCount }), [count, loading, refresh, add]);
  const toastValue = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={toastValue}>
      <CartContext.Provider value={cartValue}>
        {children}
        <div className="pointer-events-none fixed bottom-6 right-6 z-[100] flex w-[min(360px,calc(100vw-32px))] flex-col gap-2">
          <AnimatePresence>
            {toasts.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 30 }}
                className="pointer-events-auto flex items-start gap-3 border border-ink-line bg-ink-elevate px-4 py-3.5 shadow-card"
              >
                {item.kind === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                ) : item.kind === 'error' ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                ) : (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                )}
                <p className="flex-1 text-sm leading-5 text-white">{item.message}</p>
                <button aria-label="Dismiss" onClick={() => setToasts((current) => current.filter((t) => t.id !== item.id))}>
                  <X className="h-4 w-4 text-muted hover:text-white" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </CartContext.Provider>
    </ToastContext.Provider>
  );
}
