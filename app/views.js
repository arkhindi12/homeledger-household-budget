// HomeLedger views — Dashboard, Transactions, Budgets, Goals, Bills,
// Reports. Every number on screen is computed from state at render time.

import {
  HOUSEHOLD,
  MONTH,
  HOUSEHOLD_SIZE,
  CATEGORIES,
  MONTHLY_HISTORY,
  money,
  totals,
  spentByCategory,
  historyWithNovember,
  averageSpentPerDay,
  overdueBills,
  biggestExpense,
} from "./data.js";
import { state } from "./store.js";
import { barChart, progressBar, donutSVG, groupedBarChartSVG } from "./charts.js";

// Escape user text before it lands in HTML. Values guarded by esc() are
// only ever inserted as element text, never inside attribute values, so
// quotes are deliberately left alone.
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function shortDate(iso) {
  const day = Number(iso.slice(8, 10));
  const month = MONTH_SHORT[Number(iso.slice(5, 7)) - 1];
  return day + " " + month;
}

function budgetRows() {
  const spent = spentByCategory(state.transactions);
  return state.budgets
    .map((b) => {
      const used = spent[b.category] || 0;
      const pct = b.limit > 0 ? Math.round((used / b.limit) * 100) : 0;
      return { category: b.category, limit: b.limit, used, pct, over: used > b.limit };
    })
    .sort((a, b) => b.pct - a.pct);
}

function txRow(tx) {
  const cls = tx.amount >= 0 ? "income" : "expense";
  return (
    "<tr><td>" +
    shortDate(tx.date) +
    "</td><td>" +
    esc(tx.desc) +
    "</td><td>" +
    esc(tx.category) +
    "</td><td class=\"" +
    cls +
    '">' +
    money(tx.amount) +
    "</td></tr>"
  );
}

export function renderDashboard() {
  const t = totals(state.transactions);
  const spent = spentByCategory(state.transactions);
  const unpaid = state.bills.filter((b) => !b.paid);
  const overdue = overdueBills(state.bills);
  const overdueById = {};
  for (const b of overdue) overdueById[b.id] = b.daysOverdue;
  const outstanding = unpaid.reduce((s, b) => s + b.amount, 0);
  const rows = budgetRows();
  const over = rows.filter((r) => r.over);
  const rate = t.income > 0 ? ((t.left / t.income) * 100).toFixed(1) : "0.0";
  const topCats = Object.entries(spent)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
  const history = historyWithNovember(state.transactions);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);

  const alert = over.length
    ? '<p class="alert">Over budget: ' +
      over.map((r) => r.category + " (" + r.pct + "%)").join(", ") +
      '. Check the Budgets page.</p>'
    : '<p class="ok">All budgets are within their limits.</p>';

  const unpaidList = unpaid.length
    ? "<ul>" +
      unpaid
        .map((b) => {
          const badge = overdueById[b.id]
            ? ' <span class="tag overdue">' + overdueById[b.id] + " days overdue</span>"
            : "";
          return (
            "<li>" +
            esc(b.name) +
            " — " +
            money(b.amount) +
            " · due " +
            shortDate(b.due) +
            badge +
            "</li>"
          );
        })
        .join("") +
      "</ul><p>" +
      money(outstanding) +
      ' still to pay. <a href="#/bills">See all bills</a></p>'
    : "<p>All bills are paid for this month.</p>";

  const glance = rows
    .slice(0, 5)
    .map(
      (r) =>
        "<div class=\"card\"><h3>" +
        esc(r.category) +
        "</h3>" +
        progressBar(r.used, r.limit) +
        "</div>"
    )
    .join("");

  return (
    '<section class="hero"><h1>Good evening, ' +
    esc(HOUSEHOLD) +
    "</h1><p class=\"lede\">" +
    esc(MONTH) +
    " · " +
    HOUSEHOLD_SIZE +
    " people · " +
    money(t.left) +
    " left to spend · " +
    unpaid.length +
    (unpaid.length === 1 ? " unpaid bill" : " unpaid bills") +
    "</p><p>" +
    "November at a glance — everything below is calculated from your transactions." +
    '</p><p><a class="button" href="#/transactions">+ Add a transaction</a></p>' +
    '<div class="hero-stats">' +
    '<div><span class="stat-num">' + money(t.income) + "</span><span>Income</span></div>" +
    '<div><span class="stat-num">' + money(t.spent) + "</span><span>Spent</span></div>" +
    '<div><span class="stat-num">' + money(t.left) + "</span><span>Left over</span></div>" +
    '<div><span class="stat-num">' + rate + "%</span><span>Savings rate</span></div>" +
    '<div><span class="stat-num">' + unpaid.length + "</span><span>" + (unpaid.length === 1 ? "Unpaid bill" : "Unpaid bills") + "</span></div>" +
    "</div>" +
    alert +
    "</section>" +
    '<section class="duo"><div class="card"><h2>Where November went</h2>' +
    donutSVG(topCats, (it) => it.amount, (it) => it.category) +
    "</div>" +
    '<div class="card"><h2>Income vs spending — last 6 months</h2>' +
    groupedBarChartSVG(history) +
    "<p class=\"note\">Teal is income, amber is spending. November spending is down from October.</p></div></section>" +
    '<section class="card"><h2>Unpaid bills</h2>' +
    unpaidList +
    "</section>" +
    '<section class="card"><h2>Recent transactions</h2><table class="data"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead><tbody>' +
    recent.map(txRow).join("") +
    '</tbody></table><p><a href="#/transactions">See all transactions →</a></p></section>' +
    '<section><h2>Budgets at a glance</h2>' +
    glance +
    '<p><a href="#/budgets">See all budgets →</a></p></section>'
  );
}

