import React from 'react';

export function DarkModeToggle({ enabled, onToggle }) {
  return (
    <button
      type="button"
      onClick={() => onToggle(!enabled)}
      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
    >
      <span
        className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${
          enabled ? 'bg-slate-900 text-yellow-300' : 'bg-slate-100 text-slate-700'
        }`}
      >
        {enabled ? '☾' : '☀'}
      </span>
      <span>{enabled ? 'Dark' : 'Light'} mode</span>
    </button>
  );
}

