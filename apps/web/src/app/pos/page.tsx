'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Barcode,
  Camera,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  Printer,
  Search,
  Smartphone,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useRole } from '@/components/auth/RoleProvider';
import { CameraScannerModal } from '@/components/pos/CameraScannerModal';
import { apiFetch } from '@/lib/api-client';
import { ProductItem, formatRwf } from '@/lib/mock-data';
import { useStore } from '@/lib/store';

interface CartItem {
  product: ProductItem;
  quantity: number;
}

type PaymentMethodType = 'CASH' | 'MOBILE_MONEY' | 'BANK';

interface BackendProductDto {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  unit: string;
  costPriceRwf: string | number;
  sellingPriceRwf: string | number;
  reorderLevel: number;
  stocks?: Array<{ branchId: string; quantity: number }>;
}

interface ScanApiResponse {
  detectedFormat: 'QR_CODE' | 'EAN_13' | 'CODE_128';
  rawCode: string;
  normalizedCode: string;
  branchStockQty: number;
  product: BackendProductDto;
}

interface SaleApiResponse {
  id: string;
  receiptNumber: string;
  totalRwf: string | number;
}

const CATEGORIES = [
  'All Items',
  'Food & Beverage',
  'Dairy',
  'Grains & Staples',
  'Household',
  'Personal Care',
] as const;

function mapBackendProduct(p: BackendProductDto, branchId?: string | null): ProductItem {
  const stockQty = branchId
    ? (p.stocks?.find((s) => s.branchId === branchId)?.quantity ?? p.stocks?.[0]?.quantity ?? 0)
    : (p.stocks?.reduce((sum, s) => sum + s.quantity, 0) ?? 0);
  const code = p.barcode ?? p.sku;
  return {
    id: p.id,
    sku: p.sku,
    barcode: code,
    codeType: code.startsWith('SRBIS-QR-') ? 'QR' : 'BARCODE',
    name: p.name,
    category: 'Grains & Staples',
    unit: p.unit,
    costPriceRwf: Number(p.costPriceRwf),
    sellingPriceRwf: Number(p.sellingPriceRwf),
    stock: stockQty,
    incoming: 0,
    reorderLevel: p.reorderLevel,
    expiryDate: null,
    branchCode: 'REM-01',
    monthlyRevenueRwf: 0,
    lastLowDate: 'Dec 15, 2026',
  };
}

