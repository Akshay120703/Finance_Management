import React, { useEffect, useMemo, useState } from 'react';
import { STORES, getAll, addItem, updateItem, deleteItem } from '../../db/indexedDB';
import { exportToCsv } from '../../utils/csvExport';
import { Modal } from '../../components/common/Modal';

const CATEGORIES = [
  'Food',
  'Transport',
  'Rent',
  'Groceries',
  'Entertainment',
  'Shopping',
  'Utilities',
  'Health',
  'Other'
];

const PAYMENT_METHODS = ['Cash', 'Card', 'Bank Transfer', 'Wallet', 'Other'];

const emptyExpense = {
  amount: '',
  category: '',
  date: '',
  paymentMethod: '',
  notes: ''
};

export function ExpenseTracker({ openQuickAdd, onCloseQuickAdd }) {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState(emptyExpense);
  const [editingId, setEditingId] = useState(null);
  const [filterMonth, setFilterMonth] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const effectiveModalOpen = modalOpen || openQuickAdd;

  useEffect(() => {
    (async () => {
      const data = await getAll(STORES.EXPENSES);
      setExpenses(data);
    })();
  }, []);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => {
      const matchesCategory = filterCategory
        ? exp.category === filterCategory
        : true;
      const matchesMonth = filterMonth
        ? (exp.date || '').slice(0, 7) === filterMonth
        : true;
      return matchesCategory && matchesMonth;
    });
  }, [expenses, filterMonth, filterCategory]);

  const totalFiltered = filteredExpenses.reduce(
    (sum, e) => sum + Number(e.amount || 0),
    0
  );

  const handleSubmit = async e => {
    e.preventDefault();
    const payload = {
      ...form,
      amount: Number(form.amount || 0)
    };
    if (editingId) {
      const updated = await updateItem(STORES.EXPENSES, { ...payload, id: editingId });
      setExpenses(prev => prev.map(e => (e.id === editingId ? updated : e)));
    } else {
      const created = await addItem(STORES.EXPENSES, payload);
      setExpenses(prev => [...prev, created]);
    }
    setForm(emptyExpense);
    setEditingId(null);
    if (openQuickAdd && onCloseQuickAdd) onCloseQuickAdd();
    setModalOpen(false);
  };

  const handleEdit = expense => {
    setForm({
      amount: expense.amount ?? '',
      category: expense.category || '',
      date: expense.date || '',
      paymentMethod: expense.paymentMethod || '',
      notes: expense.notes || ''
    });
    setEditingId(expense.id);
    setModalOpen(true);
  };

  const handleDelete = async id => {
    await deleteItem(STORES.EXPENSES, id);
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const handleExport = () => {
    exportToCsv('expenses.csv', expenses);
  };

  const closeModal = () => {
    setModalOpen(false);
    if (openQuickAdd && onCloseQuickAdd) onCloseQuickAdd();
    setEditingId(null);
    setForm(emptyExpense);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Expense Tracker
          </h2>
          <p className="text-xs text-slate-500">
            Track and filter your daily spending by category and month.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center rounded-full bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-700"
          >
            Add Expense
          </button>
          <button
            onClick={handleExport}
            className="inline-flex items-center rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-2">
          <label className="text-slate-500">Month</label>
          <input
            type="month"
            value={filterMonth}
            onChange={e => setFilterMonth(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 shadow-sm focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-slate-500">Category</label>
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 shadow-sm focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="">All</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="ml-auto text-xs text-slate-500">
          Total:{' '}
          <span className="font-semibold text-slate-900 dark:text-slate-50">
            {totalFiltered.toLocaleString(undefined, {
              style: 'currency',
              currency: 'USD'
            })}
          </span>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto rounded-2xl border border-slate-200 bg-white text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <table className="min-w-full text-left">
          <thead className="sticky top-0 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 dark:bg-slate-900">
            <tr>
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2">Category</th>
              <th className="px-3 py-2">Payment</th>
              <th className="px-3 py-2 text-right">Amount</th>
              <th className="px-3 py-2">Notes</th>
              <th className="px-3 py-2 text-right"></th>
            </tr>
          </thead>
          <tbody>
            {filteredExpenses.map(exp => (
              <tr
                key={exp.id}
                className="border-t border-slate-100 hover:bg-slate-50/80 dark:border-slate-800 dark:hover:bg-slate-800"
              >
                <td className="px-3 py-2">{exp.date}</td>
                <td className="px-3 py-2">{exp.category}</td>
                <td className="px-3 py-2">{exp.paymentMethod}</td>
                <td className="px-3 py-2 text-right">
                  {Number(exp.amount || 0).toLocaleString(undefined, {
                    style: 'currency',
                    currency: 'USD'
                  })}
                </td>
                <td className="px-3 py-2 max-w-xs truncate">{exp.notes}</td>
                <td className="px-3 py-2 text-right">
                  <button
                    onClick={() => handleEdit(exp)}
                    className="mr-2 text-[11px] text-primary-600 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(exp.id)}
                    className="text-[11px] text-rose-500 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!filteredExpenses.length && (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-6 text-center text-slate-400"
                >
                  No expenses match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        title={editingId ? 'Edit Expense' : 'Add Expense'}
        open={effectiveModalOpen}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <input
            type="number"
            step="0.01"
            required
            placeholder="Amount"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            value={form.amount}
            onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
          />
          <select
            required
            value={form.category}
            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">Category</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="date"
            required
            value={form.date}
            onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
          />
          <select
            required
            value={form.paymentMethod}
            onChange={e =>
              setForm(f => ({ ...f, paymentMethod: e.target.value }))
            }
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">Payment Method</option>
            {PAYMENT_METHODS.map(p => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <textarea
            placeholder="Notes"
            className="sm:col-span-2 h-20 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            value={form.notes}
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
          />
          <div className="flex items-center gap-2 sm:col-span-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center rounded-full bg-primary-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-primary-700"
            >
              {editingId ? 'Update Expense' : 'Add Expense'}
            </button>
            <button
              type="button"
              onClick={closeModal}
              className="rounded-full border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

