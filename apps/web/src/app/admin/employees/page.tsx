'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { DEMO_BRANCHES } from '@/lib/mock-data';

interface EmployeeRecord {
  id: string;
  fullName: string;
  email: string;
  role: string;
  branch: string;
  active: boolean;
}

const INITIAL_EMPLOYEES: EmployeeRecord[] = [
  {
    id: 'emp-1',
    fullName: 'Patrick Mugisha',
    email: 'patrick.m@kigalifresh.rw',
    role: 'BRANCH_MANAGER',
    branch: 'Kigali City Branch',
    active: true,
  },
  {
    id: 'emp-2',
    fullName: 'Aline Uwimana',
    email: 'aline.u@kigalifresh.rw',
    role: 'CASHIER',
    branch: 'Kigali City Branch',
    active: true,
  },
  {
    id: 'emp-3',
    fullName: 'Emmanuel Bizimana',
    email: 'emmanuel.b@kigalifresh.rw',
    role: 'INVENTORY_OFFICER',
    branch: 'Kigali City Branch',
    active: true,
  },
  {
    id: 'emp-4',
    fullName: 'Diane Ingabire',
    email: 'diane.i@kigalifresh.rw',
    role: 'PROCUREMENT_OFFICER',
    branch: 'Central Procurement',
    active: true,
  },
];

export default function AdminEmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeRecord[]>(INITIAL_EMPLOYEES);
  const [modalOpen, setModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('CASHIER');
  const [branch, setBranch] = useState(DEMO_BRANCHES[0].name);

  const toggleEmployee = (id: string) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, active: !e.active } : e)));
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setEmployees((prev) => [
      {
        id: `emp-${Date.now()}`,
        fullName: fullName.trim(),
        email: email.trim(),
        role,
        branch,
        active: true,
      },
      ...prev,
    ]);
    setFullName('');
    setEmail('');
    setModalOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Employees & Roles</h1>
          <p className="text-xs text-slate-500">
            Register staff accounts, assign RBAC roles, and manage branch access (FR-008, FR-009, FR-016)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Employee
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="py-3 pr-4">Employee</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Assigned Role</th>
              <th className="py-3 pr-4">Branch</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {employees.map((emp) => (
              <tr key={emp.id}>
                <td className="py-3 pr-4 font-semibold text-slate-900">{emp.fullName}</td>
                <td className="py-3 pr-4 text-slate-500">{emp.email}</td>
                <td className="py-3 pr-4 font-mono text-[11px] text-sky-700">{emp.role}</td>
                <td className="py-3 pr-4 text-slate-600">{emp.branch}</td>
                <td className="py-3 pr-4">
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      emp.active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {emp.active ? 'Active' : 'Deactivated'}
                  </span>
                </td>
                <td className="py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleEmployee(emp.id)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {emp.active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddEmployee}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Register Employee</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              >
                <option value="CASHIER">CASHIER</option>
                <option value="INVENTORY_OFFICER">INVENTORY_OFFICER</option>
                <option value="BRANCH_MANAGER">BRANCH_MANAGER</option>
                <option value="PROCUREMENT_OFFICER">PROCUREMENT_OFFICER</option>
                <option value="BUSINESS_ANALYST">BUSINESS_ANALYST</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Assigned Branch</label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              >
                {DEMO_BRANCHES.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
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
                Save Employee
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
