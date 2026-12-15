'use client';

import { useState } from 'react';
import { CheckCircle2, Lock, Unlock, Wallet } from 'lucide-react';
import { formatRwf } from '@/lib/mock-data';
import { useStore } from '@/lib/store';

export default function CashierShiftPage() {
  const { movements, products } = useStore();
  const [shiftOpen, setShiftOpen] = useState(true);
  const [openingFloatRwf, setOpeningFloatRwf] = useState(50000);
  const [countedCashRwf, setCountedCashRwf] = useState(145000);
  const [closedMessage, setClosedMessage] = useState<string | null>(null);

  const saleMovements = movements.filter((m) => m.type === 'SALE');
  const salesTotalRwf = saleMovements.reduce((sum, m) => {
    const prod = products.find((p) => p.id === m.productId);
    return sum + (prod ? prod.sellingPriceRwf * Math.abs(m.quantityDelta) : 0);
  }, 0);

  const expectedDrawerRwf = openingFloatRwf + salesTotalRwf;
  const varianceRwf = countedCashRwf - expectedDrawerRwf;

  const handleCloseShift = (e: React.FormEvent) => {
    e.preventDefault();
    setShiftOpen(false);
    setClosedMessage(
      `Shift closed cleanly. Counted: ${formatRwf(countedCashRwf)} · Variance: ${formatRwf(varianceRwf)}.`,
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-orange-600">
            <Wallet className="h-4 w-4" />
            <span>Cashier Session Monitoring (FR-047)</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900">
            Cash Register & Shift Summary · KGL-01
          </h1>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            shiftOpen ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-700'
          }`}
        >
          {shiftOpen ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
          {shiftOpen ? 'Shift Active' : 'Shift Closed'}
        </span>
      </div>

      {closedMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{closedMessage}</span>
        </div>
      )}

      {/* Register KPIs */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">Opening Cash Float</div>
          <div className="mt-1 text-xl font-bold text-slate-900">{formatRwf(openingFloatRwf)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">Shift Sales Recorded</div>
          <div className="mt-1 text-xl font-bold text-orange-600">{formatRwf(salesTotalRwf)}</div>
          <div className="mt-1 text-[11px] text-slate-400">{saleMovements.length} line items</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">Expected Drawer Total</div>
          <div className="mt-1 text-xl font-bold text-slate-900">
            {formatRwf(expectedDrawerRwf)}
          </div>
        </div>
      </section>

      {/* Open / Close Shift Form */}
      <form
        onSubmit={handleCloseShift}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-base font-bold text-slate-900">End-of-Shift Cash Reconciliation</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-600">Opening Float (RWF)</label>
            <input
              type="number"
              min={0}
              disabled={!shiftOpen}
              value={openingFloatRwf}
              onChange={(e) => setOpeningFloatRwf(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">
              Actual Counted Cash in Drawer (RWF)
            </label>
            <input
              type="number"
              min={0}
              disabled={!shiftOpen}
              value={countedCashRwf}
              onChange={(e) => setCountedCashRwf(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none disabled:bg-slate-50"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-4 text-xs">
          <span className="text-slate-600">Calculated Cash Variance:</span>
          <span
            className={`text-sm font-bold ${
              varianceRwf === 0
                ? 'text-emerald-600'
                : varianceRwf < 0
                  ? 'text-rose-600'
                  : 'text-amber-600'
            }`}
          >
            {varianceRwf > 0 ? `+${formatRwf(varianceRwf)}` : formatRwf(varianceRwf)}
          </span>
        </div>

        <div className="flex justify-end gap-3">
          {!shiftOpen ? (
            <button
              type="button"
              onClick={() => {
                setShiftOpen(true);
                setClosedMessage(null);
              }}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Open New Shift
            </button>
          ) : (
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Close Shift & Submit Count
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
