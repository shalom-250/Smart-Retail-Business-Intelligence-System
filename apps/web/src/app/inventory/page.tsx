'use client';

import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CalendarClock,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useRole } from '@/components/auth/RoleProvider';
import { DEMO_BRANCHES, formatRwf } from '@/lib/mock-data';
import { useStore } from '@/lib/store';

function isExpiringSoon(expiryDate: string | null): boolean {
  if (!expiryDate) return false;
  const now = new Date('2026-12-12');
  const exp = new Date(expiryDate);
  const diffDays = (exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= 14;
}

export default function InventoryPage() {
  const { products, movements, adjustProductStock } = useStore();
  const { roleDef } = useRole();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [alertFilter, setAlertFilter] = useState('ALL');

  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id ?? '');
  const [adjustDelta, setAdjustDelta] = useState<number>(5);
  const [adjustReason, setAdjustReason] = useState('Physical stock count reconciliation');
  const [transferToBranch, setTransferToBranch] = useState(DEMO_BRANCHES[1].code);
  const [transferQty, setTransferQty] = useState<number>(5);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const q = query.toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q);
      const matchesCat = categoryFilter === 'ALL' || p.category === categoryFilter;
      const matchesAlert =
        alertFilter === 'ALL' ||
        (alertFilter === 'LOW' && p.stock > 0 && p.stock <= p.reorderLevel) ||
        (alertFilter === 'OUT' && p.stock === 0) ||
        (alertFilter === 'EXPIRING' && isExpiringSoon(p.expiryDate));
      return matchesQuery && matchesCat && matchesAlert;
    });
  }, [products, query, categoryFilter, alertFilter]);

  const handleApplyAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    adjustProductStock(
      selectedProductId,
      adjustDelta,
      adjustReason,
      `${roleDef.personaName} (${roleDef.shortTitle})`,
    );
    setAdjustModalOpen(false);
    setToastMsg(`Stock adjustment recorded (${adjustDelta >= 0 ? '+' : ''}${adjustDelta}) — Reason: ${adjustReason}`);
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    adjustProductStock(
      selectedProductId,
      -transferQty,
      `Transfer to ${transferToBranch}`,
      `${roleDef.personaName} (${roleDef.shortTitle})`,
    );
    setTransferModalOpen(false);
    setToastMsg(`Branch transfer initiated: ${transferQty} units → ${transferToBranch}`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Inventory <span className="text-sm font-normal text-slate-400">({filtered.length} products)</span>
          </h1>
          <p className="text-xs text-slate-500">
            Branch stock balances, ledger adjustments, inter-branch transfers, and expiry monitoring
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAdjustModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Stock Adjustment
          </button>
          <button
            type="button"
            onClick={() => setTransferModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Branch Transfer
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <span>{toastMsg}</span>
          <button type="button" onClick={() => setToastMsg(null)} className="text-emerald-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name, SKU, or barcode..."
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none"
        >
          <option value="ALL">Category: All</option>
          <option value="Dairy">Dairy</option>
          <option value="Grains & Staples">Grains & Staples</option>
          <option value="Food & Beverage">Food & Beverage</option>
          <option value="Household">Household</option>
          <option value="Personal Care">Personal Care</option>
        </select>

        <select
          aria-label="Filter by stock alert"
          value={alertFilter}
          onChange={(e) => setAlertFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none"
        >
          <option value="ALL">Stock Alert: All</option>
          <option value="LOW">Low Stock</option>
          <option value="OUT">Out of Stock</option>
          <option value="EXPIRING">Expiring Soon (≤14d)</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Item</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">SKU / Branch</th>
                <th className="px-4 py-3.5">Incoming</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Expiry</th>
                <th className="px-4 py-3.5 text-right">Unit Price</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((p) => {
                const expiring = isExpiringSoon(p.expiryDate);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">{p.name}</div>
                      <div className="font-mono text-[11px] text-slate-400">{p.barcode}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{p.category}</td>
                    <td className="px-4 py-3.5">
                      <div className="font-mono text-slate-700">{p.sku}</div>
                      <div className="text-[11px] text-slate-400">{p.branchCode}</div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">{p.incoming}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">{p.stock}</span>
                        {p.stock === 0 ? (
                          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
                            Out of stock
                          </span>
                        ) : p.stock <= p.reorderLevel ? (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-600">
                            Low stock
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            Healthy
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {p.expiryDate ? (
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            expiring ? 'text-rose-600' : 'text-slate-600'
                          }`}
                        >
                          {expiring && <CalendarClock className="h-3.5 w-3.5" />}
                          {p.expiryDate}
                        </span>
                      ) : (
                        <span className="text-slate-400">N/A</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                      {formatRwf(p.sellingPriceRwf)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProductId(p.id);
                          setAdjustModalOpen(true);
                        }}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Adjust
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Activity Ledger (POS Sales & Adjustments) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Stock Activity Ledger (POS Sales & Movements)
          </h2>
          <p className="text-xs text-slate-500">
            Every barcode scan completed at POS automatically logs stock leaving inventory with receipt reference
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="py-2.5 pr-4">Time</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4">Product & Barcode</th>
                <th className="py-2.5 pr-4">Qty Change</th>
                <th className="py-2.5 pr-4">Reference</th>
                <th className="py-2.5">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {movements.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 pr-4 text-slate-500">{m.timestamp}</td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        m.type === 'SALE'
                          ? 'bg-orange-50 text-orange-700'
                          : 'bg-sky-50 text-sky-700'
                      }`}
                    >
                      {m.type}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4">
                    <div className="font-semibold text-slate-900">{m.productName}</div>
                    <div className="font-mono text-[11px] text-slate-400">{m.barcode}</div>
                  </td>
                  <td
                    className={`py-2.5 pr-4 font-bold ${
                      m.quantityDelta < 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-slate-600">{m.reference}</td>
                  <td className="py-2.5 text-slate-600">{m.performedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {adjustModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleApplyAdjustment}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Request Stock Adjustment</h3>
              <button type="button" onClick={() => setAdjustModalOpen(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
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
                    {p.name} (Current: {p.stock})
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

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAdjustModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Submit Adjustment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Branch Transfer Modal */}
      {transferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleTransferSubmit}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Initiate Branch Transfer</h3>
              <button type="button" onClick={() => setTransferModalOpen(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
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

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTransferModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
              >
                Dispatch Transfer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
