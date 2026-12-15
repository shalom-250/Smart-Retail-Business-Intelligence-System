'use client';

import { useState } from 'react';
import { Check, ClipboardCheck, X } from 'lucide-react';

interface PendingApproval {
  id: string;
  type: 'STOCK_ADJUSTMENT' | 'REFUND_REQUEST' | 'TRANSFER';
  requestedBy: string;
  summary: string;
  impact: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

const INITIAL_APPROVALS: PendingApproval[] = [
  {
    id: 'apr-1',
    type: 'STOCK_ADJUSTMENT',
    requestedBy: 'Emmanuel Bizimana (Inventory Officer)',
    summary: 'Inyange Fresh Milk (1L): -16 units (Physical stocktake variance)',
    impact: '-18,400 RWF cost value',
    status: 'PENDING',
  },
  {
    id: 'apr-2',
    type: 'REFUND_REQUEST',
    requestedBy: 'Aline Uwimana (Cashier)',
    summary: 'Receipt #SRB-56880: Damaged Basmati Rice (5Kg) bag return',
    impact: '10,500 RWF refund',
    status: 'PENDING',
  },
  {
    id: 'apr-3',
    type: 'TRANSFER',
    requestedBy: 'Emmanuel Bizimana (Inventory Officer)',
    summary: 'Transfer 20 units Inyange Water (500ml) → Remera Branch (REM-02)',
    impact: '20 units',
    status: 'PENDING',
  },
];

export default function BranchManagerApprovalsPage() {
  const [approvals, setApprovals] = useState<PendingApproval[]>(INITIAL_APPROVALS);

  const decide = (id: string, status: 'APPROVED' | 'REJECTED') => {
    setApprovals((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
          <ClipboardCheck className="h-4 w-4" />
          <span>Kigali City Branch (KGL-01)</span>
        </div>
        <h1 className="mt-1 text-xl font-bold text-slate-900">
          Branch Approvals Queue (BR-016)
        </h1>
        <p className="text-xs text-slate-500">
          Review and approve pending stock adjustments, branch transfers, and POS refund requests.
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {approvals.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800">
                  {item.type.replace('_', ' ')}
                </span>
                <span className="text-xs font-medium text-slate-500">{item.requestedBy}</span>
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900">{item.summary}</div>
              <div className="mt-0.5 text-xs text-slate-500">Impact: {item.impact}</div>
            </div>

            <div className="flex items-center gap-2">
              {item.status === 'PENDING' ? (
                <>
                  <button
                    type="button"
                    onClick={() => decide(item.id, 'APPROVED')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => decide(item.id, 'REJECTED')}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </>
              ) : (
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    item.status === 'APPROVED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {item.status}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
