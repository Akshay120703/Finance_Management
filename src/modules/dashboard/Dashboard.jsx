import React, { useMemo } from 'react';
import { SummaryCard } from '../../components/common/SummaryCard';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  BarChart,
  Bar
} from 'recharts';

const COLORS = ['#6366f1', '#22c55e', '#f97316', '#0ea5e9', '#a855f7', '#e11d48'];

export function Dashboard({ expenses, incomes, assets, liabilities }) {
  const {
    totalIncome,
    totalExpenses,
    netWorth,
    savingsRate,
    expenseByCategory,
    netWorthTimeline,
    monthlyIncomeExpense
  } = useMemo(() => {
    const totalIncomeVal = incomes.reduce((sum, i) => sum + Number(i.amount || 0), 0);
    const totalExpensesVal = expenses.reduce(
      (sum, e) => sum + Number(e.amount || 0),
      0
    );
    const totalAssetsVal = assets.reduce((sum, a) => sum + Number(a.value || 0), 0);
    const totalLiabilitiesVal = liabilities.reduce(
      (sum, l) => sum + Number(l.amount || 0),
      0
    );
    const netWorthVal = totalAssetsVal - totalLiabilitiesVal;
    const savingsRateVal =
      totalIncomeVal > 0 ? ((totalIncomeVal - totalExpensesVal) / totalIncomeVal) * 100 : 0;

    const expenseCategoryMap = {};
    expenses.forEach(e => {
      if (!e.category) return;
      expenseCategoryMap[e.category] =
        (expenseCategoryMap[e.category] || 0) + Number(e.amount || 0);
    });
    const expenseByCategoryArr = Object.entries(expenseCategoryMap).map(
      ([name, value]) => ({ name, value })
    );

    const monthKey = dateStr => {
      if (!dateStr) return 'Unknown';
      const d = new Date(dateStr);
      if (Number.isNaN(d.getTime())) return 'Unknown';
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    };

    const monthlyIncome = {};
    incomes.forEach(i => {
      const key = monthKey(i.date);
      monthlyIncome[key] = (monthlyIncome[key] || 0) + Number(i.amount || 0);
    });

    const monthlyExpense = {};
    expenses.forEach(e => {
      const key = monthKey(e.date);
      monthlyExpense[key] = (monthlyExpense[key] || 0) + Number(e.amount || 0);
    });

    const allMonths = Array.from(
      new Set([...Object.keys(monthlyIncome), ...Object.keys(monthlyExpense)])
    ).sort();

    const monthlyIncomeExpenseArr = allMonths.map(m => ({
      month: m,
      income: monthlyIncome[m] || 0,
      expense: monthlyExpense[m] || 0
    }));

    let runningNetWorth = 0;
    const netWorthTimelineArr = allMonths.map(m => {
      runningNetWorth += (monthlyIncome[m] || 0) - (monthlyExpense[m] || 0);
      return {
        month: m,
        netWorth: runningNetWorth + netWorthVal
      };
    });

    return {
      totalIncome: totalIncomeVal,
      totalExpenses: totalExpensesVal,
      netWorth: netWorthVal,
      savingsRate: savingsRateVal,
      expenseByCategory: expenseByCategoryArr,
      netWorthTimeline: netWorthTimelineArr,
      monthlyIncomeExpense: monthlyIncomeExpenseArr
    };
  }, [expenses, incomes, assets, liabilities]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total Income"
          value={totalIncome.toLocaleString(undefined, {
            style: 'currency',
            currency: 'USD'
          })}
        />
        <SummaryCard
          label="Total Expenses"
          value={totalExpenses.toLocaleString(undefined, {
            style: 'currency',
            currency: 'USD'
          })}
        />
        <SummaryCard
          label="Net Worth"
          value={netWorth.toLocaleString(undefined, {
            style: 'currency',
            currency: 'USD'
          })}
          accent={netWorth >= 0 ? 'Positive' : 'Negative'}
        />
        <SummaryCard
          label="Savings Rate"
          value={`${savingsRate.toFixed(1)}%`}
          helper="(income - expenses) / income"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Expenses by Category
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={expenseByCategory}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {expenseByCategory.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Net Worth Over Time
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={netWorthTimeline}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="netWorth"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Monthly Income vs Expenses
          </h3>
        </div>
        <div className="h-72">
          <ResponsiveContainer>
            <BarChart data={monthlyIncomeExpense}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="income" fill="#22c55e" name="Income" />
              <Bar dataKey="expense" fill="#ef4444" name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

