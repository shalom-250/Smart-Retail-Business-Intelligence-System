'use client';

import { Activity } from 'lucide-react';
import { useStore } from '@/lib/store';

export default function InventoryMovementsPage() {
  const { movements } = useStore();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
          <Activity className="h-4 w-4" />
          <span>Immutable Inventory Ledger (FR-063, BR-052)</span>
        </div>
        <h1 className="mt-1 text-xl font-bold text-slate-900">Stock Activity Ledger</h1>
        <p className="text-xs text-slate-500">
          Complete history of POS sales deductions, approved stock adjustments, and branch transfers.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="py-3 pr-4">Time</th>
              <th className="py-3 pr-4">Type</th>
              <th className="py-3 pr-4">Product & Code</th>
              <th className="py-3 pr-4">Branch</th>
              <th className="py-3 pr-4">Qty Change</th>
              <th className="py-3 pr-4">Reference / Reason</th>
              <th className="py-3">Performed By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {movements.map((m) => (
              <tr key={m.id}>
                <td className="py-3 pr-4 text-slate-500">{m.timestamp}</td>
                <td className="py-3 pr-4">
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
                <td className="py-3 pr-4">
                  <div className="font-semibold text-slate-900">{m.productName}</div>
                  <div className="font-mono text-[11px] text-slate-400">{m.barcode}</div>
                </td>
                <td className="py-3 pr-4 font-mono text-slate-600">{m.branchCode}</td>
                <td
                  className={`py-3 pr-4 font-bold ${
                    m.quantityDelta < 0 ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                </td>
                <td className="py-3 pr-4 font-mono text-slate-600">{m.reference}</td>
                <td className="py-3 text-slate-600">{m.performedBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
