// HomeLedger views — Dashboard, Transactions, Budgets, Goals, Bills, Reports.

import { HOUSEHOLD, MONTH, CATEGORIES, BUDGETS, money, totals, spentByCategory } from "./data.js";
import { state } from "./store.js";
import { barChart, progressBar, donut } from "./charts.js";

// esc() escapes the three HTML-significant characters (&, <, >) so that
// user-supplied text (descriptions, search terms) can never break out of
// the markup or inject tags. Quotes are left alone: every value esc() guards
// is inserted as element text, never inside an attribute value.
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// txRow() renders one transaction as a table row: date, description,
// category and amount. The amount cell gets class "income" or "expense"
// so the stylesheet can colour gains green and spending red.
function txRow(t) {
  const cls = t.amount > 0 ? "income" : "expense";
  return `<tr><td>${esc(t.date)}</td><td>${esc(t.description)}</td><td>${esc(t.category)}</td>` +
    `<td class="${cls}">${money(t.amount)}</td></tr>`;
}

export function renderDashboard() {
  const t = totals(state.transactions);
  const byCat = spentByCategory(state.transactions);
  const unpaid = state.bills.filter((b) => !b.paid);
  const topCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([name, v]) => ({ name, value: v }));
  const over = BUDGETS.filter((b) => (byCat[b.category] || 0) > b.limit);
  const savingsRate = t.income > 0 ? (t.left / t.income) * 100 : 0;
  return `<section class="hero"><h1>${esc(HOUSEHOLD)} — ${esc(MONTH)}</h1>` +
    `<p class="lede">Your month at a glance. Everything below is computed from your transactions.</p>` +
    `<div class="hero-stats">` +
    `<div><strong>${money(t.income)}</strong><span>Income</span></div>` +
    `<div><strong>${money(-t.spent)}</strong><span>Spent</span></div>` +
    `<div><strong>${money(t.left)}</strong><span>Left over</span></div>` +
    `<div><strong>${savingsRate.toFixed(1)}%</strong><span>savings rate</span></div>` +
    `<div><strong>${unpaid.length}</strong><span>unpaid bill${unpaid.length === 1 ? "" : "s"}</span></div></div>` +
    (over.length ? `<p class="alert">Over budget: ${over.map((b) => esc(b.category)).join(", ")}. Check the Budgets page.</p>` : `<p class="ok">All budgets are within their limits, except where noted.</p>`) +
    `</section>` +
    `<section><h2>Where the money went</h2>` +
    barChart(topCats, (c) => c.value, (c) => esc(c.name), (v) => money(-v)) + `</section>` +
    `<section><h2>Recent transactions</h2><table class="data-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead><tbody>` +
    [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map(txRow).join("") +
    `</tbody></table><p><a class="button" href="#/transactions">See all transactions</a></p></section>`;
}

export function renderTransactions() {
  const q = state.filterText.trim().toLowerCase();
  const list = state.transactions.filter((t) => {
    if (state.filterCategory !== "All" && t.category !== state.filterCategory) return false;
    if (q && !t.description.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));
  return `<section><h1>Transactions</h1>` +
    `<div class="filters"><label>Category <select id="filter-category">` +
    ["All", ...CATEGORIES].map((c) => `<option${c === state.filterCategory ? " selected" : ""}>${esc(c)}</option>`).join("") +
    `</select></label> <label>Search <input id="filter-text" type="search" placeholder="e.g. groceries" value="${esc(state.filterText)}"></label></div>` +
    `<form id="add-form" class="add-form"><h2>Add a transaction</h2>` +
    `<label>Description <input name="description" required placeholder="e.g. Weekly groceries"></label>` +
    `<label>Category <select name="category">${CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join("")}</select></label>` +
    `<label>Amount (negative = spending) <input name="amount" type="number" step="1" required placeholder="-120"></label>` +
    `<button class="button" type="submit">Add transaction</button></form>` +
    `<p>${list.length} transaction${list.length === 1 ? "" : "s"} shown.</p>` +
    `<table class="data-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead><tbody>` +
    list.map(txRow).join("") + `</tbody></table></section>`;
}

export function renderBudgets() {
  const byCat = spentByCategory(state.transactions);
  return `<section><h1>Budgets</h1><p class="lede">Monthly limits per category, against what you actually spent.</p>` +
    BUDGETS.map((b) => {
      const spent = byCat[b.category] || 0;
      const over = spent > b.limit;
      return `<article class="card"><h3>${esc(b.category)} ${over ? '<span class="tag over">over budget</span>' : ""}</h3>${progressBar(spent, b.limit)}</article>`;
    }).join("") + `</section>`;
}

export function renderGoals() {
  return `<section><h1>Savings goals</h1><p class="lede">Tap “+ $100” to add to a goal. Progress is saved on this device.</p>` +
    state.goals.map((g) => {
      const pct = Math.min(100, (g.saved / g.target) * 100);
      return `<article class="card"><h3>${esc(g.name)}</h3>` +
        `<p>${money(g.saved)} of ${money(g.target)} — ${pct.toFixed(0)}%</p>${progressBar(g.saved, g.target)}` +
        `<button class="button secondary" data-goal="${esc(g.id)}" data-amount="100">+ $100</button></article>`;
    }).join("") + `</section>`;
}

export function renderBills() {
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  return `<section><h1>Bills</h1><p class="lede">${unpaid.length} unpaid bill${unpaid.length === 1 ? "" : "s"}, ${money(unpaidTotal)} still due this month.</p>` +
    `<table class="data-table"><thead><tr><th>Bill</th><th>Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>` +
    state.bills.map((b) => `<tr><td>${esc(b.name)}</td><td>${money(b.amount)}</td><td>${esc(b.due)}</td>` +
      `<td>${b.paid ? "Paid" : "Unpaid"}</td>` +
      `<td><button class="button secondary" data-bill="${esc(b.id)}">${b.paid ? "Mark unpaid" : "Mark paid"}</button></td></tr>`).join("") +
    `</tbody></table></section>`;
}

export function renderReports() {
  const t = totals(state.transactions);
  const byCat = spentByCategory(state.transactions);
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }));
  const savingsRate = t.income > 0 ? (t.left / t.income) * 100 : 0;
  return `<section><h1>Reports — ${esc(MONTH)}</h1>` +
    `<div class="hero-stats"><div><strong>${money(t.income)}</strong><span>Income</span></div>` +
    `<div><strong>${money(-t.spent)}</strong><span>Spent</span></div>` +
    `<div><strong>${savingsRate.toFixed(1)}%</strong><span>savings rate</span></div></div>` +
    `<h2>Spending by category</h2>${donut(cats, (c) => c.value, (c) => c.name)}` +
    `<h2>Category breakdown</h2>` +
    barChart(cats, (c) => c.value, (c) => esc(c.name), (v) => money(-v)) +
    `<p class="note">Savings rate = money left over divided by income. All figures come from the transaction list.</p></section>`;
}

export function render() {
  switch (state.route) {
    case "transactions": return renderTransactions();
    case "budgets": return renderBudgets();
    case "goals": return renderGoals();
    case "bills": return renderBills();
    case "reports": return renderReports();
    default: return renderDashboard();
  }
}
