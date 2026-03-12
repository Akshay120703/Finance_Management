import React from 'react';

export function FloatingAddExpenseButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-6 right-6 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-primary-600 text-2xl font-bold text-white shadow-lg shadow-primary-600/40 transition hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 dark:bg-primary-500 dark:hover:bg-primary-400"
    >
      +
    </button>
  );
}

