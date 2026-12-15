'use client';

import { useEffect, useState } from 'react';
import { Barcode, Plus, QrCode, RefreshCw, X } from 'lucide-react';
import { useRole } from '@/components/auth/RoleProvider';
import { CodeBadge } from '@/components/common/CodeBadge';
import { apiFetch } from '@/lib/api-client';
import { ProductItem, formatRwf } from '@/lib/mock-data';
import { generateEan13Barcode, generateQrCodePayload, useStore } from '@/lib/store';

interface BackendBranch {
  id: string;
  name: string;
  code: string;
  location: string;
}

interface BackendProduct {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  unit: string;
  costPriceRwf: string | number;
  sellingPriceRwf: string | number;
  reorderLevel: number;
  stocks?: Array<{
    branchId: string;
    quantity: number;
    branch?: { id: string; name: string; code: string };
  }>;
}

export default function AdminProductsPage() {
  const { apiSession } = useRole();
  const { products: storeProducts, registerProduct } = useStore();

  const [branches, setBranches] = useState<BackendBranch[]>([]);
  const [backendProducts, setBackendProducts] = useState<BackendProduct[] | null>(null);
  const [branchQuantities, setBranchQuantities] = useState<Record<string, number>>({});

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [sku, setSku] = useState(`SKU-${2001 + storeProducts.length}`);
  const [codeType, setCodeType] = useState<'BARCODE' | 'QR'>('BARCODE');
  const [barcode, setBarcode] = useState(generateEan13Barcode());
  const [category, setCategory] = useState<ProductItem['category']>('Grains & Staples');
  const [unit, setUnit] = useState('Kg');
  const [costPriceRwf, setCostPriceRwf] = useState(1600);
  const [sellingPriceRwf, setSellingPriceRwf] = useState(2100);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdToast, setCreatedToast] = useState<string | null>(null);

  const loadBackendData = async () => {
    if (!apiSession?.accessToken) return;
    try {
      const [brList, prdList] = await Promise.all([
        apiFetch<BackendBranch[]>('/branches'),
        apiFetch<BackendProduct[]>('/products'),
      ]);
      setBranches(brList);
      setBackendProducts(prdList);
      const defaults: Record<string, number> = {};
      brList.forEach((b, idx) => {
        defaults[b.id] = idx === 0 ? 100 : 5;
      });
      setBranchQuantities(defaults);
    } catch {
      // Keep local fallback if backend unavailable
    }
  };

  useEffect(() => {
    loadBackendData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiSession?.accessToken]);

  const handleOpenModal = () => {
    setErrorMsg(null);
    setSku(`SKU-${2001 + (backendProducts?.length ?? storeProducts.length)}`);
    setCodeType('BARCODE');
    setBarcode(generateEan13Barcode());
    setModalOpen(true);
  };

  const handleSwitchCodeType = (nextType: 'BARCODE' | 'QR') => {
    setCodeType(nextType);
    setBarcode(nextType === 'QR' ? generateQrCodePayload() : generateEan13Barcode());
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setErrorMsg(null);
    setSubmitting(true);

    try {
      if (apiSession?.accessToken && branches.length > 0) {
        const branchStocks = branches.map((b) => ({
          branchId: b.id,
          quantity: Math.max(0, branchQuantities[b.id] ?? 0),
        }));

        const created = await apiFetch<BackendProduct>('/products', {
          method: 'POST',
          body: JSON.stringify({
            sku: sku.trim(),
            barcode: barcode.trim(),
            autoGenerateCode: codeType,
            name: name.trim(),
            unit: unit.trim() || 'Unit',
            costPriceRwf,
            sellingPriceRwf,
            reorderLevel: 15,
            branchStocks,
          }),
        });

        await loadBackendData();
        setModalOpen(false);
        setName('');
        setCreatedToast(
          `Saved "${created.name}" to PostgreSQL with ${codeType === 'QR' ? 'QR Code' : 'Barcode'} (${created.barcode}) and branch stocks!`,
        );
      } else {
        const created = registerProduct({
          name: name.trim(),
          sku: sku.trim(),
          barcode: barcode.trim(),
          codeType,
          category,
          unit: unit.trim() || 'Unit',
          costPriceRwf,
          sellingPriceRwf,
          initialStock: 50,
          reorderLevel: 15,
        });
        setModalOpen(false);
        setName('');
        setCreatedToast(
          `Registered "${created.name}" in demo mode with ${codeType} (${created.barcode}).`,
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const displayRows = backendProducts
    ? backendProducts.map((p) => {
        const code = p.barcode ?? p.sku;
        const isQr = code.startsWith('SRBIS-QR-');
        const stockSummary =
          p.stocks && p.stocks.length > 0
            ? p.stocks.map((s) => `${s.branch?.code ?? 'BR'}: ${s.quantity}`).join(' · ')
            : '0';
        return {
          id: p.id,
          name: p.name,
          sku: p.sku,
          code,
          codeType: (isQr ? 'QR' : 'BARCODE') as 'BARCODE' | 'QR',
          stockText: stockSummary,
          costPriceRwf: Number(p.costPriceRwf),
          sellingPriceRwf: Number(p.sellingPriceRwf),
        };
      })
    : storeProducts.map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        code: p.barcode,
        codeType: p.codeType ?? ('BARCODE' as const),
        stockText: `${p.branchCode}: ${p.stock} ${p.unit}`,
        costPriceRwf: p.costPriceRwf,
        sellingPriceRwf: p.sellingPriceRwf,
      }));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Products & Barcodes</h1>
          <p className="text-xs text-slate-500">
            {apiSession?.accessToken
              ? `Connected to PostgreSQL (${branches.length} branches loaded)`
              : 'Demo mode — sign in with admin@kigalifresh.rw / Srbis@2026! to persist to PostgreSQL'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Register Product & Generate Code
        </button>
      </div>

      {createdToast && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <span>{createdToast}</span>
          <button type="button" onClick={() => setCreatedToast(null)}>
            <X className="h-4 w-4 text-emerald-600" />
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="py-3 pr-4">Product</th>
              <th className="py-3 pr-4">Generated Barcode / QR</th>
              <th className="py-3 pr-4">Branch Stock Allocations</th>
              <th className="py-3 pr-4 text-right">Cost Price</th>
              <th className="py-3 text-right">Selling Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayRows.map((p) => (
              <tr key={p.id}>
                <td className="py-3 pr-4">
                  <div className="font-semibold text-slate-900">{p.name}</div>
                  <div className="font-mono text-[11px] text-slate-400">{p.sku}</div>
                </td>
                <td className="py-3 pr-4">
                  <CodeBadge code={p.code} codeType={p.codeType} />
                </td>
                <td className="py-3 pr-4 font-medium text-slate-700">{p.stockText}</td>
                <td className="py-3 pr-4 text-right text-slate-600">
                  {formatRwf(p.costPriceRwf)}
                </td>
                <td className="py-3 text-right font-semibold text-slate-900">
                  {formatRwf(p.sellingPriceRwf)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateProduct}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Barcode className="h-5 w-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Register Product & Generate Code
                </h3>
              </div>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-600">Product Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Basmati Rice (Kg)"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">SKU</label>
                <input
                  type="text"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Unit</label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
              </div>

              <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSwitchCodeType('BARCODE')}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                        codeType === 'BARCODE'
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-600'
                      }`}
                    >
                      <Barcode className="h-3.5 w-3.5" /> Barcode (EAN-13)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchCodeType('QR')}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                        codeType === 'QR'
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-600'
                      }`}
                    >
                      <QrCode className="h-3.5 w-3.5" /> QR Code
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setBarcode(
                        codeType === 'QR' ? generateQrCodePayload() : generateEan13Barcode(),
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-sm hover:bg-emerald-50"
                  >
                    <RefreshCw className="h-3 w-3" /> Regenerate
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <input
                    type="text"
                    required
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="w-48 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs outline-none"
                  />
                  <CodeBadge code={barcode} codeType={codeType} />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Cost Price (RWF)</label>
                <input
                  type="number"
                  min={0}
                  value={costPriceRwf}
                  onChange={(e) => setCostPriceRwf(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Selling Price (RWF)</label>
                <input
                  type="number"
                  min={1}
                  value={sellingPriceRwf}
                  onChange={(e) => setSellingPriceRwf(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
              </div>

              {branches.length > 0 && (
                <div className="sm:col-span-2 rounded-xl border border-slate-200 p-3">
                  <div className="text-xs font-bold text-slate-800">
                    Initial Stock Allocation per Branch
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {branches.map((b) => (
                      <div key={b.id}>
                        <label className="text-[11px] font-medium text-slate-600">
                          {b.name} ({b.code})
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={branchQuantities[b.id] ?? 0}
                          onChange={(e) =>
                            setBranchQuantities((prev) => ({
                              ...prev,
                              [b.id]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Save Product & Code'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
