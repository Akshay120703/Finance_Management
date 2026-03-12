import React from 'react';
import { Sidebar } from './Sidebar';
import { DarkModeToggle } from './DarkModeToggle';

export function Layout({ currentView, onChangeView, darkMode, setDarkMode, children }) {
  return (
    <div className="flex h-full bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-50">
      <div className="hidden md:block">
        <Sidebar current={currentView} onChange={onChangeView} />
      </div>
      <div className="flex min-h-full flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 md:px-6">
          <div className="flex items-center gap-3 md:hidden">
            <select
              value={currentView}
              onChange={e => onChangeView(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="dashboard">Dashboard</option>
              <option value="balance">Balance Sheet</option>
              <option value="expenses">Expenses</option>
              <option value="income">Income</option>
              <option value="insights">Financial Insights</option>
              <option value="goals">Goals</option>
            </select>
            <span className="text-sm font-semibold">Finance Manager</span>
          </div>
          <div className="hidden md:block text-sm font-semibold capitalize">
            {currentView.replace('-', ' ')}
          </div>
          <div className="flex items-center gap-3">
            <DarkModeToggle enabled={darkMode} onToggle={setDarkMode} />
          </div>
        </header>
        <main className="app-scroll flex-1 overflow-y-auto bg-slate-50 p-4 dark:bg-slate-900 md:p-6">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