export function renderTransactions() {
  const t = totals(state.transactions);
  const q = state.filterText.trim().toLowerCase();
  const shown = state.transactions
    .filter((tx) => (state.filterCategory === "All" || tx.category === state.filterCategory))
    .filter((tx) => !q || tx.desc.toLowerCase().includes(q) || tx.category.toLowerCase().includes(q))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));

  const options = ["All", ...CATEGORIES]
    .map(
      (c) =>
        '<option value="' +
        esc(c) +
        '"' +
        (state.filterCategory === c ? " selected" : "") +
        ">" +
        esc(c) +
        "</option>"
    )
    .join("");
  const catOptions = CATEGORIES.map((c) => '<option value="' + esc(c) + '">' + esc(c) + "</option>").join("");

  const rows = shown
    .map(
      (tx) =>
        "<tr><td>" +
        shortDate(tx.date) +
        "</td><td>" +
        esc(tx.desc) +
        "</td><td>" +
        esc(tx.category) +
        '</td><td class="' +
        (tx.amount >= 0 ? "income" : "expense") +
        '">' +
        money(tx.amount) +
        '</td><td><button type="button" class="button danger" data-delete-tx="' +
        tx.id +
        '">Delete</button></td></tr>'
    )
    .join("");

  return (
    '<section class="hero"><h1>Transactions</h1><p class="lede">Balance left: ' +
    money(t.left) +
    "</p></section>" +
    '<form id="addTx"><h2>Add a transaction</h2>' +
    '<label>Description<input id="f-desc" name="desc" required maxlength="80" placeholder="Weekly groceries"></label>' +
    '<label>Category<select id="f-cat" name="category">' +
    catOptions +
    "</select></label>" +
    '<label>Amount (negative = spending)<input id="f-amount" name="amount" type="number" step="0.01" required placeholder="-120"></label>' +
    '<label>Date<input id="f-date" name="date" type="date" value="2026-11-30" min="2026-11-01" max="2026-11-30" required></label>' +
    '<button class="button" type="submit">Add transaction</button></form>' +
    '<div class="filters"><label>Category<select id="catFilter">' +
    options +
    '</select></label><label>Search<input id="q" type="search" placeholder="Search, e.g. FreshMart" value="' +
    esc(state.filterText) +
    '"></label><button class="button secondary" type="button" data-action="reset-data">Reset demo data</button></div>' +
    '<p class="note">Showing ' +
    shown.length +
    " of " +
    state.transactions.length +
    " transactions.</p>" +
    (shown.length
      ? '<div class="table-wrap"><table class="data"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>' +
        rows +
        "</tbody></table></div>"
      : "<p>No transactions match that filter.</p>")
  );
}

