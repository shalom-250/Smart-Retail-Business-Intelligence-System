'use client';

import { useState } from 'react';
import { RotateCcw, ShieldAlert } from 'lucide-react';
import { formatRwf } from '@/lib/mock-data';
import { useStore } from '@/lib/store';

interface RefundRequest {
  id: string;
  receiptRef: string;
  productName: string;
  quantity: number;
  amountRwf: number;
  reason: string;
  status: 'PENDING_MANAGER_APPROVAL' | 'APPROVED';
}

const INITIAL_REFUNDS: RefundRequest[] = [
  {
    id: 'ref-1',
    receiptRef: '#SRB-56880',
    productName: 'Basmati Rice (5Kg)',
    quantity: 1,
    amountRwf: 10500,
    reason: 'Damaged packaging noticed at checkout',
    status: 'PENDING_MANAGER_APPROVAL',
  },
];

export default function PosReturnsPage() {
  const { products } = useStore();
  const [requests, setRequests] = useState<RefundRequest[]>(INITIAL_REFUNDS);
  const [receiptRef, setReceiptRef] = useState('#SRB-56889');
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find((p) => p.id === productId);
    if (!product || !reason.trim()) return;
    setRequests((prev) => [
      {
        id: `ref-${Date.now()}`,
        receiptRef: receiptRef.trim(),
        productName: product.name,
        quantity,
        amountRwf: product.sellingPriceRwf * quantity,
        reason: reason.trim(),
        status: 'PENDING_MANAGER_APPROVAL',
      },
      ...prev,
    ]);
    setReason('');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-orange-600">
            <RotateCcw className="h-4 w-4" />
            <span>Sales Returns & Refund Requests (FR-043, FR-044, BR-045)</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900">Returns & Refunds</h1>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
          <span>Refunds require Branch Manager approval (SRS 2.3.5, BR-046).</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5"
        >
          <h2 className="text-sm font-bold text-slate-900">Submit Return / Refund Request</h2>
          <div>
            <label className="text-xs font-semibold text-slate-600">
              Original Receipt Reference (BR-045)
            </label>
            <input
              type="text"
              required
              value={receiptRef}
              onChange={(e) => setReceiptRef(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Product</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatRwf(p.sellingPriceRwf)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Quantity</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 1)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Return Reason</label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Expired item or damaged seal"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-orange-500 py-2.5 text-xs font-bold text-white hover:bg-orange-600"
          >
            Submit for Manager Approval
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="text-sm font-bold text-slate-900">Submitted Refund Requests</h2>
          <div className="mt-4 space-y-3">
            {requests.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-xs"
              >
                <div>
                  <div className="font-mono font-bold text-slate-900">
                    {r.receiptRef} · {r.productName} (x{r.quantity})
                  </div>
                  <div className="mt-1 text-slate-500">{r.reason}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-900">{formatRwf(r.amountRwf)}</div>
                  <span className="mt-1 inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
                    {r.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
