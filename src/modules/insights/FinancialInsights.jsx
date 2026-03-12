import React, { useMemo } from 'react';

function monthKey(dateStr) {
  if (!dateStr) return 'Unknown';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function FinancialInsights({ expenses, incomes }) {
  const {
    savingsRate,
    recurringExpenses,
    overspendingWarnings,
    healthScore,
    summaryText
  } = useMemo(() => {
    const totalIncome = incomes.reduce((sum, i) => sum + Number(i.amount || 0), 0);
    const totalExpenses = expenses.reduce(
      (sum, e) => sum + Number(e.amount || 0),
      0
    );
    const savingsRateVal =
      totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

    const monthlyCategorySpend = {};
    expenses.forEach(e => {
      const month = monthKey(e.date);
      const category = e.category || 'Uncategorized';
      const key = `${month}|${category}`;
      monthlyCategorySpend[key] = (monthlyCategorySpend[key] || 0) + Number(e.amount || 0);
    });

    const categoryMonthMap = {};
    Object.entries(monthlyCategorySpend).forEach(([key, amount]) => {
      const [month, category] = key.split('|');
      if (!categoryMonthMap[category]) categoryMonthMap[category] = {};
      categoryMonthMap[category][month] = amount;
    });

    const recurring = [];
    Object.entries(categoryMonthMap).forEach(([category, months]) => {
      const distinctMonths = Object.keys(months).filter(m => m !== 'Unknown');
      if (distinctMonths.length >= 3) {
        recurring.push({
          category,
          months: distinctMonths.length,
          average:
            distinctMonths.reduce((sum, m) => sum + months[m], 0) /
            (distinctMonths.length || 1)
        });
      }
    });

    const warnings = [];
    Object.entries(categoryMonthMap).forEach(([category, months]) => {
      const sortedMonths = Object.keys(months)
        .filter(m => m !== 'Unknown')
        .sort();
      for (let i = 1; i < sortedMonths.length; i += 1) {
        const prev = months[sortedMonths[i - 1]];
        const curr = months[sortedMonths[i]];
        if (prev > 0 && curr > prev * 1.3) {
          warnings.push({
            category,
            from: sortedMonths[i - 1],
            to: sortedMonths[i],
            change: ((curr - prev) / prev) * 100
          });
        }
      }
    });

    let score = 50;
    score += Math.max(-30, Math.min(30, savingsRateVal / 2));
    score -= Math.min(20, warnings.length * 5);
    score = Math.max(0, Math.min(100, score));

    let text = 'Your finances are stable. Keep tracking and optimizing.';
    if (score >= 80) {
      text =
        'Excellent savings behavior and controlled spending. Consider investing extra cash or accelerating your goals.';
    } else if (score >= 60) {
      text =
        'You are doing well overall. Try to trim recurring expenses and push your savings rate a bit higher.';
    } else if (score >= 40) {
      text =
        'Your savings rate is modest and some categories may be growing quickly. Review subscriptions and non-essential spending.';
    } else {
      text =
        'Warning: low savings and high spending growth in some categories. Consider a stricter budget and prioritizing essentials.';
    }

    return {
      savingsRate: savingsRateVal,
      recurringExpenses: recurring,
      overspendingWarnings: warnings,
      healthScore: score,
      summaryText: text
    };
  }, [expenses, incomes]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          Financial Insights
        </h2>
        <p className="text-xs text-slate-500">
          Discover trends in your spending, savings, and recurring expenses.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">
            Financial Health Score
          </p>
          <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">
            {healthScore.toFixed(0)}
            <span className="text-sm text-slate-500"> / 100</span>
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full ${
                healthScore >= 75
                  ? 'bg-emerald-500'
                  : healthScore >= 50
                  ? 'bg-primary-500'
                  : 'bg-amber-400'
              }`}
              style={{ width: `${healthScore}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">
            {summaryText}
          </p>
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-50">
              Savings Rate
            </p>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-50">
              {savingsRate.toFixed(1)}%
            </p>
          </div>
          <p className="text-[11px] text-slate-500">
            Savings rate is calculated as (income - expenses) / income.
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full ${
                savingsRate >= 20
                  ? 'bg-emerald-500'
                  : savingsRate >= 10
                  ? 'bg-primary-500'
                  : 'bg-amber-400'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, savingsRate))}%` }}
            />
          </div>
          <ul className="mt-3 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
            <li>• Aim for 20%+ to aggressively build wealth.</li>
            <li>• 10–20% is solid; keep growing it over time.</li>
            <li>• &lt;10% suggests revisiting your budget.</li>
          </ul>
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-50">
            Quick Actions
          </p>
          <ul className="mt-2 space-y-2 text-[11px] text-slate-600 dark:text-slate-300">
            <li>
              • Review categories flagged for month‑to‑month spikes and set soft
              limits.
            </li>
            <li>
              • For recurring expenses, consider downgrades, cancellations, or
              negotiated rates.
            </li>
            <li>• Redirect savings into your highest‑priority financial goals.</li>
          </ul>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Detected Recurring Expenses
          </h3>
          <p className="text-[11px] text-slate-500">
            Categories that appear in at least 3 different months.
          </p>
          <div className="mt-2 space-y-2">
            {recurringExpenses.map(rec => (
              <div
                key={rec.category}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-50">
                    {rec.category}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Appears in {rec.months} months • Avg{' '}
                    {rec.average.toLocaleString(undefined, {
                      style: 'currency',
                      currency: 'USD'
                    })}
                  </p>
                </div>
              </div>
            ))}
            {!recurringExpenses.length && (
              <p className="py-4 text-center text-slate-400">
                No recurring patterns detected yet.
              </p>
            )}
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Overspending Warnings
          </h3>
          <p className="text-[11px] text-slate-500">
            Categories where spending grew more than 30% month‑to‑month.
          </p>
          <div className="mt-2 space-y-2">
            {overspendingWarnings.map((w, idx) => (
              <div
                key={`${w.category}-${idx}`}
                className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-100"
              >
                <p className="text-xs font-semibold">{w.category}</p>
                <p className="text-[11px]">
                  {w.from} → {w.to}: +{w.change.toFixed(1)}% spend
                </p>
              </div>
            ))}
            {!overspendingWarnings.length && (
              <p className="py-4 text-center text-slate-400">
                No overspending spikes detected yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

