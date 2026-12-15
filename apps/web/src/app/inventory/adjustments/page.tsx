'use client';

import { useState } from 'react';
import { ArrowLeftRight, SlidersHorizontal, X } from 'lucide-react';
import { useRole } from '@/components/auth/RoleProvider';
import { DEMO_BRANCHES } from '@/lib/mock-data';
import { useStore } from '@/lib/store';

export default function InventoryAdjustmentsPage() {
  const { products, adjustProductStock } = useStore();
  const { roleDef } = useRole();

  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id ?? '');
  const [adjustDelta, setAdjustDelta] = useState(5);
  const [adjustReason, setAdjustReason] = useState('Physical stock count reconciliation');

  const [transferProductId, setTransferProductId] = useState(products[0]?.id ?? '');
  const [transferToBranch, setTransferToBranch] = useState(DEMO_BRANCHES[1].code);
  const [transferQty, setTransferQty] = useState(5);
  const [toast, setToast] = useState<string | null>(null);

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    adjustProductStock(
      selectedProductId,
      adjustDelta,
      adjustReason,
      `${roleDef.personaName} (${roleDef.shortTitle})`,
    );
    setToast(`Stock adjustment recorded (${adjustDelta >= 0 ? '+' : ''}${adjustDelta})`);
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    adjustProductStock(
      transferProductId,
      -transferQty,
      `Transfer to ${transferToBranch}`,
      `${roleDef.personaName} (${roleDef.shortTitle})`,
    );
    setToast(`Branch transfer dispatched: ${transferQty} units → ${transferToBranch}`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Adjustments & Branch Transfers</h1>
        <p className="text-xs text-slate-500">
          Submit physical stock count adjustments (BR-055) and initiate same-tenant branch transfers (BR-065)
        </p>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)}>
            <X className="h-4 w-4 text-emerald-600" />
          </button>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Stock Adjustment Form */}
        <form
          onSubmit={handleAdjust}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Request Stock Adjustment</h2>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Product</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Stock: {p.stock})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Quantity Change (+/-)</label>
            <input
              type="number"
              value={adjustDelta}
              onChange={(e) => setAdjustDelta(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Reason (BR-055)</label>
            <input
              type="text"
              required
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Submit Adjustment
          </button>
        </form>

        {/* Branch Transfer Form */}
        <form
          onSubmit={handleTransfer}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-sky-600" />
            <h2 className="text-base font-bold text-slate-900">Initiate Branch Transfer</h2>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Product</label>
            <select
              value={transferProductId}
              onChange={(e) => setTransferProductId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.branchCode} · {p.stock} available)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Destination Branch</label>
            <select
              value={transferToBranch}
              onChange={(e) => setTransferToBranch(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
            >
              {DEMO_BRANCHES.map((b) => (
                <option key={b.id} value={b.code}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Transfer Quantity</label>
            <input
              type="number"
              min={1}
              value={transferQty}
              onChange={(e) => setTransferQty(Number(e.target.value) || 1)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-sky-600 py-2.5 text-xs font-semibold text-white hover:bg-sky-700"
          >
            Dispatch Transfer
          </button>
        </form>
      </div>
    </div>
  );
}
