'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface Supplier {
  id: string;
  name: string;
  phone: string;
  category: string;
  address: string;
}

const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-1',
    name: 'Inyange Industries Ltd',
    phone: '+250 788 301 100',
    category: 'Dairy & Water',
    address: 'Masaka, Kigali',
  },
  {
    id: 'sup-2',
    name: 'Bakhresa Grain Milling Rwanda',
    phone: '+250 788 412 200',
    category: 'Grains & Flour',
    address: 'Special Economic Zone, Kigali',
  },
  {
    id: 'sup-3',
    name: 'Rwanda Mountain Coffee Co.',
    phone: '+250 788 520 330',
    category: 'Beverages',
    address: 'Gikondo, Kigali',
  },
];

export default function AdminSuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('General Groceries');
  const [address, setAddress] = useState('Kigali, Rwanda');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSuppliers((prev) => [
      { id: `sup-${Date.now()}`, name: name.trim(), phone, category, address },
      ...prev,
    ]);
    setName('');
    setPhone('');
    setModalOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Suppliers Directory</h1>
          <p className="text-xs text-slate-500">
            Register and maintain approved supermarket suppliers (FR-064, FR-065)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Supplier
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="py-3 pr-4">Supplier Name</th>
              <th className="py-3 pr-4">Category</th>
              <th className="py-3 pr-4">Phone</th>
              <th className="py-3">Address</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {suppliers.map((s) => (
              <tr key={s.id}>
                <td className="py-3 pr-4 font-semibold text-slate-900">{s.name}</td>
                <td className="py-3 pr-4 text-slate-600">{s.category}</td>
                <td className="py-3 pr-4 text-slate-500">{s.phone}</td>
                <td className="py-3 text-slate-500">{s.address}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAdd}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Register Supplier</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Supplier Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Phone</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+250 788 ..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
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
                Save Supplier
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
