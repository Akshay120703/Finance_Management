import React, { useEffect, useState } from 'react';
import { STORES, getAll, addItem, updateItem, deleteItem } from '../../db/indexedDB';

const emptyGoal = {
  name: '',
  targetAmount: '',
  currentAmount: '',
  dueDate: '',
  notes: ''
};

export function GoalsTracker() {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState(emptyGoal);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    (async () => {
      const data = await getAll(STORES.GOALS);
      setGoals(data);
    })();
  }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    const payload = {
      ...form,
      targetAmount: Number(form.targetAmount || 0),
      currentAmount: Number(form.currentAmount || 0)
    };
    if (editingId) {
      const updated = await updateItem(STORES.GOALS, { ...payload, id: editingId });
      setGoals(prev => prev.map(g => (g.id === editingId ? updated : g)));
    } else {
      const created = await addItem(STORES.GOALS, payload);
      setGoals(prev => [...prev, created]);
    }
    setForm(emptyGoal);
    setEditingId(null);
  };

  const handleEdit = goal => {
    setForm({
      name: goal.name || '',
      targetAmount: goal.targetAmount ?? '',
      currentAmount: goal.currentAmount ?? '',
      dueDate: goal.dueDate || '',
      notes: goal.notes || ''
    });
    setEditingId(goal.id);
  };

  const handleDelete = async id => {
    await deleteItem(STORES.GOALS, id);
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          Financial Goals
        </h2>
        <p className="text-xs text-slate-500">
          Define savings goals and track your progress over time.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-1">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            {editingId ? 'Edit Goal' : 'Add Goal'}
          </h3>
          <form onSubmit={handleSubmit} className="grid gap-3">
            <input
              required
              placeholder="Goal name"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
            <input
              type="number"
              step="0.01"
              required
              placeholder="Target amount"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={form.targetAmount}
              onChange={e => setForm(f => ({ ...f, targetAmount: e.target.value }))}
            />
            <input
              type="number"
              step="0.01"
              placeholder="Current saved"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              value={form.currentAmount}
              onChange={e => setForm(f => ({ ...f, currentAmount: e.target.value }))}
            />
            <input
              type="date"
              value={form.dueDate}
              onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs shadow-inner focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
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
                {editingId ? 'Update Goal' : 'Add Goal'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyGoal);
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
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Goals Overview
          </h3>
          <div className="space-y-3">
            {goals.map(goal => {
              const progress =
                goal.targetAmount > 0
                  ? Math.min(
                      100,
                      ((goal.currentAmount || 0) / goal.targetAmount) * 100
                    )
                  : 0;
              return (
                <div
                  key={goal.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-50">
                        {goal.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {goal.currentAmount.toLocaleString(undefined, {
                          style: 'currency',
                          currency: 'USD'
                        })}{' '}
                        /{' '}
                        {goal.targetAmount.toLocaleString(undefined, {
                          style: 'currency',
                          currency: 'USD'
                        })}
                      </p>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      {progress.toFixed(0)}%
                    </p>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full ${
                        progress >= 75
                          ? 'bg-emerald-500'
                          : progress >= 40
                          ? 'bg-primary-500'
                          : 'bg-amber-400'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-[11px] text-slate-500">
                      {goal.dueDate ? `Due ${goal.dueDate}` : 'No due date'}
                    </p>
                    <div className="space-x-2">
                      <button
                        onClick={() => handleEdit(goal)}
                        className="text-[11px] text-primary-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(goal.id)}
                        className="text-[11px] text-rose-500 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            {!goals.length && (
              <p className="py-6 text-center text-slate-400">
                No goals yet. Create one to get started.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

