'use client';

import { useState } from 'react';
import { Plus, Truck, X } from 'lucide-react';
import { DEMO_BRANCHES, DEMO_PRODUCTS, formatRwf } from '@/lib/mock-data';

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  branchName: string;
  productName: string;
  orderedQty: number;
  receivedQty: number;
  totalRwf: number;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'PARTIALLY_RECEIVED' | 'RECEIVED';
}

const INITIAL_POS: PurchaseOrder[] = [
  {
    id: 'po-1',
    poNumber: 'PO-2026-101',
    supplier: 'Inyange Industries Ltd',
    branchName: 'Kigali City Branch',
    productName: 'Inyange Fresh Milk (1L)',
    orderedQty: 120,
    receivedQty: 60,
    totalRwf: 138000,
    status: 'PARTIALLY_RECEIVED',
  },
  {
    id: 'po-2',
    poNumber: 'PO-2026-102',
    supplier: 'Bakhresa Grain Milling Rwanda',
    branchName: 'Huye Main Branch',
    productName: 'Azam Wheat Flour (2Kg)',
    orderedQty: 100,
    receivedQty: 0,
    totalRwf: 210000,
    status: 'APPROVED',
  },
  {
    id: 'po-3',
    poNumber: 'PO-2026-103',
    supplier: 'Rwanda Mountain Coffee Co.',
    branchName: 'Remera Branch',
    productName: 'Rwanda Arabica Coffee (250g)',
    orderedQty: 50,
    receivedQty: 0,
    totalRwf: 170000,
    status: 'DRAFT',
  },
];

export default function ProcurementPage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>(INITIAL_POS);
  const [modalOpen, setModalOpen] = useState(false);
  const [supplier, setSupplier] = useState('Inyange Industries Ltd');
  const [branchName, setBranchName] = useState(DEMO_BRANCHES[0].name);
  const [productId, setProductId] = useState(DEMO_PRODUCTS[0].id);
  const [qty, setQty] = useState(50);

  const handleCreatePo = (e: React.FormEvent) => {
    e.preventDefault();
    const product = DEMO_PRODUCTS.find((p) => p.id === productId) ?? DEMO_PRODUCTS[0];
    const nextPo: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: `PO-2026-${104 + orders.length}`,
      supplier,
      branchName,
      productName: product.name,
      orderedQty: qty,
      receivedQty: 0,
      totalRwf: product.costPriceRwf * qty,
      status: 'SUBMITTED',
    };
    setOrders((prev) => [nextPo, ...prev]);
    setModalOpen(false);
  };

  const submitPo = (id: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: 'SUBMITTED' } : o)));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <Truck className="h-4 w-4" />
            <span>Supplier & Procurement Management</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900">Purchase Orders & Suppliers</h1>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Create Purchase Order
        </button>
      </div>

      {/* Purchase Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">PO Number</th>
                <th className="px-4 py-3.5">Supplier</th>
                <th className="px-4 py-3.5">Destination Branch</th>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Ordered / Received</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Total Cost</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((po) => (
                <tr key={po.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-mono font-semibold text-slate-900">
                    {po.poNumber}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{po.supplier}</td>
                  <td className="px-4 py-3.5 text-slate-600">{po.branchName}</td>
                  <td className="px-4 py-3.5 font-medium text-slate-900">{po.productName}</td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {po.receivedQty} / {po.orderedQty}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                      {po.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                    {formatRwf(po.totalRwf)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {po.status === 'DRAFT' ? (
                      <button
                        type="button"
                        onClick={() => submitPo(po.id)}
                        className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        Submit PO
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">Tracked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create PO Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreatePo}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Create Purchase Order</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">Supplier</label>
              <select
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              >
                <option>Inyange Industries Ltd</option>
                <option>Bakhresa Grain Milling Rwanda</option>
                <option>Rwanda Mountain Coffee Co.</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">Destination Branch</label>
              <select
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              >
                {DEMO_BRANCHES.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">Product</label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              >
                {DEMO_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatRwf(p.costPriceRwf)} cost)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">Order Quantity</label>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value) || 1)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              />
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
                Submit Purchase Order
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
