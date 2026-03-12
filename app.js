// ------------ Simple IndexedDB Helper ------------
const DB_NAME = 'finance_manager_plain_js_db';
const DB_VERSION = 1;
const STORES = {
  ASSETS: 'assets',
  LIABILITIES: 'liabilities',
  EXPENSES: 'expenses',
  INCOMES: 'incomes',
  GOALS: 'goals'
};

let _dbPromise = null;

function openDatabase() {
  if (_dbPromise) return _dbPromise;
  _dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = event => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORES.ASSETS)) {
        db.createObjectStore(STORES.ASSETS, { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(STORES.LIABILITIES)) {
        db.createObjectStore(STORES.LIABILITIES, { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(STORES.EXPENSES)) {
        db.createObjectStore(STORES.EXPENSES, { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(STORES.INCOMES)) {
        db.createObjectStore(STORES.INCOMES, { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(STORES.GOALS)) {
        db.createObjectStore(STORES.GOALS, { keyPath: 'id', autoIncrement: true });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return _dbPromise;
}

function dbGetAll(storeName) {
  return openDatabase().then(
    db =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      })
  );
}

function dbAdd(storeName, value) {
  return openDatabase().then(
    db =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = store.add(value);
        req.onsuccess = () => resolve({ ...value, id: req.result });
        req.onerror = () => reject(req.error);
      })
  );
}

function dbPut(storeName, value) {
  return openDatabase().then(
    db =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = store.put(value);
        req.onsuccess = () => resolve(value);
        req.onerror = () => reject(req.error);
      })
  );
}

function dbDelete(storeName, id) {
  return openDatabase().then(
    db =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      })
  );
}

// ------------ Utilities ------------
const CURRENCY = 'USD';

function formatMoney(value) {
  const num = Number(value || 0);
  return num.toLocaleString(undefined, { style: 'currency', currency: CURRENCY });
}

