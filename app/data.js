// HomeLedger seed data — Alvarez household, November 2026.
// Income is salary $4,200 + freelance $850 + tax refund $120 + interest $300,
// which adds up to $5,470. The 27 expense rows add up to $3,886, so the
// month leaves $5,470 - $3,886 = $1,584. Every figure the app shows is
// computed from the transaction list below, never typed twice.

export const HOUSEHOLD = "Alvarez household";
export const MONTH = "November 2026";
export const HOUSEHOLD_SIZE = 4;

export const CATEGORIES = [
  "Housing",
  "Groceries",
  "Transport",
  "Utilities",
  "Dining",
  "Entertainment",
  "Health",
  "Shopping",
  "Education",
  "Income",
  "Other",
];

export const BUDGETS = [
  { category: "Housing", limit: 1500 },
  { category: "Groceries", limit: 900 },
  { category: "Transport", limit: 200 },
  { category: "Utilities", limit: 250 },
  { category: "Dining", limit: 180 },
  { category: "Entertainment", limit: 80 },
  { category: "Health", limit: 150 },
  { category: "Shopping", limit: 250 },
  { category: "Education", limit: 200 },
];

export const GOALS = [
  { id: "emergency", name: "Emergency fund", saved: 6800, target: 10000 },
  { id: "holiday", name: "Holiday trip", saved: 1200, target: 2000 },
  { id: "car", name: "New car", saved: 3500, target: 15000 },
];

export const BILLS = [
  { id: "rent", name: "Rent", amount: 1450, due: "2026-11-03", paid: true },
  { id: "electricity", name: "Electricity", amount: 120, due: "2026-11-10", paid: true },
  { id: "internet", name: "Internet", amount: 60, due: "2026-11-12", paid: true },
  { id: "phone", name: "Phone", amount: 55, due: "2026-11-15", paid: false },
  { id: "insurance", name: "Car insurance", amount: 180, due: "2026-11-20", paid: false },
  { id: "water", name: "Water", amount: 45, due: "2026-11-25", paid: true },
];

// Positive amounts are money in, negative amounts are money out.
export const TRANSACTIONS = [
  { id: 1, date: "2026-11-01", desc: "Salary — Alvarez", category: "Income", amount: 4200 },
  { id: 2, date: "2026-11-03", desc: "Rent — November", category: "Housing", amount: -1450 },
  { id: 3, date: "2026-11-04", desc: "Weekly groceries — Market", category: "Groceries", amount: -320 },
  { id: 4, date: "2026-11-05", desc: "Fuel — Shell", category: "Transport", amount: -65 },
  { id: 5, date: "2026-11-06", desc: "Dinner out — Bistro", category: "Dining", amount: -48 },
  { id: 6, date: "2026-11-08", desc: "Freelance design work", category: "Income", amount: 850 },
  { id: 7, date: "2026-11-09", desc: "Electricity bill", category: "Utilities", amount: -120 },
  { id: 8, date: "2026-11-10", desc: "Pharmacy", category: "Health", amount: -38 },
  { id: 9, date: "2026-11-11", desc: "Weekly groceries — Market", category: "Groceries", amount: -180 },
  { id: 10, date: "2026-11-12", desc: "Internet bill", category: "Utilities", amount: -60 },
  { id: 11, date: "2026-11-13", desc: "Fuel — Shell", category: "Transport", amount: -58 },
  { id: 12, date: "2026-11-14", desc: "Movie night", category: "Entertainment", amount: -28 },
  { id: 13, date: "2026-11-15", desc: "Tax refund", category: "Income", amount: 120 },
  { id: 14, date: "2026-11-16", desc: "Dentist check-up", category: "Health", amount: -90 },
  { id: 15, date: "2026-11-17", desc: "Clothes — Zara", category: "Shopping", amount: -120 },
  { id: 16, date: "2026-11-18", desc: "Weekly groceries — Market", category: "Groceries", amount: -210 },
  { id: 17, date: "2026-11-19", desc: "Bus pass", category: "Transport", amount: -40 },
  { id: 18, date: "2026-11-20", desc: "Car insurance", category: "Other", amount: -180 },
  { id: 19, date: "2026-11-21", desc: "Dinner out — Sushi", category: "Dining", amount: -62 },
  { id: 20, date: "2026-11-22", desc: "Interest — savings", category: "Income", amount: 300 },
  { id: 21, date: "2026-11-23", desc: "Online course", category: "Education", amount: -150 },
  { id: 22, date: "2026-11-24", desc: "Shoes", category: "Shopping", amount: -85 },
  { id: 23, date: "2026-11-25", desc: "Weekly groceries — Market", category: "Groceries", amount: -150 },
  { id: 24, date: "2026-11-26", desc: "Water bill", category: "Utilities", amount: -45 },
  { id: 25, date: "2026-11-27", desc: "Fuel — Shell", category: "Transport", amount: -72 },
  { id: 26, date: "2026-11-28", desc: "Lunch out", category: "Dining", amount: -35 },
  { id: 27, date: "2026-11-29", desc: "Streaming subscription", category: "Entertainment", amount: -15 },
  { id: 28, date: "2026-11-29", desc: "Birthday gift", category: "Other", amount: -60 },
  { id: 29, date: "2026-11-30", desc: "Pet food", category: "Other", amount: -42 },
  { id: 30, date: "2026-11-30", desc: "Phone bill", category: "Utilities", amount: -55 },
  { id: 31, date: "2026-11-30", desc: "Home repair — tap", category: "Other", amount: -108 },
];

// Monthly history for the trend chart. November is deliberately absent:
// it is computed live from TRANSACTIONS so the chart can never disagree
// with the dashboard totals.
export const MONTHLY_HISTORY = [
  { month: "Jun", income: 5210, spent: 3740 },
  { month: "Jul", income: 5470, spent: 4015 },
  { month: "Aug", income: 5320, spent: 4180 },
  { month: "Sep", income: 5470, spent: 3820 },
  { month: "Oct", income: 5470, spent: 3965 },
];

export function money(n) {
  const sign = n < 0 ? "-$" : "$";
  return sign + Math.abs(n).toLocaleString("en-US");
}

export function totals(list) {
  let income = 0;
  let spent = 0;
  for (const tx of list) {
    if (tx.amount >= 0) income += tx.amount;
    else spent += -tx.amount;
  }
  return { income, spent, left: income - spent };
}

export function spentByCategory(list) {
  const byCat = {};
  for (const tx of list) {
    if (tx.amount >= 0) continue;
    byCat[tx.category] = (byCat[tx.category] || 0) + -tx.amount;
  }
  return byCat;
}

export function historyWithNovember(list) {
  const t = totals(list);
  const rows = MONTHLY_HISTORY.map((h) => ({ ...h }));
  rows.push({ month: "Nov", income: t.income, spent: t.spent });
  return rows;
}

export function averageSpentPerDay(list) {
  return totals(list).spent / 30;
}

export function overdueBills(bills) {
  // Fixed reference date: the last transaction day, 30 November 2026.
  // Using the system clock here would make the badges drift after November.
  const out = [];
  for (const bill of bills) {
    if (bill.paid) continue;
    const day = Number(bill.due.slice(8, 10));
    const daysOverdue = 30 - day;
    if (daysOverdue > 0) out.push({ ...bill, daysOverdue });
  }
  return out;
}

export function biggestExpense(list) {
  let best = null;
  for (const tx of list) {
    if (tx.amount >= 0) continue;
    if (!best || tx.amount < best.amount) best = tx;
  }
  return best;
}
