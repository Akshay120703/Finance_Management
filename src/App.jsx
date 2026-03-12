import React, { useEffect, useState } from 'react';
import { Layout } from './components/layout/Layout';
import { useDarkMode } from './hooks/useDarkMode';
import { FloatingAddExpenseButton } from './components/layout/FloatingAddExpenseButton';
import { Dashboard } from './modules/dashboard/Dashboard';
import { BalanceSheet } from './modules/balance/BalanceSheet';
import { ExpenseTracker } from './modules/expenses/ExpenseTracker';
import { IncomeTracker } from './modules/income/IncomeTracker';
import { FinancialInsights } from './modules/insights/FinancialInsights';
import { GoalsTracker } from './modules/goals/GoalsTracker';
import { STORES, getAll } from './db/indexedDB';

export default function App() {
  const [darkMode, setDarkMode] = useDarkMode();
  const [view, setView] = useState('dashboard');
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [assets, setAssets] = useState([]);
  const [liabilities, setLiabilities] = useState([]);
  const [quickAddExpenseOpen, setQuickAddExpenseOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [e, i, a, l] = await Promise.all([
          getAll(STORES.EXPENSES),
          getAll(STORES.INCOMES),
          getAll(STORES.ASSETS),
          getAll(STORES.LIABILITIES)
        ]);
        setExpenses(e);
        setIncomes(i);
        setAssets(a);
        setLiabilities(l);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Failed to load initial data from IndexedDB', err);
      }
    })();
  }, []);

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return (
          <Dashboard
            expenses={expenses}
            incomes={incomes}
            assets={assets}
            liabilities={liabilities}
          />
        );
      case 'balance':
        return <BalanceSheet />;
      case 'expenses':
        return (
          <ExpenseTracker
            openQuickAdd={quickAddExpenseOpen}
            onCloseQuickAdd={() => setQuickAddExpenseOpen(false)}
          />
        );
      case 'income':
        return <IncomeTracker />;
      case 'insights':
        return <FinancialInsights expenses={expenses} incomes={incomes} />;
      case 'goals':
        return <GoalsTracker />;
      default:
        return null;
    }
  };

  return (
    <>
      <Layout
        currentView={view}
        onChangeView={setView}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      >
        {renderView()}
      </Layout>
      <FloatingAddExpenseButton onClick={() => {
        setView('expenses');
        setQuickAddExpenseOpen(true);
      }} />
    </>
  );
}

