'use client';

import { Printer, Receipt } from 'lucide-react';
import { useStore } from '@/lib/store';

export default function CashierSalesPage() {
  const { movements } = useStore();
  const saleMovements = movements.filter((m) => m.type === 'SALE');

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-orange-600">
          <Receipt className="h-4 w-4" />
          <span>Cashier Shift & Receipt History</span>
        </div>
        <h1 className="mt-1 text-xl font-bold text-slate-900">
          My Shift & Receipts (Kigali City Branch · KGL-01)
        </h1>
        <p className="text-xs text-slate-500">
          View completed POS transactions and reprint customer receipts (FR-041, FR-042)
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="py-3 pr-4">Receipt Ref</th>
              <th className="py-3 pr-4">Time</th>
              <th className="py-3 pr-4">Product & Code</th>
              <th className="py-3 pr-4">Qty Sold</th>
              <th className="py-3 pr-4">Cashier</th>
              <th className="py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {saleMovements.map((m) => (
              <tr key={m.id}>
                <td className="py-3 pr-4 font-mono font-semibold text-slate-900">{m.reference}</td>
                <td className="py-3 pr-4 text-slate-500">{m.timestamp}</td>
                <td className="py-3 pr-4">
                  <div className="font-semibold text-slate-900">{m.productName}</div>
                  <div className="font-mono text-[11px] text-slate-400">{m.barcode}</div>
                </td>
                <td className="py-3 pr-4 font-semibold text-slate-700">
                  {Math.abs(m.quantityDelta)}
                </td>
                <td className="py-3 pr-4 text-slate-600">{m.performedBy}</td>
                <td className="py-3 text-right">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Printer className="h-3 w-3" /> Reprint
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
