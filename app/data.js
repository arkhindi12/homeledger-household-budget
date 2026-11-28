// HomeLedger data for the Alvarez household, November 2026.
// Income comes from four entries: salary 4200, freelance 850, a tax
// refund of 120 and savings interest of 300, which together make 5470.
// Spending is 27 entries totalling 3886, so 5470 minus 3886 leaves 1584.
// Every total shown anywhere in the app is computed from the transaction
// list below with the helpers at the bottom; no total is typed twice.

export const HOUSEHOLD = "Alvarez household";
export const MONTH = "November 2026";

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

export const TRANSACTIONS = [
  { id: 1, date: "2026-11-01", description: "Salary — Alvarez", category: "Income", amount: 4200 },
  { id: 2, date: "2026-11-03", description: "Rent — November", category: "Housing", amount: -1450 },
  { id: 3, date: "2026-11-04", description: "Weekly groceries — Market", category: "Groceries", amount: -320 },
  { id: 4, date: "2026-11-05", description: "Fuel — Shell", category: "Transport", amount: -65 },
  { id: 5, date: "2026-11-06", description: "Dinner out — Bistro", category: "Dining", amount: -48 },
  { id: 6, date: "2026-11-08", description: "Freelance design work", category: "Income", amount: 850 },
  { id: 7, date: "2026-11-09", description: "Electricity bill", category: "Utilities", amount: -120 },
  { id: 8, date: "2026-11-10", description: "Pharmacy", category: "Health", amount: -38 },
  { id: 9, date: "2026-11-11", description: "Weekly groceries — Market", category: "Groceries", amount: -180 },
  { id: 10, date: "2026-11-12", description: "Internet bill", category: "Utilities", amount: -60 },
  { id: 11, date: "2026-11-13", description: "Fuel — Shell", category: "Transport", amount: -58 },
  { id: 12, date: "2026-11-14", description: "Movie night", category: "Entertainment", amount: -28 },
  { id: 13, date: "2026-11-15", description: "Tax refund", category: "Income", amount: 120 },
  { id: 14, date: "2026-11-16", description: "Dentist check-up", category: "Health", amount: -90 },
  { id: 15, date: "2026-11-17", description: "Clothes — Zara", category: "Shopping", amount: -120 },
  { id: 16, date: "2026-11-18", description: "Weekly groceries — Market", category: "Groceries", amount: -210 },
  { id: 17, date: "2026-11-19", description: "Bus pass", category: "Transport", amount: -40 },
  { id: 18, date: "2026-11-20", description: "Car insurance", category: "Other", amount: -180 },
  { id: 19, date: "2026-11-21", description: "Dinner out — Sushi", category: "Dining", amount: -62 },
  { id: 20, date: "2026-11-22", description: "Interest — savings", category: "Income", amount: 300 },
  { id: 21, date: "2026-11-23", description: "Online course", category: "Education", amount: -150 },
  { id: 22, date: "2026-11-24", description: "Shoes", category: "Shopping", amount: -85 },
  { id: 23, date: "2026-11-25", description: "Weekly groceries — Market", category: "Groceries", amount: -150 },
  { id: 24, date: "2026-11-26", description: "Water bill", category: "Utilities", amount: -45 },
  { id: 25, date: "2026-11-27", description: "Fuel — Shell", category: "Transport", amount: -72 },
  { id: 26, date: "2026-11-28", description: "Lunch out", category: "Dining", amount: -35 },
  { id: 27, date: "2026-11-29", description: "Streaming subscription", category: "Entertainment", amount: -15 },
  { id: 28, date: "2026-11-29", description: "Birthday gift", category: "Other", amount: -60 },
  { id: 29, date: "2026-11-30", description: "Pet food", category: "Other", amount: -42 },
  { id: 30, date: "2026-11-30", description: "Phone bill", category: "Utilities", amount: -55 },
  { id: 31, date: "2026-11-30", description: "Home repair — tap", category: "Other", amount: -108 },
];

export function money(value) {
  const sign = value < 0 ? "-$" : "$";
  return sign + Math.abs(value).toLocaleString("en-US");
}

export function totals(list) {
  let income = 0;
  let spent = 0;
  for (const entry of list) {
    if (entry.amount > 0) {
      income += entry.amount;
    } else {
      spent += Math.abs(entry.amount);
    }
  }
  return { income, spent, left: income - spent };
}

export function spentByCategory(list) {
  const perCategory = {};
  for (const entry of list) {
    if (entry.amount >= 0) continue;
    const key = entry.category;
    perCategory[key] = (perCategory[key] || 0) + Math.abs(entry.amount);
  }
  return perCategory;
}
