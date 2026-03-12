import React, { useEffect, useState } from 'react';
import { STORES, getAll, addItem, updateItem, deleteItem } from '../../db/indexedDB';
import { exportToCsv } from '../../utils/csvExport';

const emptyIncome = {
  source: '',
  amount: '',
  date: '',
  type: '',
  notes: ''
};

const INCOME_TYPES = ['Salary', 'Bonus', 'Freelance', 'Investment', 'Other'];

export function IncomeTracker() {
  const [incomes, setIncomes] = useState([]);
  const [form, setForm] = useState(emptyIncome);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    (async () => {
      const data = await getAll(STORES.INCOMES);
      setIncomes(data);
    })();
  }, []);

  const totalIncome = incomes.reduce((sum, i) => sum + Number(i.amount || 0), 0);

  const handleSubmit = async e => {
    e.preventDefault();
    const payload = {
      ...form,
      amount: Number(form.amount || 0)
    };
    if (editingId) {
      const updated = await updateItem(STORES.INCOMES, { ...payload, id: editingId });
      setIncomes(prev => prev.map(i => (i.id === editingId ? updated : i)));
    } else {
      const created = await addItem(STORES.INCOMES, payload);
      setIncomes(prev => [...prev, created]);
    }
    setForm(emptyIncome);
    setEditingId(null);
  };

  const handleEdit = income => {
    setForm({
      source: income.source || '',
      amount: income.amount ?? '',
      date: income.date || '',
      type: income.type || '',
      notes: income.notes || ''
    });
    setEditingId(income.id);
  };

  const handleDelete = async id => {
    await deleteItem(STORES.INCOMES, id);
    setIncomes(prev => prev.filter(i => i.id !== id));
  };

  const handleExport = () => {
    exportToCsv('income.csv', incomes);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Income Tracker
          </h2>
          <p className="text-xs text-slate-500">
            Log all income sources and understand your earnings mix.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-1">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Add Income
          </h3>
          <form onSubmit={handleSubmit} className="grid gap-3">
            <input
              required
              placeholder="Source"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={form.source}
              onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
            />
            <input
              type="number"
              step="0.01"
              required
              placeholder="Amount"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
            />
            <input
              type="date"
              required
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={form.type}
              onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">Type</option>
              {INCOME_TYPES.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <textarea
              placeholder="Notes"
              className="h-20 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center rounded-full bg-primary-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-primary-700"
              >
                {editingId ? 'Update Income' : 'Add Income'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyIncome);
                  }}
                  className="rounded-full border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Income History
            </h3>
            <p className="text-xs text-slate-500">
              Total:{' '}
              <span className="font-semibold text-slate-900 dark:text-slate-50">
                {totalIncome.toLocaleString(undefined, {
                  style: 'currency',
                  currency: 'USD'
                })}
              </span>
            </p>
          </div>
          <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-100 dark:border-slate-800">
            <table className="min-w-full text-left">
              <thead className="sticky top-0 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 dark:bg-slate-900">
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Source</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-3 py-2">Notes</th>
                  <th className="px-3 py-2 text-right"></th>
                </tr>
              </thead>
              <tbody>
                {incomes.map(income => (
                  <tr
                    key={income.id}
                    className="border-t border-slate-100 hover:bg-slate-50/80 dark:border-slate-800 dark:hover:bg-slate-800"
                  >
                    <td className="px-3 py-2">{income.date}</td>
                    <td className="px-3 py-2">{income.source}</td>
                    <td className="px-3 py-2">{income.type}</td>
                    <td className="px-3 py-2 text-right">
                      {Number(income.amount || 0).toLocaleString(undefined, {
                        style: 'currency',
                        currency: 'USD'
                      })}
                    </td>
                    <td className="px-3 py-2 max-w-xs truncate">{income.notes}</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        onClick={() => handleEdit(income)}
                        className="mr-2 text-[11px] text-primary-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(income.id)}
                        className="text-[11px] text-rose-500 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {!incomes.length && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-3 py-6 text-center text-slate-400"
                    >
                      No income recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