function monthKey(dateStr) {
  if (!dateStr) return 'Unknown';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function exportToCsv(filename, rows) {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map(row =>
      headers
        .map(h => {
          const raw = row[h] ?? '';
          const escaped = String(raw).replace(/"/g, '""');
          return /[",\n]/.test(escaped) ? `"${escaped}"` : escaped;
        })
        .join(',')
    )
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ------------ State ------------
const state = {
  assets: [],
  liabilities: [],
  expenses: [],
  incomes: [],
  goals: [],
  charts: {
    expenseCategory: null,
    netWorth: null,
    incomeExpense: null
  }
};

// ------------ Dark Mode ------------
const DARK_KEY = 'finance_plain_dark';

function initDarkMode() {
  const toggle = document.getElementById('dark-mode-toggle');
  const icon = document.getElementById('dark-toggle-icon');
  const label = document.getElementById('dark-toggle-label');

  function apply(enabled) {
    document.documentElement.dataset.theme = enabled ? 'dark' : 'light';
    icon.textContent = enabled ? '☾' : '☀';
    icon.style.background = enabled ? '#020617' : '#fbbf24';
    icon.style.color = enabled ? '#e5e7eb' : '#020617';
    label.textContent = enabled ? 'Dark' : 'Light';
  }

  let enabled = localStorage.getItem(DARK_KEY);
  if (enabled === null) {
    enabled =
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'true'
        : 'false';
  }
  enabled = enabled === 'true';
  apply(enabled);

  toggle.addEventListener('click', () => {
    enabled = !enabled;
    localStorage.setItem(DARK_KEY, String(enabled));
    apply(enabled);
  });
}

// ------------ Navigation ------------
function initNavigation() {
  const nav = document.getElementById('sidebar-nav');
  const mobileSelect = document.getElementById('mobile-view-select');
  const topbarTitle = document.getElementById('topbar-title');

  function setView(view) {
    document
      .querySelectorAll('.view')
      .forEach(v => v.classList.toggle('view-active', v.id === `view-${view}`));

    document
      .querySelectorAll('.nav-item')
      .forEach(btn =>
        btn.classList.toggle('nav-item-active', btn.dataset.view === view)
      );

    mobileSelect.value = view;
    topbarTitle.textContent = view.replace('-', ' ');
  }

  nav.addEventListener('click', e => {
    if (e.target.matches('.nav-item')) {
      setView(e.target.dataset.view);
    }
  });

  mobileSelect.addEventListener('change', e => {
    setView(e.target.value);
  });

  setView('dashboard');

  window._setView = setView;
}

// ------------ Rendering helpers ------------
function renderBalanceSheet() {
  const { assets, liabilities } = state;
  const totalAssets = assets.reduce((s, a) => s + Number(a.value || 0), 0);
  const totalLiabilities = liabilities.reduce((s, l) => s + Number(l.amount || 0), 0);
  const netWorth = totalAssets - totalLiabilities;

  document.getElementById('balance-total-assets').textContent = formatMoney(totalAssets);
  document.getElementById('balance-total-liabilities').textContent =
    formatMoney(totalLiabilities);
  document.getElementById('balance-net-worth').textContent = formatMoney(netWorth);

  const assetsTbody = document.getElementById('assets-tbody');
  assetsTbody.innerHTML = '';
  assets.forEach(asset => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${asset.name || ''}</td>
      <td>${asset.category || ''}</td>
      <td class="text-right">${formatMoney(asset.value)}</td>
      <td class="table-actions">
        <button data-id="${asset.id}" data-type="edit-asset">Edit</button>
        <button class="delete" data-id="${asset.id}" data-type="delete-asset">Delete</button>
      </td>
    `;
    assetsTbody.appendChild(tr);
  });

  const liabilitiesTbody = document.getElementById('liabilities-tbody');
  liabilitiesTbody.innerHTML = '';
  liabilities.forEach(liab => {
    tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${liab.name || ''}</td>
      <td>${liab.category || ''}</td>
      <td class="text-right">${formatMoney(liab.amount)}</td>
      <td class="text-right">${liab.interestRate ? `${liab.interestRate}%` : '-'}</td>
      <td class="table-actions">
        <button data-id="${liab.id}" data-type="edit-liability">Edit</button>
        <button class="delete" data-id="${liab.id}" data-type="delete-liability">Delete</button>
      </td>
    `;
    liabilitiesTbody.appendChild(tr);
  });
}

function renderIncome() {
  const { incomes } = state;
  const total = incomes.reduce((s, i) => s + Number(i.amount || 0), 0);
  document.getElementById('income-total').textContent = formatMoney(total);

  const tbody = document.getElementById('incomes-tbody');
  tbody.innerHTML = '';
  incomes.forEach(i => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${i.date || ''}</td>
      <td>${i.source || ''}</td>
      <td>${i.type || ''}</td>
      <td class="text-right">${formatMoney(i.amount)}</td>
      <td>${i.notes || ''}</td>
      <td class="table-actions">
        <button data-id="${i.id}" data-type="edit-income">Edit</button>
        <button class="delete" data-id="${i.id}" data-type="delete-income">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

const EXPENSE_CATEGORIES = [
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

function initExpenseSelects() {
  const catSelect = document.getElementById('expense-category');
  const filterCat = document.getElementById('expense-filter-category');
  const paySelect = document.getElementById('expense-payment');

  catSelect.innerHTML = '<option value="">Category</option>';
  EXPENSE_CATEGORIES.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    catSelect.appendChild(opt);
  });

  EXPENSE_CATEGORIES.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    filterCat.appendChild(opt);
  });

  paySelect.innerHTML = '<option value="">Payment method</option>';
  PAYMENT_METHODS.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p;
    opt.textContent = p;
    paySelect.appendChild(opt);
  });
}

