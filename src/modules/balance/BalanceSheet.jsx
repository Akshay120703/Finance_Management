import React, { useEffect, useState } from 'react';
import { STORES, getAll, addItem, updateItem, deleteItem } from '../../db/indexedDB';
import { exportToCsv } from '../../utils/csvExport';

const emptyAsset = {
  name: '',
  category: '',
  value: '',
  notes: '',
  dateAdded: ''
};

const emptyLiability = {
  name: '',
  category: '',
  amount: '',
  interestRate: '',
  dueDate: '',
  notes: ''
};

export function BalanceSheet() {
  const [assets, setAssets] = useState([]);
  const [liabilities, setLiabilities] = useState([]);
  const [assetForm, setAssetForm] = useState(emptyAsset);
  const [liabilityForm, setLiabilityForm] = useState(emptyLiability);
  const [editingAssetId, setEditingAssetId] = useState(null);
  const [editingLiabilityId, setEditingLiabilityId] = useState(null);

  useEffect(() => {
    (async () => {
      const [a, l] = await Promise.all([
        getAll(STORES.ASSETS),
        getAll(STORES.LIABILITIES)
      ]);
      setAssets(a);
      setLiabilities(l);
    })();
  }, []);

  const totalAssets = assets.reduce((sum, a) => sum + Number(a.value || 0), 0);
  const totalLiabilities = liabilities.reduce(
    (sum, l) => sum + Number(l.amount || 0),
    0
  );
  const netWorth = totalAssets - totalLiabilities;

  const handleAssetSubmit = async e => {
    e.preventDefault();
    const payload = {
      ...assetForm,
      value: Number(assetForm.value || 0)
    };
    if (editingAssetId) {
      const updated = await updateItem(STORES.ASSETS, { ...payload, id: editingAssetId });
      setAssets(prev => prev.map(a => (a.id === editingAssetId ? updated : a)));
    } else {
      const created = await addItem(STORES.ASSETS, payload);
      setAssets(prev => [...prev, created]);
    }
    setAssetForm(emptyAsset);
    setEditingAssetId(null);
  };

  const handleLiabilitySubmit = async e => {
    e.preventDefault();
    const payload = {
      ...liabilityForm,
      amount: Number(liabilityForm.amount || 0),
      interestRate: Number(liabilityForm.interestRate || 0)
    };
    if (editingLiabilityId) {
      const updated = await updateItem(STORES.LIABILITIES, {
        ...payload,
        id: editingLiabilityId
      });
      setLiabilities(prev =>
        prev.map(l => (l.id === editingLiabilityId ? updated : l))
      );
    } else {
      const created = await addItem(STORES.LIABILITIES, payload);
      setLiabilities(prev => [...prev, created]);
    }
    setLiabilityForm(emptyLiability);
    setEditingLiabilityId(null);
  };

  const handleEditAsset = asset => {
    setAssetForm({
      name: asset.name || '',
      category: asset.category || '',
      value: asset.value ?? '',
      notes: asset.notes || '',
      dateAdded: asset.dateAdded || ''
    });
    setEditingAssetId(asset.id);
  };

  const handleEditLiability = liability => {
    setLiabilityForm({
      name: liability.name || '',
      category: liability.category || '',
      amount: liability.amount ?? '',
      interestRate: liability.interestRate ?? '',
      dueDate: liability.dueDate || '',
      notes: liability.notes || ''
    });
    setEditingLiabilityId(liability.id);
  };

  const handleDeleteAsset = async id => {
    await deleteItem(STORES.ASSETS, id);
    setAssets(prev => prev.filter(a => a.id !== id));
  };

  const handleDeleteLiability = async id => {
    await deleteItem(STORES.LIABILITIES, id);
    setLiabilities(prev => prev.filter(l => l.id !== id));
  };

  const handleExport = () => {
    const rows = [
      ...assets.map(a => ({ type: 'Asset', ...a })),
      ...liabilities.map(l => ({ type: 'Liability', ...l }))
    ];
    exportToCsv('balance-sheet.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Balance Sheet
          </h2>
          <p className="text-xs text-slate-500">
            Track your assets, liabilities, and net worth.
          </p>
        </div>
        <button
          onClick={handleExport}
          className="inline-flex items-center rounded-full bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
        >
          Export CSV
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">Total Assets</p>
          <p className="mt-2 text-xl font-semibold">
            {totalAssets.toLocaleString(undefined, {
              style: 'currency',
              currency: 'USD'
            })}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">Total Liabilities</p>
          <p className="mt-2 text-xl font-semibold">
            {totalLiabilities.toLocaleString(undefined, {
              style: 'currency',
              currency: 'USD'
            })}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">Net Worth</p>
          <p className="mt-2 text-xl font-semibold">
            {netWorth.toLocaleString(undefined, {
              style: 'currency',
              currency: 'USD'
            })}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Assets
          </h3>
          <form onSubmit={handleAssetSubmit} className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Name"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={assetForm.name}
              onChange={e => setAssetForm(f => ({ ...f, name: e.target.value }))}
            />
            <input
              placeholder="Category"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={assetForm.category}
              onChange={e => setAssetForm(f => ({ ...f, category: e.target.value }))}
            />
            <input
              type="number"
              step="0.01"
              required
              placeholder="Value"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={assetForm.value}
              onChange={e => setAssetForm(f => ({ ...f, value: e.target.value }))}
            />
            <input
              type="date"
              placeholder="Date Added"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={assetForm.dateAdded}
              onChange={e => setAssetForm(f => ({ ...f, dateAdded: e.target.value }))}
            />
            <textarea
              placeholder="Notes"
              className="sm:col-span-2 h-16 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={assetForm.notes}
              onChange={e => setAssetForm(f => ({ ...f, notes: e.target.value }))}
            />
            <div className="flex items-center gap-2 sm:col-span-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center rounded-full bg-primary-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-primary-700"
              >
                {editingAssetId ? 'Update Asset' : 'Add Asset'}
              </button>
              {editingAssetId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAssetId(null);
                    setAssetForm(emptyAsset);
                  }}
                  className="rounded-full border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="max-h-60 overflow-y-auto text-xs">
            <table className="min-w-full text-left">
              <thead className="sticky top-0 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 dark:bg-slate-900">
                <tr>
                  <th className="px-2 py-1">Name</th>
                  <th className="px-2 py-1">Category</th>
                  <th className="px-2 py-1 text-right">Value</th>
                  <th className="px-2 py-1"></th>
                </tr>
              </thead>
              <tbody>
                {assets.map(asset => (
                  <tr key={asset.id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="px-2 py-1">{asset.name}</td>
                    <td className="px-2 py-1">{asset.category}</td>
                    <td className="px-2 py-1 text-right">
                      {Number(asset.value || 0).toLocaleString(undefined, {
                        style: 'currency',
                        currency: 'USD'
                      })}
                    </td>
                    <td className="px-2 py-1 text-right">
                      <button
                        onClick={() => handleEditAsset(asset)}
                        className="mr-2 text-[11px] text-primary-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteAsset(asset.id)}
                        className="text-[11px] text-rose-500 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {!assets.length && (
                  <tr>
                    <td
                      className="px-2 py-4 text-center text-slate-400"
                      colSpan={4}
                    >
                      No assets yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Liabilities
          </h3>
          <form onSubmit={handleLiabilitySubmit} className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Name"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={liabilityForm.name}
              onChange={e => setLiabilityForm(f => ({ ...f, name: e.target.value }))}
            />
            <input
              placeholder="Category"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={liabilityForm.category}
              onChange={e => setLiabilityForm(f => ({ ...f, category: e.target.value }))}
            />
            <input
              type="number"
              step="0.01"
              required
              placeholder="Amount"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={liabilityForm.amount}
              onChange={e => setLiabilityForm(f => ({ ...f, amount: e.target.value }))}
            />
            <input
              type="number"
              step="0.01"
              placeholder="Interest Rate (%)"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={liabilityForm.interestRate}
              onChange={e =>
                setLiabilityForm(f => ({ ...f, interestRate: e.target.value }))
              }
            />
            <input
              type="date"
              placeholder="Due Date"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={liabilityForm.dueDate}
              onChange={e => setLiabilityForm(f => ({ ...f, dueDate: e.target.value }))}
            />
            <textarea
              placeholder="Notes"
              className="sm:col-span-2 h-16 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={liabilityForm.notes}
              onChange={e => setLiabilityForm(f => ({ ...f, notes: e.target.value }))}
            />
            <div className="flex items-center gap-2 sm:col-span-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center rounded-full bg-primary-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-primary-700"
              >
                {editingLiabilityId ? 'Update Liability' : 'Add Liability'}
              </button>
              {editingLiabilityId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingLiabilityId(null);
                    setLiabilityForm(emptyLiability);
                  }}
                  className="rounded-full border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="max-h-60 overflow-y-auto text-xs">
            <table className="min-w-full text-left">
              <thead className="sticky top-0 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 dark:bg-slate-900">
                <tr>
                  <th className="px-2 py-1">Name</th>
                  <th className="px-2 py-1">Category</th>
                  <th className="px-2 py-1 text-right">Amount</th>
                  <th className="px-2 py-1 text-right">Rate</th>
                  <th className="px-2 py-1"></th>
                </tr>
              </thead>
              <tbody>
                {liabilities.map(liability => (
                  <tr
                    key={liability.id}
                    className="border-t border-slate-100 dark:border-slate-800"
                  >
                    <td className="px-2 py-1">{liability.name}</td>
                    <td className="px-2 py-1">{liability.category}</td>
                    <td className="px-2 py-1 text-right">
                      {Number(liability.amount || 0).toLocaleString(undefined, {
                        style: 'currency',
                        currency: 'USD'
                      })}
                    </td>
                    <td className="px-2 py-1 text-right">
                      {liability.interestRate ? `${liability.interestRate}%` : '-'}
                    </td>
                    <td className="px-2 py-1 text-right">
                      <button
                        onClick={() => handleEditLiability(liability)}
                        className="mr-2 text-[11px] text-primary-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteLiability(liability.id)}
                        className="text-[11px] text-rose-500 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {!liabilities.length && (
                  <tr>
                    <td
                      className="px-2 py-4 text-center text-slate-400"
                      colSpan={5}
                    >
                      No liabilities yet.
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