export default function PosPage() {
  const { products: storeProducts, recordPosSale } = useStore();
  const { roleDef, apiSession } = useRole();

  const [backendProducts, setBackendProducts] = useState<ProductItem[] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [barcodeFeedback, setBarcodeFeedback] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All Items');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discountRwf, setDiscountRwf] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('CASH');
  const [amountPaid, setAmountPaid] = useState<string>('');
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [orderNumber, setOrderNumber] = useState('SRB-56892');
  const [submittingSale, setSubmittingSale] = useState(false);
  const barcodeRef = useRef<HTMLInputElement>(null);

  const loadProducts = async () => {
    if (!apiSession?.accessToken) return;
    try {
      const branchQuery = apiSession.user.branchId
        ? `?branchId=${apiSession.user.branchId}`
        : '';
      const list = await apiFetch<BackendProductDto[]>(`/products${branchQuery}`);
      setBackendProducts(list.map((p) => mapBackendProduct(p, apiSession.user.branchId)));
    } catch {
      // Fallback to local store
    }
  };

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiSession?.accessToken]);

  const activeProducts = backendProducts ?? storeProducts;

  const filteredProducts = useMemo(() => {
    return activeProducts.filter((p) => {
      const matchesCat = activeCategory === 'All Items' || p.category === activeCategory;
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activeProducts, activeCategory, searchQuery]);

  const addToCart = (product: ProductItem) => {
    if (product.stock <= 0) {
      setBarcodeFeedback(`Out of stock: ${product.name}`);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          setBarcodeFeedback(`Max available stock reached for ${product.name}`);
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const processScannedCode = async (rawCode: string) => {
    const code = rawCode.trim();
    if (!code) return;

    if (apiSession?.accessToken) {
      try {
        const res = await apiFetch<ScanApiResponse>('/products/scan', {
          method: 'POST',
          body: JSON.stringify({
            code,
            branchId: apiSession.user.branchId ?? undefined,
          }),
        });
        const mapped = mapBackendProduct(res.product, apiSession.user.branchId);
        mapped.stock = res.branchStockQty;
        addToCart(mapped);
        setBarcodeFeedback(
          `Backend detected ${res.detectedFormat}: ${mapped.name} — ${formatRwf(mapped.sellingPriceRwf)} (Stock: ${res.branchStockQty})`,
        );
        return;
      } catch (err) {
        setBarcodeFeedback(
          err instanceof Error ? err.message : `No product found for "${code}"`,
        );
        return;
      }
    }

    const found = activeProducts.find(
      (p) => p.barcode === code || p.sku.toLowerCase() === code.toLowerCase(),
    );
    if (!found) {
      setBarcodeFeedback(`No product found for code "${code}"`);
    } else {
      addToCart(found);
      setBarcodeFeedback(`Scanned: ${found.name} — ${formatRwf(found.sellingPriceRwf)}`);
    }
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    processScannedCode(barcodeInput);
    setBarcodeInput('');
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          if (nextQty > item.product.stock) return item;
          return { ...item, quantity: nextQty };
        })
        .filter((x): x is CartItem => x !== null),
    );
  };

  const removeItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const subTotal = cart.reduce((sum, item) => sum + item.product.sellingPriceRwf * item.quantity, 0);
  const safeDiscount = Math.min(subTotal, Math.max(0, discountRwf));
  const totalDue = subTotal - safeDiscount;
  const paidNum = Number(amountPaid) || totalDue;
  const changeRwf = Math.max(0, paidNum - totalDue);

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;
    if (paidNum < totalDue) {
      setBarcodeFeedback('Payment amount is less than total due.');
      return;
    }

    if (apiSession?.accessToken && apiSession.user.branchId) {
      setSubmittingSale(true);
      try {
        const sale = await apiFetch<SaleApiResponse>('/pos/sales', {
          method: 'POST',
          body: JSON.stringify({
            branchId: apiSession.user.branchId,
            idempotencyKey: `pos-${orderNumber}-${Date.now()}`,
            items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
            discountRwf: safeDiscount,
            paymentMethod,
            amountPaidRwf: paidNum,
          }),
        });
        setOrderNumber(sale.receiptNumber);
        await loadProducts();
        setReceiptModalOpen(true);
      } catch (err) {
        setBarcodeFeedback(err instanceof Error ? err.message : 'Checkout failed');
      } finally {
        setSubmittingSale(false);
      }
      return;
    }

    recordPosSale(
      cart.map((item) => ({ productId: item.product.id, quantity: item.quantity })),
      orderNumber,
      `${roleDef.personaName} (${roleDef.shortTitle})`,
    );
    setReceiptModalOpen(true);
  };

  const handleNewSale = () => {
    setReceiptModalOpen(false);
    setCart([]);
    setDiscountRwf(0);
    setAmountPaid('');
    setOrderNumber(`SRB-${Math.floor(56893 + Math.random() * 9000)}`);
    barcodeRef.current?.focus();
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-12">
      {/* Left: Catalog & Barcode/QR Scanner */}
      <div className="space-y-5 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              POS Terminal · {roleDef.assignedBranch ?? 'Branch POS'}
            </h1>
            <p className="text-xs text-slate-500">
              {apiSession?.accessToken
                ? 'Connected to NestJS Backend + PostgreSQL Stock Ledger'
                : 'Demo Mode · Webcam & USB Scanner Ready'}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, SKU, barcode..."
              className="w-56 bg-transparent text-xs outline-none"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeCategory === cat
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Barcode / QR Scanner Bar */}
        <form
          onSubmit={handleBarcodeSubmit}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50/50 p-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
              <Barcode className="h-6 w-6" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">Scan Barcode or QR Code</div>
              <div className="text-xs text-slate-500">
                Open webcam, use USB scanner, or type code manually.
                {activeProducts[0] && (
                  <>
                    {' '}
                    Test:{' '}
                    <button
                      type="button"
                      onClick={() => processScannedCode(activeProducts[0].barcode)}
                      className="font-mono font-semibold text-orange-600 underline"
                    >
                      {activeProducts[0].barcode}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCameraModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Camera className="h-3.5 w-3.5" />
              Open Camera
            </button>
            <input
              ref={barcodeRef}
              type="text"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              placeholder="Type barcode or QR code..."
              className="w-48 rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs font-mono outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
            >
              Add
            </button>
          </div>
        </form>

        {barcodeFeedback && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800">
            {barcodeFeedback}
          </div>
        )}

        {/* Product Grid */}
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => {
            const outOfStock = product.stock <= 0;
            return (
              <button
                key={product.id}
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  outOfStock
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100/70 opacity-60'
                    : 'border-slate-200 bg-white hover:border-orange-400 hover:shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-slate-400">{product.sku}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        outOfStock
                          ? 'bg-rose-100 text-rose-700'
                          : product.stock <= product.reorderLevel
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {outOfStock ? 'Out' : `${product.stock} left`}
                    </span>
                  </div>
                  <div className="mt-2 line-clamp-2 text-sm font-semibold text-slate-900">
                    {product.name}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-slate-400">{product.barcode}</div>
                </div>
                <div className="mt-4 text-sm font-bold text-orange-600">
                  {formatRwf(product.sellingPriceRwf)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Order Cart & Payment */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
        <div>
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs text-slate-400">Active Transaction</div>
              <div className="text-base font-bold text-slate-900">Order #{orderNumber}</div>
            </div>
            <button
              type="button"
              onClick={() => setCart([])}
              className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
            >
              Clear Order
            </button>
          </div>

          <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                Cart is empty. Open camera or scan a barcode/QR to add items.
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-slate-900">
                      {item.product.name}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {formatRwf(item.product.sellingPriceRwf)} each
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateQty(item.product.id, -1)}
                      className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateQty(item.product.id, 1)}
                      className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="w-20 text-right text-xs font-bold text-slate-900">
                    {formatRwf(item.product.sellingPriceRwf * item.quantity)}
                  </div>
                  <button
                    type="button"
                    aria-label="Remove item"
                    onClick={() => removeItem(item.product.id)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Discount (RWF)</label>
              <input
                type="number"
                min={0}
                value={discountRwf}
                onChange={(e) => setDiscountRwf(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Amount Paid (RWF)</label>
              <input
                type="number"
                min={0}
                placeholder={String(totalDue)}
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold text-slate-500">Payment Method</div>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {[
                { id: 'CASH', label: 'Cash', icon: Wallet },
                { id: 'MOBILE_MONEY', label: 'MoMo', icon: Smartphone },
                { id: 'BANK', label: 'Bank', icon: CreditCard },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as PaymentMethodType)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5 rounded-xl bg-slate-50 p-3.5 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Sub Total</span>
              <span>{formatRwf(subTotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Discounts</span>
              <span>-{formatRwf(safeDiscount)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Change Due</span>
              <span>{formatRwf(changeRwf)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
              <span>Total</span>
              <span>{formatRwf(totalDue)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cart.length === 0 || submittingSale}
            onClick={handleCompleteSale}
            className="w-full rounded-xl bg-orange-500 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submittingSale ? 'Processing Sale...' : `Pay Now · ${formatRwf(totalDue)}`}
          </button>
        </div>
      </div>

      <CameraScannerModal
        open={cameraModalOpen}
        products={activeProducts}
        lastScanStatus={barcodeFeedback}
        onClose={() => setCameraModalOpen(false)}
        onDetected={processScannedCode}
      />

      {receiptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-bold">Sale Completed</span>
              </div>
              <button
                type="button"
                aria-label="Close receipt"
                onClick={() => setReceiptModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 font-mono text-xs text-slate-700">
              <div className="text-center">
                <div className="text-sm font-bold text-slate-900">KIGALI FRESH SUPERMARKET</div>
                <div>{roleDef.assignedBranch ?? 'Branch POS'}</div>
                <div>Receipt: #{orderNumber} · Method: {paymentMethod}</div>
              </div>
              <div className="space-y-1 border-y border-dashed border-slate-300 py-2">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex justify-between">
                    <span>
                      {item.quantity}x {item.product.name}
                    </span>
                    <span>{formatRwf(item.product.sellingPriceRwf * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatRwf(subTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span>-{formatRwf(safeDiscount)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900">
                  <span>TOTAL PAID</span>
                  <span>{formatRwf(totalDue)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Change</span>
                  <span>{formatRwf(changeRwf)}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" /> Print Receipt
              </button>
              <button
                type="button"
                onClick={handleNewSale}
                className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                New Sale
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
