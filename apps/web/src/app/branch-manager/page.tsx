'use client';

import { useState } from 'react';
import { Check, ClipboardCheck, ShieldAlert, Users, X } from 'lucide-react';
import { formatRwf } from '@/lib/mock-data';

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

export default function BranchManagerPage() {
  const [approvals, setApprovals] = useState<PendingApproval[]>(INITIAL_APPROVALS);

  const decide = (id: string, status: 'APPROVED' | 'REJECTED') => {
    setApprovals((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const pendingCount = approvals.filter((a) => a.status === 'PENDING').length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Branch Operations · Kigali City Branch (KGL-01)
        </h1>
        <p className="text-xs text-slate-500">
          Assigned branch monitoring, approval workflows, and branch staff oversight (SRS 2.3.4)
        </p>
      </div>

      {/* Branch KPIs */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">Branch Monthly Revenue</div>
          <div className="mt-1 text-xl font-bold text-slate-900">{formatRwf(18450000)}</div>
          <div className="mt-1 text-[11px] text-emerald-600">+16% vs last month</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">Branch Orders</div>
          <div className="mt-1 text-xl font-bold text-slate-900">4,820</div>
          <div className="mt-1 text-[11px] text-slate-400">KGL-01 POS Terminals</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">Pending Approvals</div>
          <div className="mt-1 text-xl font-bold text-amber-600">{pendingCount}</div>
          <div className="mt-1 text-[11px] text-slate-400">Requires manager decision</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">Branch Staff Active</div>
          <div className="mt-1 text-xl font-bold text-slate-900">6</div>
          <div className="mt-1 text-[11px] text-slate-400">4 Cashiers · 2 Inventory</div>
        </div>
      </section>

      {/* Approvals Queue */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-emerald-600" />
          <h2 className="text-base font-bold text-slate-900">
            Branch Approval Queue (BR-016 Separation of Duties)
          </h2>
        </div>

        <div className="mt-4 space-y-3">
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
      </section>

      {/* Branch Staff & Alerts */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-slate-600" />
            <h3 className="text-sm font-bold text-slate-900">Branch Staff (KGL-01)</h3>
          </div>
          <ul className="mt-3 space-y-2 text-xs text-slate-600">
            <li className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="font-semibold text-slate-900">Aline Uwimana</span>
              <span>Cashier · POS-01</span>
            </li>
            <li className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="font-semibold text-slate-900">Emmanuel Bizimana</span>
              <span>Inventory Officer · KGL-01</span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-500" />
            <h3 className="text-sm font-bold text-slate-900">Branch Operational Alerts</h3>
          </div>
          <p className="mt-3 text-xs text-slate-600">
            Inyange Fresh Milk (1L) is below reorder level (18 / 30 units) and expires on{' '}
            <strong>2026-12-18</strong>.
          </p>
        </div>
      </section>
    </div>
  );
}
