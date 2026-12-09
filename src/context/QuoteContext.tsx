'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ProductEntity, QuoteItem } from '@/types/catalog';

interface QuoteContextValue {
  items: QuoteItem[];
  totalReferences: number;
  totalUnits: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addProduct: (product: ProductEntity, quantity?: number, openAfterAdd?: boolean) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeProduct: (productId: string) => void;
  clearQuote: () => void;
  hasProduct: (productId: string) => boolean;
}

const STORAGE_KEY = 'kool_imports_b2b_quote_v1';

const QuoteContext = createContext<QuoteContextValue | null>(null);

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore storage access errors in private browsing
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addProduct = useCallback(
    (product: ProductEntity, quantity?: number, openAfterAdd = true) => {
      const requestedQuantity = quantity ?? product.moqUnits ?? 4;
      const initialQty = Number.isFinite(requestedQuantity)
        ? Math.min(9999, Math.max(1, Math.round(requestedQuantity)))
        : 4;
      setItems((prev) => {
        const existingIndex = prev.findIndex((i) => i.productId === product.id);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: Math.min(9999, updated[existingIndex].quantity + initialQty),
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            sku: product.sku,
            name: product.name,
            brandName: product.brandName,
            availability: product.availability,
            image: product.image,
            quantity: initialQty,
          },
        ];
      });
      if (openAfterAdd) {
        setIsDrawerOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (!Number.isFinite(quantity)) return;
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: Math.min(9999, Math.max(1, Math.round(quantity))) } : item
      )
    );
  }, []);

  const removeProduct = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearQuote = useCallback(() => {
    setItems([]);
  }, []);

  const hasProduct = useCallback(
    (productId: string) => items.some((item) => item.productId === productId),
    [items]
  );

  const value = useMemo<QuoteContextValue>(() => {
    const totalReferences = items.length;
    const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);
    return {
      items,
      totalReferences,
      totalUnits,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addProduct,
      updateQuantity,
      removeProduct,
      clearQuote,
      hasProduct,
    };
  }, [
    items,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    addProduct,
    updateQuantity,
    removeProduct,
    clearQuote,
    hasProduct,
  ]);

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote(): QuoteContextValue {
  const ctx = useContext(QuoteContext);
  if (!ctx) {
    throw new Error('useQuote debe utilizarse dentro de un QuoteProvider');
  }
  return ctx;
}
