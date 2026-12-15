'use client';

import { createContext, useContext, useState } from 'react';
import { DEMO_PRODUCTS, ProductItem } from '@/lib/mock-data';

export interface StockMovementLog {
  id: string;
  productId: string;
  productName: string;
  barcode: string;
  branchCode: string;
  type: 'SALE' | 'ADJUSTMENT' | 'TRANSFER_OUT';
  quantityDelta: number;
  reference: string;
  performedBy: string;
  timestamp: string;
}

interface NewProductInput {
  name: string;
  sku: string;
  barcode: string;
  codeType: 'BARCODE' | 'QR';
  category: ProductItem['category'];
  unit: string;
  costPriceRwf: number;
  sellingPriceRwf: number;
  initialStock: number;
  reorderLevel: number;
}

interface StoreContextValue {
  products: ProductItem[];
  movements: StockMovementLog[];
  registerProduct: (input: NewProductInput) => ProductItem;
  recordPosSale: (
    items: { productId: string; quantity: number }[],
    receiptNumber: string,
    cashierName: string,
  ) => void;
  adjustProductStock: (
    productId: string,
    delta: number,
    reason: string,
    performedBy: string,
  ) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const INITIAL_MOVEMENTS: StockMovementLog[] = [
  {
    id: 'mov-1',
    productId: 'prd-001',
    productName: 'Inyange Fresh Milk (1L)',
    barcode: '6161100100011',
    branchCode: 'KGL-01',
    type: 'SALE',
    quantityDelta: -3,
    reference: '#SRB-56889',
    performedBy: 'Aline Uwimana (Cashier)',
    timestamp: '2026-12-15 10:42',
  },
  {
    id: 'mov-2',
    productId: 'prd-002',
    productName: 'Basmati Rice (5Kg)',
    barcode: '6161100100028',
    branchCode: 'KGL-01',
    type: 'SALE',
    quantityDelta: -1,
    reference: '#SRB-56890',
    performedBy: 'Aline Uwimana (Cashier)',
    timestamp: '2026-12-15 11:05',
  },
];

export function generateEan13Barcode(): string {
  const prefix = '6161100';
  const body = Math.floor(10000 + Math.random() * 89999).toString();
  const base12 = `${prefix}${body}`;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = Number(base12[i]);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return `${base12}${checkDigit}`;
}

export function generateQrCodePayload(): string {
  const randomPart = Math.floor(100000 + Math.random() * 899999);
  return `SRBIS-QR-${randomPart}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<ProductItem[]>(DEMO_PRODUCTS);
  const [movements, setMovements] = useState<StockMovementLog[]>(INITIAL_MOVEMENTS);

  const registerProduct = (input: NewProductInput): ProductItem => {
    const created: ProductItem = {
      id: `prd-${Date.now()}`,
      sku: input.sku,
      barcode: input.barcode,
      codeType: input.codeType,
      name: input.name,
      category: input.category,
      unit: input.unit,
      costPriceRwf: input.costPriceRwf,
      sellingPriceRwf: input.sellingPriceRwf,
      stock: input.initialStock,
      incoming: 0,
      reorderLevel: input.reorderLevel,
      expiryDate: null,
      branchCode: 'KGL-01',
      monthlyRevenueRwf: 0,
      lastLowDate: 'Dec 15, 2026',
    };
    setProducts((prev) => [created, ...prev]);
    return created;
  };

  const recordPosSale = (
    items: { productId: string; quantity: number }[],
    receiptNumber: string,
    cashierName: string,
  ) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const soldMap = new Map(items.map((i) => [i.productId, i.quantity]));

    const newLogs: StockMovementLog[] = products
      .filter((p) => soldMap.has(p.id))
      .map((p) => ({
        id: `mov-${crypto.randomUUID()}`,
        productId: p.id,
        productName: p.name,
        barcode: p.barcode,
        branchCode: p.branchCode,
        type: 'SALE',
        quantityDelta: -(soldMap.get(p.id) ?? 0),
        reference: `#${receiptNumber}`,
        performedBy: cashierName,
        timestamp: nowStr,
      }));

    setProducts((prev) =>
      prev.map((p) => {
        const qty = soldMap.get(p.id);
        if (!qty) return p;
        return {
          ...p,
          stock: Math.max(0, p.stock - qty),
          monthlyRevenueRwf: p.monthlyRevenueRwf + p.sellingPriceRwf * qty,
        };
      }),
    );

    if (newLogs.length > 0) {
      setMovements((prev) => [...newLogs, ...prev]);
    }
  };

  const adjustProductStock = (
    productId: string,
    delta: number,
    reason: string,
    performedBy: string,
  ) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const target = products.find((p) => p.id === productId);
    if (!target) return;

    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p,
      ),
    );

    setMovements((prev) => [
      {
        id: `mov-${crypto.randomUUID()}`,
        productId: target.id,
        productName: target.name,
        barcode: target.barcode,
        branchCode: target.branchCode,
        type: 'ADJUSTMENT',
        quantityDelta: delta,
        reference: reason,
        performedBy,
        timestamp: nowStr,
      },
      ...prev,
    ]);
  };

  return (
    <StoreContext.Provider
      value={{ products, movements, registerProduct, recordPosSale, adjustProductStock }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