function renderExpenses() {
  const { expenses } = state;
  const filterMonth = document.getElementById('expense-filter-month').value;
  const filterCat = document.getElementById('expense-filter-category').value;

  const filtered = expenses.filter(e => {
    const matchesCat = filterCat ? e.category === filterCat : true;
    const matchesMonth = filterMonth ? (e.date || '').slice(0, 7) === filterMonth : true;
    return matchesCat && matchesMonth;
  });

  const total = filtered.reduce((s, e) => s + Number(e.amount || 0), 0);
  document.getElementById('expense-filter-total').textContent = formatMoney(total);

  const tbody = document.getElementById('expenses-tbody');
  tbody.innerHTML = '';
  filtered.forEach(e => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${e.date || ''}</td>
      <td>${e.category || ''}</td>
      <td>${e.paymentMethod || ''}</td>
      <td class="text-right">${formatMoney(e.amount)}</td>
      <td>${e.notes || ''}</td>
      <td class="table-actions">
        <button data-id="${e.id}" data-type="edit-expense">Edit</button>
        <button class="delete" data-id="${e.id}" data-type="delete-expense">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderGoals() {
  const { goals } = state;
  const root = document.getElementById('goals-list');
  root.innerHTML = '';

  if (!goals.length) {
    const p = document.createElement('p');
    p.textContent = 'No goals yet. Add one on the left.';
    p.style.fontSize = '12px';
    p.style.color = 'var(--text-muted)';
    root.appendChild(p);
    return;
  }

  goals.forEach(goal => {
    const progress =
      goal.targetAmount > 0
        ? Math.min(100, ((goal.currentAmount || 0) / goal.targetAmount) * 100)
        : 0;

    const item = document.createElement('div');
    item.className = 'goal-item';
    item.innerHTML = `
      <div class="goal-header">
        <div class="goal-name">${goal.name || ''}</div>
        <div class="goal-percent">${progress.toFixed(0)}%</div>
      </div>
      <div class="goal-amounts">
        ${formatMoney(goal.currentAmount || 0)} / ${formatMoney(goal.targetAmount || 0)}
      </div>
      <div class="progress-bar" style="margin-top:6px;">
        <div class="progress-inner" style="width:${progress}%;"></div>
      </div>
      <div class="goal-footer">
        <span>${goal.dueDate ? `Due ${goal.dueDate}` : 'No due date'}</span>
        <div class="goal-actions">
          <button class="edit" data-id="${goal.id}" data-type="edit-goal">Edit</button>
          <button class="delete" data-id="${goal.id}" data-type="delete-goal">Delete</button>
        </div>
      </div>
    `;
    root.appendChild(item);
  });
}

function renderDashboardAndCharts() {
  const { expenses, incomes, assets, liabilities } = state;
  const totalIncome = incomes.reduce((s, i) => s + Number(i.amount || 0), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const totalAssets = assets.reduce((s, a) => s + Number(a.value || 0), 0);
  const totalLiabilities = liabilities.reduce((s, l) => s + Number(l.amount || 0), 0);
  const netWorth = totalAssets - totalLiabilities;
  const savingsRate =
    totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  document.getElementById('dash-total-income').textContent = formatMoney(totalIncome);
  document.getElementById('dash-total-expenses').textContent = formatMoney(totalExpenses);
  document.getElementById('dash-net-worth').textContent = formatMoney(netWorth);
  document.getElementById('dash-savings-rate').textContent = `${savingsRate.toFixed(1)}%`;

  const categoryMap = {};
  expenses.forEach(e => {
    if (!e.category) return;
    categoryMap[e.category] =
      (categoryMap[e.category] || 0) + Number(e.amount || 0);
  });
  const catLabels = Object.keys(categoryMap);
  const catData = Object.values(categoryMap);

  const monthlyIncome = {};
  const monthlyExpense = {};
  incomes.forEach(i => {
    const k = monthKey(i.date);
    monthlyIncome[k] = (monthlyIncome[k] || 0) + Number(i.amount || 0);
  });
  expenses.forEach(e => {
    const k = monthKey(e.date);
    monthlyExpense[k] = (monthlyExpense[k] || 0) + Number(e.amount || 0);
  });
  const allMonths = Array.from(
    new Set([...Object.keys(monthlyIncome), ...Object.keys(monthlyExpense)])
  ).sort();
  const incomeData = allMonths.map(m => monthlyIncome[m] || 0);
  const expenseData = allMonths.map(m => monthlyExpense[m] || 0);

  const netWorthData = [];
  let runningNW = netWorth;
  allMonths.forEach(m => {
    runningNW += (monthlyIncome[m] || 0) - (monthlyExpense[m] || 0);
    netWorthData.push(runningNW);
  });

  if (state.charts.expenseCategory) state.charts.expenseCategory.destroy();
  if (state.charts.netWorth) state.charts.netWorth.destroy();
  if (state.charts.incomeExpense) state.charts.incomeExpense.destroy();

  const pieCtx = document.getElementById('chart-expense-category').getContext('2d');
  state.charts.expenseCategory = new Chart(pieCtx, {
    type: 'pie',
    data: {
      labels: catLabels,
      datasets: [
        {
          data: catData,
          backgroundColor: [
            '#6366f1',
            '#22c55e',
            '#f97316',
            '#0ea5e9',
            '#a855f7',
            '#e11d48'
          ]
        }
      ]
    },
    options: {
      plugins: {
        legend: { labels: { color: '#e5e7eb', font: { size: 10 } } }
      }
    }
  });

  const nwCtx = document.getElementById('chart-net-worth').getContext('2d');
  state.charts.netWorth = new Chart(nwCtx, {
    type: 'line',
    data: {
      labels: allMonths,
      datasets: [
        {
          label: 'Net Worth',
          data: netWorthData,
          borderColor: '#6366f1',
          tension: 0.3
        }
      ]
    },
    options: {
      scales: {
        x: { ticks: { color: '#9ca3af', maxRotation: 0 } },
        y: { ticks: { color: '#9ca3af' } }
      },
      plugins: {
        legend: { labels: { color: '#e5e7eb', font: { size: 10 } } }
      }
    }
  });

  const ieCtx = document.getElementById('chart-income-expense').getContext('2d');
  state.charts.incomeExpense = new Chart(ieCtx, {
    type: 'bar',
    data: {
      labels: allMonths,
      datasets: [
        {
          label: 'Income',
          data: incomeData,
          backgroundColor: '#22c55e'
        },
        {
          label: 'Expenses',
          data: expenseData,
          backgroundColor: '#ef4444'
        }
      ]
    },
    options: {
      scales: {
        x: { stacked: false, ticks: { color: '#9ca3af' } },
        y: { ticks: { color: '#9ca3af' } }
      },
      plugins: {
        legend: { labels: { color: '#e5e7eb', font: { size: 10 } } }
      }
    }
  });
}

function renderInsights() {
  const { expenses, incomes } = state;
  const totalIncome = incomes.reduce((s, i) => s + Number(i.amount || 0), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const savingsRate =
    totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;
  const savingsClamped = Math.max(0, Math.min(100, savingsRate));

  const monthlyCategorySpend = {};
  expenses.forEach(e => {
    const m = monthKey(e.date);
    const cat = e.category || 'Uncategorized';
    const k = `${m}|${cat}`;
    monthlyCategorySpend[k] = (monthlyCategorySpend[k] || 0) + Number(e.amount || 0);
  });

  const categoryMonthMap = {};
  Object.entries(monthlyCategorySpend).forEach(([k, amount]) => {
    const [m, c] = k.split('|');
    if (!categoryMonthMap[c]) categoryMonthMap[c] = {};
    categoryMonthMap[c][m] = amount;
  });

  const recurring = [];
  const warnings = [];

  Object.entries(categoryMonthMap).forEach(([cat, months]) => {
    const monthKeys = Object.keys(months).filter(m => m !== 'Unknown').sort();
    if (monthKeys.length >= 3) {
      const avg =
        monthKeys.reduce((s, m) => s + months[m], 0) / (monthKeys.length || 1);
      recurring.push({ category: cat, months: monthKeys.length, avg });
    }

    for (let i = 1; i < monthKeys.length; i += 1) {
      const prev = months[monthKeys[i - 1]];
      const curr = months[monthKeys[i]];
      if (prev > 0 && curr > prev * 1.3) {
        warnings.push({
          category: cat,
          from: monthKeys[i - 1],
          to: monthKeys[i],
          change: ((curr - prev) / prev) * 100
        });
      }
    }
  });

  let score = 50;
  score += Math.max(-30, Math.min(30, savingsRate / 2));
  score -= Math.min(20, warnings.length * 5);
  score = Math.max(0, Math.min(100, score));

  const healthScoreEl = document.getElementById('insights-health-score');
  const healthProgress = document.getElementById('insights-health-progress');
  const healthText = document.getElementById('insights-health-text');
  const savingsRateEl = document.getElementById('insights-savings-rate');
  const savingsProgress = document.getElementById('insights-savings-progress');
  const recurringList = document.getElementById('insights-recurring-list');
  const warningList = document.getElementById('insights-warning-list');

  healthScoreEl.textContent = `${score.toFixed(0)} / 100`;
  healthProgress.style.width = `${score}%`;

  let summary =
    'Your finances are stable. Keep tracking and optimizing as you go.';
  if (score >= 80) {
    summary =
      'Excellent savings behavior and controlled spending. Consider investing more or accelerating your financial goals.';
  } else if (score >= 60) {
    summary =
      'You are doing well overall. Try to trim recurring expenses and nudge your savings rate higher.';
  } else if (score >= 40) {
    summary =
      'Savings are modest and some categories may be growing quickly. Review subscriptions and non‑essentials.';
  } else {
    summary =
      'Warning: low savings rate and strong spending growth in some categories. Consider a stricter budget and prioritizing essentials.';
  }
  healthText.textContent = summary;

  savingsRateEl.textContent = `${savingsRate.toFixed(1)}%`;
  savingsProgress.style.width = `${savingsClamped}%`;

  recurringList.innerHTML = '';
  if (!recurring.length) {
    const li = document.createElement('li');
    li.textContent = 'No recurring patterns detected yet.';
    recurringList.appendChild(li);
  } else {
    recurring.forEach(r => {
      const li = document.createElement('li');
      li.textContent = `${r.category} • ${r.months} months • avg ${formatMoney(
        r.avg
      )}`;
      recurringList.appendChild(li);
    });
  }

  warningList.innerHTML = '';
  if (!warnings.length) {
    const li = document.createElement('li');
    li.textContent = 'No overspending spikes detected yet.';
    warningList.appendChild(li);
  } else {
    warnings.forEach(w => {
      const li = document.createElement('li');
      li.textContent = `${w.category}: ${w.from} → ${w.to} (+${w.change.toFixed(
        1
      )}%)`;
      warningList.appendChild(li);
    });
  }
}

// ------------ Form / CRUD wiring ------------
function initBalanceForms() {
  const assetForm = document.getElementById('asset-form');
  const assetId = document.getElementById('asset-id');
  const assetName = document.getElementById('asset-name');
  const assetCategory = document.getElementById('asset-category');
  const assetValue = document.getElementById('asset-value');
  const assetDate = document.getElementById('asset-date');
  const assetNotes = document.getElementById('asset-notes');
  const assetSubmitBtn = document.getElementById('asset-submit-btn');
  const assetCancelBtn = document.getElementById('asset-cancel-btn');

  assetForm.addEventListener('submit', async e => {
    e.preventDefault();
    const payload = {
      name: assetName.value.trim(),
      category: assetCategory.value.trim(),
      value: Number(assetValue.value || 0),
      dateAdded: assetDate.value || null,
      notes: assetNotes.value.trim()
    };
    if (assetId.value) {
      payload.id = Number(assetId.value);
      await dbPut(STORES.ASSETS, payload);
    } else {
      await dbAdd(STORES.ASSETS, payload);
    }
    state.assets = await dbGetAll(STORES.ASSETS);
    assetForm.reset();
    assetId.value = '';
    assetSubmitBtn.textContent = 'Add Asset';
    renderBalanceSheet();
    renderDashboardAndCharts();
  });

  assetCancelBtn.addEventListener('click', () => {
    assetForm.reset();
    assetId.value = '';
    assetSubmitBtn.textContent = 'Add Asset';
  });

  document.getElementById('assets-tbody').addEventListener('click', async e => {
    const type = e.target.dataset.type;
    if (!type) return;
    const id = Number(e.target.dataset.id);
    if (type === 'edit-asset') {
      const asset = state.assets.find(a => a.id === id);
      if (!asset) return;
      assetId.value = asset.id;
      assetName.value = asset.name || '';
      assetCategory.value = asset.category || '';
      assetValue.value = asset.value ?? '';
      assetDate.value = asset.dateAdded || '';
      assetNotes.value = asset.notes || '';
      assetSubmitBtn.textContent = 'Update Asset';
    } else if (type === 'delete-asset') {
      await dbDelete(STORES.ASSETS, id);
      state.assets = await dbGetAll(STORES.ASSETS);
      renderBalanceSheet();
      renderDashboardAndCharts();
    }
  });

  const liabForm = document.getElementById('liability-form');
  const liabId = document.getElementById('liability-id');
  const liabName = document.getElementById('liability-name');
  const liabCat = document.getElementById('liability-category');
  const liabAmount = document.getElementById('liability-amount');
  const liabRate = document.getElementById('liability-rate');
  const liabDue = document.getElementById('liability-due');
  const liabNotes = document.getElementById('liability-notes');
  const liabSubmitBtn = document.getElementById('liability-submit-btn');
  const liabCancelBtn = document.getElementById('liability-cancel-btn');

  liabForm.addEventListener('submit', async e => {
    e.preventDefault();
    const payload = {
      name: liabName.value.trim(),
      category: liabCat.value.trim(),
      amount: Number(liabAmount.value || 0),
      interestRate: Number(liabRate.value || 0),
      dueDate: liabDue.value || null,
      notes: liabNotes.value.trim()
    };
    if (liabId.value) {
      payload.id = Number(liabId.value);
      await dbPut(STORES.LIABILITIES, payload);
    } else {
      await dbAdd(STORES.LIABILITIES, payload);
    }
    state.liabilities = await dbGetAll(STORES.LIABILITIES);
    liabForm.reset();
    liabId.value = '';
    liabSubmitBtn.textContent = 'Add Liability';
    renderBalanceSheet();
    renderDashboardAndCharts();
  });

  liabCancelBtn.addEventListener('click', () => {
    liabForm.reset();
    liabId.value = '';
    liabSubmitBtn.textContent = 'Add Liability';
  });

  document.getElementById('liabilities-tbody').addEventListener('click', async e => {
    const type = e.target.dataset.type;
    if (!type) return;
    const id = Number(e.target.dataset.id);
    if (type === 'edit-liability') {
      const liab = state.liabilities.find(l => l.id === id);
      if (!liab) return;
      liabId.value = liab.id;
      liabName.value = liab.name || '';
      liabCat.value = liab.category || '';
      liabAmount.value = liab.amount ?? '';
      liabRate.value = liab.interestRate ?? '';
      liabDue.value = liab.dueDate || '';
      liabNotes.value = liab.notes || '';
      liabSubmitBtn.textContent = 'Update Liability';
    } else if (type === 'delete-liability') {
      await dbDelete(STORES.LIABILITIES, id);
      state.liabilities = await dbGetAll(STORES.LIABILITIES);
      renderBalanceSheet();
      renderDashboardAndCharts();
    }
  });

  document.getElementById('export-balance-csv').addEventListener('click', () => {
    const rows = [
      ...state.assets.map(a => ({ type: 'Asset', ...a })),
      ...state.liabilities.map(l => ({ type: 'Liability', ...l }))
    ];
    if (!rows.length) return;
    exportToCsv('balance-sheet.csv', rows);
  });
}

function openExpenseModal(isEdit) {
  const modal = document.getElementById('expense-modal');
  const title = document.getElementById('expense-modal-title');
  title.textContent = isEdit ? 'Edit Expense' : 'Add Expense';
  modal.classList.add('active');
}

function closeExpenseModal() {
  const modal = document.getElementById('expense-modal');
  modal.classList.remove('active');
  document.getElementById('expense-form').reset();
  document.getElementById('expense-id').value = '';
  document.getElementById('expense-submit-btn').textContent = 'Add Expense';
}

function initExpenseModule() {
  initExpenseSelects();

  const filterMonth = document.getElementById('expense-filter-month');
  const filterCat = document.getElementById('expense-filter-category');

  filterMonth.addEventListener('change', renderExpenses);
  filterCat.addEventListener('change', renderExpenses);

  const openBtn = document.getElementById('open-expense-modal');
  const modalClose = document.getElementById('expense-modal-close');
  const cancelBtn = document.getElementById('expense-cancel-btn');
  const fab = document.getElementById('floating-add-expense');

  openBtn.addEventListener('click', () => openExpenseModal(false));
  modalClose.addEventListener('click', closeExpenseModal);
  cancelBtn.addEventListener('click', closeExpenseModal);

  fab.addEventListener('click', () => {
    window._setView && window._setView('expenses');
    openExpenseModal(false);
  });

  const expenseForm = document.getElementById('expense-form');
  const expenseId = document.getElementById('expense-id');
  const amount = document.getElementById('expense-amount');
  const category = document.getElementById('expense-category');
  const date = document.getElementById('expense-date');
  const payment = document.getElementById('expense-payment');
  const notes = document.getElementById('expense-notes');
  const submitBtn = document.getElementById('expense-submit-btn');

  expenseForm.addEventListener('submit', async e => {
    e.preventDefault();
    const payload = {
      amount: Number(amount.value || 0),
      category: category.value,
      date: date.value,
      paymentMethod: payment.value,
      notes: notes.value.trim()
    };
    if (expenseId.value) {
      payload.id = Number(expenseId.value);
      await dbPut(STORES.EXPENSES, payload);
    } else {
      await dbAdd(STORES.EXPENSES, payload);
    }
    state.expenses = await dbGetAll(STORES.EXPENSES);
    closeExpenseModal();
    renderExpenses();
    renderDashboardAndCharts();
    renderInsights();
  });

  document.getElementById('expenses-tbody').addEventListener('click', async e => {
    const type = e.target.dataset.type;
    if (!type) return;
    const id = Number(e.target.dataset.id);
    if (type === 'edit-expense') {
      const exp = state.expenses.find(x => x.id === id);
      if (!exp) return;
      expenseId.value = exp.id;
      amount.value = exp.amount ?? '';
      category.value = exp.category || '';
      date.value = exp.date || '';
      payment.value = exp.paymentMethod || '';
      notes.value = exp.notes || '';
      submitBtn.textContent = 'Update Expense';
      openExpenseModal(true);
    } else if (type === 'delete-expense') {
      await dbDelete(STORES.EXPENSES, id);
      state.expenses = await dbGetAll(STORES.EXPENSES);
      renderExpenses();
      renderDashboardAndCharts();
      renderInsights();
    }
  });

  document
    .getElementById('export-expenses-csv')
    .addEventListener('click', () => exportToCsv('expenses.csv', state.expenses));
}

function initIncomeModule() {
  const form = document.getElementById('income-form');
  const idEl = document.getElementById('income-id');
  const srcEl = document.getElementById('income-source');
  const amtEl = document.getElementById('income-amount');
  const dateEl = document.getElementById('income-date');
  const typeEl = document.getElementById('income-type');
  const notesEl = document.getElementById('income-notes');
  const submitBtn = document.getElementById('income-submit-btn');
  const cancelBtn = document.getElementById('income-cancel-btn');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const payload = {
      source: srcEl.value.trim(),
      amount: Number(amtEl.value || 0),
      date: dateEl.value,
      type: typeEl.value.trim(),
      notes: notesEl.value.trim()
    };
    if (idEl.value) {
      payload.id = Number(idEl.value);
      await dbPut(STORES.INCOMES, payload);
    } else {
      await dbAdd(STORES.INCOMES, payload);
    }
    state.incomes = await dbGetAll(STORES.INCOMES);
    form.reset();
    idEl.value = '';
    submitBtn.textContent = 'Add Income';
    renderIncome();
    renderDashboardAndCharts();
    renderInsights();
  });

  cancelBtn.addEventListener('click', () => {
    form.reset();
    idEl.value = '';
    submitBtn.textContent = 'Add Income';
  });

  document.getElementById('incomes-tbody').addEventListener('click', async e => {
    const type = e.target.dataset.type;
    if (!type) return;
    const id = Number(e.target.dataset.id);
    if (type === 'edit-income') {
      const inc = state.incomes.find(i => i.id === id);
      if (!inc) return;
      idEl.value = inc.id;
      srcEl.value = inc.source || '';
      amtEl.value = inc.amount ?? '';
      dateEl.value = inc.date || '';
      typeEl.value = inc.type || '';
      notesEl.value = inc.notes || '';
      submitBtn.textContent = 'Update Income';
    } else if (type === 'delete-income') {
      await dbDelete(STORES.INCOMES, id);
      state.incomes = await dbGetAll(STORES.INCOMES);
      renderIncome();
      renderDashboardAndCharts();
      renderInsights();
    }
  });

  document
    .getElementById('export-income-csv')
    .addEventListener('click', () => exportToCsv('income.csv', state.incomes));
}

function initGoalsModule() {
  const form = document.getElementById('goal-form');
  const idEl = document.getElementById('goal-id');
  const nameEl = document.getElementById('goal-name');
  const targetEl = document.getElementById('goal-target');
  const currentEl = document.getElementById('goal-current');
  const dueEl = document.getElementById('goal-due');
  const notesEl = document.getElementById('goal-notes');
  const submitBtn = document.getElementById('goal-submit-btn');
  const cancelBtn = document.getElementById('goal-cancel-btn');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const payload = {
      name: nameEl.value.trim(),
      targetAmount: Number(targetEl.value || 0),
      currentAmount: Number(currentEl.value || 0),
      dueDate: dueEl.value || null,
      notes: notesEl.value.trim()
    };
    if (idEl.value) {
      payload.id = Number(idEl.value);
      await dbPut(STORES.GOALS, payload);
    } else {
      await dbAdd(STORES.GOALS, payload);
    }
    state.goals = await dbGetAll(STORES.GOALS);
    form.reset();
    idEl.value = '';
    submitBtn.textContent = 'Add Goal';
    renderGoals();
  });

  cancelBtn.addEventListener('click', () => {
    form.reset();
    idEl.value = '';
    submitBtn.textContent = 'Add Goal';
  });

  document.getElementById('goals-list').addEventListener('click', async e => {
    const type = e.target.dataset.type;
    if (!type) return;
    const id = Number(e.target.dataset.id);
    if (type === 'edit-goal') {
      const goal = state.goals.find(g => g.id === id);
      if (!goal) return;
      idEl.value = goal.id;
      nameEl.value = goal.name || '';
      targetEl.value = goal.targetAmount ?? '';
      currentEl.value = goal.currentAmount ?? '';
      dueEl.value = goal.dueDate || '';
      notesEl.value = goal.notes || '';
      submitBtn.textContent = 'Update Goal';
    } else if (type === 'delete-goal') {
      await dbDelete(STORES.GOALS, id);
      state.goals = await dbGetAll(STORES.GOALS);
      renderGoals();
    }
  });
}

// ------------ Bootstrap ------------
async function bootstrap() {
  initDarkMode();
  initNavigation();

  [state.assets, state.liabilities, state.expenses, state.incomes, state.goals] =
    await Promise.all([
      dbGetAll(STORES.ASSETS),
      dbGetAll(STORES.LIABILITIES),
      dbGetAll(STORES.EXPENSES),
      dbGetAll(STORES.INCOMES),
      dbGetAll(STORES.GOALS)
    ]);

  renderBalanceSheet();
  renderIncome();
  renderExpenses();
  renderGoals();
  renderDashboardAndCharts();
  renderInsights();

  initBalanceForms();
  initExpenseModule();
  initIncomeModule();
  initGoalsModule();
}

window.addEventListener('DOMContentLoaded', bootstrap);

