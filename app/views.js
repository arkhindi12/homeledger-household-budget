// Views: Dashboard, Transactions, Budgets, Goals, Bills, Reports.

import { HOUSEHOLD, MONTH, CATEGORIES, BUDGETS, money, totals, spentByCategory } from "./data.js";
import { state } from "./store.js";
import { barChart, progressBar, donut } from "./charts.js";

// Escape only &, < and >. Quotes are deliberately left alone: every
// escaped value is only ever inserted as element text, never inside
// an attribute value, so quote escaping is not needed here.
function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function txRow(tx) {
  const kind = tx.amount >= 0 ? "income" : "expense";
  return (
    "<tr>" +
    "<td>" + esc(tx.date) + "</td>" +
    "<td>" + esc(tx.description) + "</td>" +
    "<td>" + esc(tx.category) + "</td>" +
    '<td class="' + kind + '">' + money(tx.amount) + "</td>" +
    "</tr>"
  );
}

function byDateDesc(a, b) {
  return b.date.localeCompare(a.date);
}

export function renderDashboard() {
  const total = totals(state.transactions);
  const perCategory = spentByCategory(state.transactions);
  const unpaid = state.bills.filter((bill) => !bill.paid);
  const topFive = Object.entries(perCategory)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  const over = BUDGETS.filter((budget) => (perCategory[budget.category] || 0) > budget.limit);
  const rate = total.income === 0 ? 0 : (total.left / total.income) * 100;
  const billWord = unpaid.length === 1 ? "unpaid bill" : "unpaid bills";

  const hero =
    '<section class="hero">' +
    "<h1>" + esc(HOUSEHOLD) + " — " + esc(MONTH) + "</h1>" +
    "<p class=\"lede\">This month at a glance — everything below is calculated from the transactions.</p>" +
    '<div class="hero-stats">' +
    '<div class="stat"><strong>' + money(total.income) + "</strong><span>Income</span></div>" +
    '<div class="stat"><strong>' + money(-total.spent) + "</strong><span>Spent</span></div>" +
    '<div class="stat"><strong>' + money(total.left) + "</strong><span>Left over</span></div>" +
    '<div class="stat"><strong>' + rate.toFixed(1) + "%</strong><span>Savings rate</span></div>" +
    '<div class="stat"><strong>' + unpaid.length + "</strong><span>" + billWord + "</span></div>" +
    "</div>" +
    (over.length > 0
      ? '<p class="alert">Over budget: ' + over.map((budget) => esc(budget.category)).join(", ") + ". Check the Budgets page.</p>"
      : '<p class="ok">All budgets are within their limits, except where noted.</p>') +
    "</section>";

  const chart = barChart(topFive, (item) => item.amount, (item) => esc(item.category), (value) => money(-value));

  const recent = [...state.transactions].sort(byDateDesc).slice(0, 8);
  const rows = recent.map(txRow).join("");

  const unpaidSection =
    '<section class="card"><h2>Unpaid bills</h2>' +
    (unpaid.length > 0
      ? "<ul>" +
        unpaid
          .map((bill) => "<li>" + esc(bill.name) + " — " + money(bill.amount) + " (due " + esc(bill.due) + ")</li>")
          .join("") +
        "</ul>" +
        '<p><a href="#/bills">See all bills</a>' +
'<p>Pay each bill before its due date to avoid late fees.</p>' +
'</p>' + '<p>Outstanding balance: ' + money(state.bills.filter(b => !b.paid).reduce((s, b) => s + b.amount, 0)) + '</p>'
      : "<p>All bills are paid this month.</p>") +
    "</section>";

  return (
    hero +
    unpaidSection +
    "<h2>Where the money went</h2>" +
    chart +
    "<h2>Recent transactions</h2>" +
    '<table class="data"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead><tbody>' +
    rows +
    '</tbody></table>' +
    '<p><a href="#/transactions">See all transactions</a></p>'
  );
}

