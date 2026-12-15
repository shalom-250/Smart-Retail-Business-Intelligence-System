'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { DEMO_BRANCHES } from '@/lib/mock-data';

export default function AdminBranchesPage() {
  const [branches, setBranches] = useState(
    DEMO_BRANCHES.map((b) => ({ ...b, isActive: true })),
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [location, setLocation] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    setBranches((prev) => [
      {
        id: `br-${Date.now()}`,
        name: name.trim(),
        code: code.trim().toUpperCase(),
        location: location.trim() || 'Kigali, Rwanda',
        revenueRwf: 0,
        targetRwf: 10000000,
        ordersCount: 0,
        growthPct: 0,
        isActive: true,
      },
      ...prev,
    ]);
    setName('');
    setCode('');
    setLocation('');
    setModalOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Branches & Settings</h1>
          <p className="text-xs text-slate-500">
            Register and configure supermarket branches under your business (FR-013–FR-015)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Branch
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="py-3 pr-4">Branch Name</th>
              <th className="py-3 pr-4">Code</th>
              <th className="py-3 pr-4">Location</th>
              <th className="py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {branches.map((b) => (
              <tr key={b.id}>
                <td className="py-3 pr-4 font-semibold text-slate-900">{b.name}</td>
                <td className="py-3 pr-4 font-mono text-slate-500">{b.code}</td>
                <td className="py-3 pr-4 text-slate-600">{b.location}</td>
                <td className="py-3">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                    Active
                  </span>
                </td>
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
              <h3 className="text-base font-bold text-slate-900">Register Branch</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Branch Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rubavu Branch"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Branch Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. RUB-05"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Location</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Rubavu, Western Province"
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
                Save Branch
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
