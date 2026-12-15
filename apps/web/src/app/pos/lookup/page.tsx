'use client';

import { useState } from 'react';
import { Camera, ScanLine, Search } from 'lucide-react';
import { CodeBadge } from '@/components/common/CodeBadge';
import { CameraScannerModal } from '@/components/pos/CameraScannerModal';
import { ProductItem, formatRwf } from '@/lib/mock-data';
import { useStore } from '@/lib/store';

export default function PosPriceLookupPage() {
  const { products } = useStore();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ProductItem | null>(products[0] ?? null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const handleLookup = (raw: string) => {
    const q = raw.trim().toLowerCase();
    if (!q) return;
    const found = products.find(
      (p) =>
        p.barcode.toLowerCase() === q ||
        p.sku.toLowerCase() === q ||
        p.name.toLowerCase().includes(q),
    );
    setSelected(found ?? null);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-orange-600">
          <ScanLine className="h-4 w-4" />
          <span>Instant Price & Stock Lookup (FR-022, NFR-003)</span>
        </div>
        <h1 className="mt-1 text-xl font-bold text-slate-900">Price & Code Checker</h1>
        <p className="text-xs text-slate-500">
          Scan a Barcode or QR code with camera/USB scanner to check selling price and branch stock.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleLookup(query);
        }}
        className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <button
          type="button"
          onClick={() => setCameraOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          <Camera className="h-4 w-4" /> Open Camera
        </button>
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Scan or type barcode, QR code, SKU, or product name..."
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-orange-500 px-5 py-2 text-xs font-semibold text-white hover:bg-orange-600"
        >
          Check Price
        </button>
      </form>

      {selected ? (
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-1">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {selected.category} · {selected.sku}
            </span>
            <h2 className="text-xl font-bold text-slate-900">{selected.name}</h2>
            <div className="text-2xl font-extrabold text-orange-600">
              {formatRwf(selected.sellingPriceRwf)}
            </div>
            <div className="text-xs text-slate-500">
              Branch Stock ({selected.branchCode}):{' '}
              <strong className={selected.stock > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                {selected.stock} {selected.unit}
              </strong>
            </div>
          </div>
          <CodeBadge code={selected.barcode} codeType={selected.codeType ?? 'BARCODE'} />
        </div>
      ) : (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-xs font-medium text-rose-700">
          No matching product found. Try another barcode, QR code, or product name.
        </div>
      )}

      <CameraScannerModal
        open={cameraOpen}
        products={products}
        onClose={() => setCameraOpen(false)}
        onDetected={(code) => {
          setQuery(code);
          handleLookup(code);
        }}
      />
    </div>
  );
}
