'use client';

import { useState } from 'react';
import { Barcode, Plus, QrCode, RefreshCw, X } from 'lucide-react';
import { CodeBadge } from '@/components/common/CodeBadge';
import { ProductItem, formatRwf } from '@/lib/mock-data';
import { generateEan13Barcode, generateQrCodePayload, useStore } from '@/lib/store';

export default function AdminProductsPage() {
  const { products, registerProduct } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [sku, setSku] = useState(`SKU-${1009 + products.length}`);
  const [codeType, setCodeType] = useState<'BARCODE' | 'QR'>('BARCODE');
  const [barcode, setBarcode] = useState(generateEan13Barcode());
  const [category, setCategory] = useState<ProductItem['category']>('Food & Beverage');
  const [unit, setUnit] = useState('Unit');
  const [costPriceRwf, setCostPriceRwf] = useState(1000);
  const [sellingPriceRwf, setSellingPriceRwf] = useState(1400);
  const [initialStock, setInitialStock] = useState(40);
  const [createdToast, setCreatedToast] = useState<string | null>(null);

  const handleOpenModal = () => {
    setSku(`SKU-${1009 + products.length}`);
    setCodeType('BARCODE');
    setBarcode(generateEan13Barcode());
    setModalOpen(true);
  };

  const handleSwitchCodeType = (nextType: 'BARCODE' | 'QR') => {
    setCodeType(nextType);
    setBarcode(nextType === 'QR' ? generateQrCodePayload() : generateEan13Barcode());
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const created = registerProduct({
      name: name.trim(),
      sku: sku.trim(),
      barcode: barcode.trim(),
      codeType,
      category,
      unit: unit.trim() || 'Unit',
      costPriceRwf,
      sellingPriceRwf,
      initialStock,
      reorderLevel: 15,
    });
    setModalOpen(false);
    setName('');
    setCreatedToast(
      `Registered "${created.name}" with ${created.codeType === 'QR' ? 'QR Code' : 'Barcode'} (${created.barcode}) — ready to scan at POS!`,
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Products & Barcodes</h1>
          <p className="text-xs text-slate-500">
            Register products, generate EAN-13 barcodes or QR codes, and manage RWF pricing (FR-018–FR-026)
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
              <th className="py-3 pr-4">Generated / Assigned Code</th>
              <th className="py-3 pr-4">Category</th>
              <th className="py-3 pr-4">Stock</th>
              <th className="py-3 pr-4 text-right">Cost Price</th>
              <th className="py-3 text-right">Selling Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="py-3 pr-4">
                  <div className="font-semibold text-slate-900">{p.name}</div>
                  <div className="font-mono text-[11px] text-slate-400">{p.sku}</div>
                </td>
                <td className="py-3 pr-4">
                  <CodeBadge code={p.barcode} codeType={p.codeType ?? 'BARCODE'} />
                </td>
                <td className="py-3 pr-4 text-slate-600">{p.category}</td>
                <td className="py-3 pr-4 font-semibold text-slate-700">
                  {p.stock} {p.unit}
                </td>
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
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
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

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-600">Product Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nyabisindu Yoghurt (500ml)"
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
                <label className="text-xs font-semibold text-slate-600">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductItem['category'])}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                >
                  <option value="Food & Beverage">Food & Beverage</option>
                  <option value="Dairy">Dairy</option>
                  <option value="Grains & Staples">Grains & Staples</option>
                  <option value="Household">Household</option>
                  <option value="Personal Care">Personal Care</option>
                </select>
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

              <div>
                <label className="text-xs font-semibold text-slate-600">Unit</label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Initial Stock</label>
                <input
                  type="number"
                  min={0}
                  value={initialStock}
                  onChange={(e) => setInitialStock(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
              </div>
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
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Save Product & Code
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