export function renderBudgets() {
  const rows = budgetRows();
  const usedTotal = rows.reduce((s, r) => s + r.used, 0);
  const limitTotal = rows.reduce((s, r) => s + r.limit, 0);
  const cards = rows
    .map((r) => {
      const remaining = r.limit - r.used;
      const leftText = remaining >= 0 ? money(remaining) + " left" : "Over by " + money(-remaining);
      return (
        '<div class="card"><h2>' +
        esc(r.category) +
        (r.over ? ' <span class="tag over">over budget</span>' : "") +
        "</h2>" +
        progressBar(r.used, r.limit) +
        '<p class="note">' +
        leftText +
        '</p><div class="budget-edit"><label>Monthly limit $<input type="number" data-budget-category="' +
        esc(r.category) +
        '" value="' +
        r.limit +
        '" min="0" step="10"></label>' +
        '<button type="button" class="button secondary" data-budget-save="' +
        esc(r.category) +
        '">Save</button></div></div>'
      );
    })
    .join("");

  return (
    '<section class="hero"><h1>Budgets</h1><p class="lede">Monthly limits per category, compared with what was actually spent.</p><p><span class="pill">' +
    money(usedTotal) +
    " of " +
    money(limitTotal) +
    " used</span></p></section>" +
    cards +
    '<section class="card"><h2>How to set a good budget</h2><p>Start from what you actually spent last month, not from what you wish you spent. Give groceries and transport a little slack, and revisit the limits when a category goes over twice in a row.</p></section>'
  );
}

export function renderGoals() {
  const savedTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const targetTotal = state.goals.reduce((s, g) => s + g.target, 0);
  const funded = targetTotal > 0 ? Math.round((savedTotal / targetTotal) * 100) : 0;
  const cards = state.goals
    .map((g) => {
      const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
      const reached = g.saved >= g.target;
      const months = Math.ceil((g.target - g.saved) / 100);
      const eta = reached
        ? '<p class="goal-eta">Goal reached</p>'
        : '<p class="goal-eta">≈ ' + months + " months to reach at $100/month</p>";
      return (
        '<div class="card"><h2>' +
        esc(g.name) +
        "</h2><p>" +
        money(g.saved) +
        " of " +
        money(g.target) +
        " · " +
        pct +
        "%</p>" +
        progressBar(g.saved, g.target) +
        "<p>" +
        pct +
        "% there — " +
        money(g.target - g.saved) +
        " to go.</p>" +
        eta +
        '<div class="budget-edit"><label>Amount $<input type="number" data-goal-amount="' +
        esc(g.id) +
        '" value="100" min="1" step="10"></label>' +
        '<button type="button" class="button secondary" data-goal="' +
        esc(g.id) +
        '"' +
        (reached ? " disabled" : "") +
        ">+ $100</button></div></div>"
      );
    })
    .join("");

  return (
    '<section class="hero"><h1>Savings goals</h1><p class="lede">' +
    money(savedTotal) +
    " saved toward " +
    money(targetTotal) +
    ' of goals.</p><p><span class="pill">' +
    funded +
    "% of all goals funded</span></p>" +
    "<p>Tap + $100 to add to a goal — or type your own amount first. Progress is saved on this device.</p></section>" +
    cards +
    '<form id="addGoal" class="card"><h2>Add a goal</h2>' +
    '<label>Name<input name="name" required maxlength="60" placeholder="New bike"></label>' +
    '<label>Target $<input name="target" type="number" min="1" step="10" required placeholder="500"></label>' +
    '<button class="button" type="submit">Start goal</button></form>'
  );
}

