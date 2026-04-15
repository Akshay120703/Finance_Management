# Personal Finance Manager (HTML + CSS + JavaScript + IndexedDB)

A **frontend-only**, offline-capable personal finance tracking web app built with **plain HTML, CSS, and JavaScript**. All logic runs entirely in the browser and data is stored in **IndexedDB** (no backend, no build step).

It includes:

- **Dashboard** with key metrics and charts (Chart.js)
- **Balance Sheet** (assets, liabilities, net worth)
- **Expense Tracker** (with filters and CSV export)
- **Income Tracker**
- **Financial Insights** (recurring expenses, spending spikes, health score)
- **Goals Tracker** with progress bars

All data is stored locally in **IndexedDB** so it works entirely offline in a single browser.

Deployed Live website:- https://finance-management-omega-eight.vercel.app/

---

## Prerequisites

For basic usage you only need a **modern browser** (Chrome, Edge, Firefox, etc.).  
No Node.js, npm, Python, or build tools are required.

---

## Getting Started

### How to run (plain static site)

1. Navigate to the project folder (`Finance_Management`).
2. Double‑click `index.html` (or open it via “Open With → your browser”).

The app will load directly as a static site, execute all JavaScript from `app.js`, and persist data in IndexedDB in your browser profile. No servers or CLI commands are required.

---

## Project Structure

```text
Finance_Management/
├─ index.html      # Main HTML shell (sidebar, sections, canvases)
├─ styles.css      # Styling and layout (dark, modern UI)
├─ app.js          # All JavaScript logic + IndexedDB + charts
└─ (optional legacy React/Vite files – not used by this demo)
```

---

## Key Technologies

- **HTML + CSS + JavaScript** – Single‑page interface with sidebar navigation.
- **IndexedDB** – Persistent, offline‑friendly storage for:
  - Assets and liabilities (balance sheet)
  - Expenses and income
  - Financial goals
- **Chart.js (CDN)** – Charts on the dashboard:
  - Expense category pie chart
  - Net worth over time line chart
  - Monthly income vs expense bar chart

All of this is wired together in `app.js` without any frameworks.

---

## Modules Overview

- **Dashboard**
  - Shows total income, total expenses, net worth, and savings rate.
  - Renders three Chart.js visualizations:
    - Expense category pie chart
    - Net worth over time line chart
    - Monthly income vs expense bar chart
  - Values are derived from IndexedDB data loaded into JavaScript.

- **Balance Sheet**
  - CRUD for **Assets** (name, category, value, notes, dateAdded).
  - CRUD for **Liabilities** (name, category, amount, interestRate, dueDate, notes).
  - Automatically calculates total assets, total liabilities, and net worth.
  - Exports all assets/liabilities as a CSV file.

- **Expense Tracker**
  - CRUD for expenses (amount, category, date, paymentMethod, notes).
  - Predefined categories (Food, Transport, Rent, Groceries, Entertainment, Shopping, Utilities, Health, Other).
  - Filter by **month** and **category**, with filtered total displayed.
  - CSV export of all expenses.
  - Floating “+” button in the bottom‑right that jumps to the Expenses view and opens a modal to add an expense.

- **Income Tracker**
  - CRUD for income (source, amount, date, type, notes).
  - Summary of total income.
  - CSV export of all incomes.

- **Financial Insights**
  - Calculates savings rate = (income - expenses) / income.
  - Detects recurring expenses (categories that appear in 3+ distinct months).
  - Detects overspending warnings when a category’s monthly spending grows by more than **30%** compared to the previous month.
  - Computes a **financial health score** (0–100) and shows explanatory text.

- **Goals Tracker**
  - CRUD for financial goals (name, targetAmount, currentAmount, dueDate, notes).
  - Shows a progress bar and percentage for each goal.

All CRUD actions update IndexedDB and re‑render the relevant tables, cards, charts, and insight sections via plain JavaScript.

---

## How Data Persistence Works

- The app opens an IndexedDB database named `finance_manager_plain_js_db` with five object stores:
  - `assets`
  - `liabilities`
  - `expenses`
  - `incomes`
  - `goals`
- On load, all stores are read into an in‑memory `state` object.
- Every create/update/delete operation:
  - Writes to the IndexedDB store.
  - Refreshes the in‑memory arrays.
  - Re-renders:
    - Dashboard metrics and charts
    - Tables (balance sheet, expenses, income)
    - Insights and goals

If you refresh or close/reopen the browser, data is loaded back from IndexedDB automatically.

---

## Customization

- **Styling**: Tweak colors, spacing, and layout in `styles.css`.
- **Fields / Logic**: All business logic lives in `app.js`. You can:
  - Add new fields to assets, liabilities, expenses, income, or goals.
  - Adjust financial formulas (e.g., health score, savings thresholds).
  - Change chart behavior by editing the Chart.js configuration.

Because the app uses only HTML, CSS, and JavaScript, it is straightforward to read, modify, and demonstrate in environments where installing build tools is not convenient.
