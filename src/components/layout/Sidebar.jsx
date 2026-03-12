import React from 'react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'balance', label: 'Balance Sheet' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'income', label: 'Income' },
  { id: 'insights', label: 'Financial Insights' },
  { id: 'goals', label: 'Goals' }
];

export function Sidebar({ current, onChange }) {
  return (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white/80 px-4 py-6 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mb-8">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Finance Manager
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Personal finance dashboard
        </p>
      </div>
      <nav className="space-y-1 text-sm">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-medium transition ${
              current === item.id
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="mt-auto text-[10px] text-slate-400 dark:text-slate-500">
        Offline-ready • IndexedDB storage
      </div>
    </aside>
  );
}