export function renderTransactions() {
  const query = state.filterText.toLowerCase();
  const filtered = state.transactions
    .filter((tx) => state.filterCategory === "All" || tx.category === state.filterCategory)
    .filter((tx) => query === "" || tx.description.toLowerCase().includes(query) || tx.category.toLowerCase().includes(query))
    .sort(byDateDesc);

  const options = ["All", ...CATEGORIES]
    .map(
      (category) =>
        '<option value="' + category + '"' + (state.filterCategory === category ? " selected" : "") + ">" + category + "</option>"
    )
    .join("");

  const rows = filtered.map(txRow).join("");
  const countWord = filtered.length === 1 ? "transaction" : "transactions";

  return (
    "<h1>Transactions</h1>" +
    '<div class="filters">' +
    '<label>Category <select id="filter-category">' + options + "</select></label>" +
    '<label>Search <input id="filter-text" type="search" placeholder="groceries" value="' + esc(state.filterText) + '"></label>' +
    "</div>" +
    '<form id="add-transaction" class="add-form">' +
    "<h2>Add a transaction</h2>" +
    '<label>Description <input name="description" required placeholder="Weekly groceries"></label>' +
    '<label>Category <select name="category">' +
    CATEGORIES.map((category) => '<option value="' + category + '">' + category + "</option>").join("") +
    "</select></label>" +
    '<label>Amount (negative = spending) <input name="amount" type="number" step="1" required placeholder="-120"></label>' +
    '<button type="submit">Add transaction</button>' +
    "</form>" +
    "<p>" + filtered.length + " " + countWord + " shown.</p>" +
    '<table class="data"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead><tbody>' +
    rows +
    "</tbody></table>"
  );
}

export function renderBudgets() {
  const perCategory = spentByCategory(state.transactions);
  const cards = BUDGETS.map((budget) => {
    const spent = perCategory[budget.category] || 0;
    const tag = spent > budget.limit ? ' <span class="tag over">over budget</span>' : "";
    return (
      '<article class="card"><h2>' + esc(budget.category) + tag + "</h2>" + progressBar(spent, budget.limit) + "</article>"
    );
  }).join("");
  return (
    "<h1>Budgets</h1>" +
    "<p>Monthly limits per category, compared with what was actually spent.</p>" +
    cards
  );
}

export function renderGoals() {
  const cards = state.goals
    .map((goal) => {
      const percent = Math.round((goal.saved / goal.target) * 100);
      return (
        '<article class="card"><h2>' +
        esc(goal.name) +
        "</h2>" +
        "<p>" +
        money(goal.saved) +
        " of " +
        money(goal.target) +
        " (" +
        percent +
        "%)</p>" +
        progressBar(goal.saved, goal.target) +
        '<button class="button secondary" data-goal="' +
        goal.id +
        '" data-amount="100">+ $100</button>' +
        "</article>"
      );
    })
    .join("");
  return (
    "<h1>Savings goals</h1>" +
    "<p>Tap + $100 to add to a goal. Progress is saved on this device.</p>" +
    cards
  );
}

export function renderBills() {
  const unpaid = state.bills.filter((bill) => !bill.paid);
  const unpaidTotal = unpaid.reduce((sum, bill) => sum + bill.amount, 0);
  const rows = state.bills
    .map((bill) => {
      const label = bill.paid ? "Mark unpaid" : "Mark paid";
      return (
        "<tr>" +
        "<td>" + esc(bill.name) + "</td>" +
        "<td>" + money(bill.amount) + "</td>" +
        "<td>" + esc(bill.due) + "</td>" +
        "<td>" + (bill.paid ? "Paid" : "Unpaid") + "</td>" +
        '<td><button class="button secondary" data-bill="' + bill.id + '">' + label + "</button></td>" +
        "</tr>"
      );
    })
    .join("");
  return (
    "<h1>Bills</h1>" +
    "<p>" +
    unpaid.length +
    " unpaid bills, " +
    money(unpaidTotal) +
    " still to pay this month.</p>" +
    '<table class="data"><thead><tr><th>Bill</th><th>Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>' +
    rows +
    "</tbody></table>"
  );
}

export function renderReports() {
  const total = totals(state.transactions);
  const perCategory = spentByCategory(state.transactions);
  const rate = total.income === 0 ? 0 : (total.left / total.income) * 100;
  const ranked = Object.entries(perCategory)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
  return (
    "<h1>Reports — " + esc(MONTH) + "</h1>" +
    '<div class="hero-stats">' +
    '<div class="stat"><strong>' + money(total.income) + "</strong><span>Income</span></div>" +
    '<div class="stat"><strong>' + money(-total.spent) + "</strong><span>Spent</span></div>" +
    '<div class="stat"><strong>' + rate.toFixed(1) + "%</strong><span>Savings rate</span></div>" +
    "</div>" +
    "<h2>Spending by category</h2>" +
    donut(ranked, (item) => item.amount, (item) => esc(item.category)) +
    "<h2>Category breakdown</h2>" +
    barChart(ranked, (item) => item.amount, (item) => esc(item.category), (value) => money(-value)) +
    "<p class=\"note\">Savings rate equals money left divided by income. All figures come from the transaction list.</p>"
  );
}

export function render() {
  if (state.route === "transactions") return renderTransactions();
  if (state.route === "budgets") return renderBudgets();
  if (state.route === "goals") return renderGoals();
  if (state.route === "bills") return renderBills();
  if (state.route === "reports") return renderReports();
  return renderDashboard();
}