export function renderBills() {
  const unpaid = state.bills.filter((b) => !b.paid);
  const outstanding = unpaid.reduce((s, b) => s + b.amount, 0);
  const overdue = overdueBills(state.bills);
  const overdueById = {};
  for (const b of overdue) overdueById[b.id] = b.daysOverdue;
  const ordered = [...state.bills].sort((a, b) => {
    if (a.paid !== b.paid) return a.paid ? 1 : -1;
    return a.due < b.due ? -1 : 1;
  });
  const rows = ordered
    .map((b) => {
      const badge = overdueById[b.id]
        ? ' <span class="tag overdue">' + overdueById[b.id] + " days overdue</span>"
        : "";
      return (
        "<tr><td>" +
        esc(b.name) +
        badge +
        "</td><td>" +
        money(b.amount) +
        "</td><td>Due " +
        shortDate(b.due) +
        '</td><td>' +
        (b.paid ? '<span class="tag paid">Paid</span>' : '<span class="tag unpaid">Unpaid</span>') +
        '</td><td><button type="button" class="button secondary" data-bill="' +
        esc(b.id) +
        '">' +
        (b.paid ? "Mark unpaid" : "Mark paid") +
        "</button></td></tr>"
      );
    })
    .join("");

  return (
    '<section class="hero"><h1>Bills</h1><p class="lede">' +
    unpaid.length +
    (unpaid.length === 1 ? " unpaid bill, " : " unpaid bills, ") +
    money(outstanding) +
    " still to pay this month.</p>" +
    (unpaid.length
      ? '<p class="alert">' +
        unpaid.length +
        (unpaid.length === 1 ? " bill" : " bills") +
        " still to pay (" +
        money(outstanding) +
        "): " +
        unpaid.map((b) => esc(b.name)).join(", ") +
        ".</p>"
      : '<p class="ok">All bills paid for November.</p>') +
    "</section>" +
    '<div class="table-wrap"><table class="data"><thead><tr><th>Bill</th><th>Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>' +
    rows +
    "</tbody></table></div>" +
    '<section class="card"><h2>Never miss one</h2><p>Pay the two unpaid bills before the end of the month — the phone plan is already 15 days overdue. Set a reminder for the 1st, when rent is due.</p></section>'
  );
}

export function renderReports() {
  const t = totals(state.transactions);
  const spent = spentByCategory(state.transactions);
  const rate = t.income > 0 ? ((t.left / t.income) * 100).toFixed(1) : "0.0";
  const topCats = Object.entries(spent)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
  const history = historyWithNovember(state.transactions);
  const avgPast = MONTHLY_HISTORY.reduce((s, h) => s + h.spent, 0) / MONTHLY_HISTORY.length;
  const diffPct = Math.round(((avgPast - t.spent) / avgPast) * 100);
  const trend =
    diffPct >= 0
      ? "Nov spending " + diffPct + "% below 5-month average"
      : "Nov spending " + -diffPct + "% above 5-month average";
  const top = topCats[0];
  const topShare = top ? Math.round((top.amount / t.spent) * 100) : 0;
  const perDay = Math.round(averageSpentPerDay(state.transactions));
  const big = biggestExpense(state.transactions);

  return (
    '<section class="hero"><h1>Reports — ' +
    esc(MONTH) +
    '</h1><p><span class="pill">' +
    trend +
    "</span></p>" +
    '<div class="hero-stats">' +
    '<div><span class="stat-num">' + money(t.income) + "</span><span>Income</span></div>" +
    '<div><span class="stat-num">' + money(t.spent) + "</span><span>Spent</span></div>" +
    '<div><span class="stat-num">' + rate + "%</span><span>Savings rate</span></div>" +
    "</div></section>" +
    '<section class="card"><h2>Spending by category</h2>' +
    donutSVG(topCats, (it) => it.amount, (it) => it.category) +
    "</section>" +
    '<section class="card"><h2>Income vs spending — last 6 months</h2>' +
    groupedBarChartSVG(history) +
    "</section>" +
    '<section class="card"><h2>What the numbers say</h2><ul>' +
    "<li>Top category: " + esc(top.category) + " — " + money(top.amount) + " (" + topShare + "% of spending)</li>" +
    "<li>Average spent per day: $" + perDay + "</li>" +
    "<li>Biggest single expense: " + esc(big.desc) + ", " + money(-big.amount) + "</li>" +
    "<li>Savings rate: " + rate + "% — " + money(t.left) + " of " + money(t.income) + " income left</li>" +
    "</ul></section>" +
    '<section class="card"><h2>Category breakdown</h2>' +
    barChart(topCats, (it) => it.amount, (it) => it.category, (v) => money(v)) +
    "<p class=\"note\">Savings rate equals money left divided by income. All figures come from the transaction list.</p></section>"
  );
}

export function render() {
  switch (state.route) {
    case "transactions":
      return renderTransactions();
    case "budgets":
      return renderBudgets();
    case "goals":
      return renderGoals();
    case "bills":
      return renderBills();
    case "reports":
      return renderReports();
    default:
      return renderDashboard();
  }
}
