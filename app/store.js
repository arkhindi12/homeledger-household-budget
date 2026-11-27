// HomeLedger store — hash router + shared state, persisted to localStorage.
// Routes: #/ (dashboard), #/transactions, #/budgets, #/goals, #/bills, #/reports

import { TRANSACTIONS, GOALS, BILLS, BUDGETS } from "./data.js";

const KEY = "homeledger-v1";

export const state = {
  route: "dashboard",
  filterCategory: "All",
  filterText: "",
  transactions: TRANSACTIONS.map((t) => ({ ...t })),
  goals: GOALS.map((g) => ({ ...g })),
  bills: BILLS.map((b) => ({ ...b })),
  budgets: BUDGETS.map((b) => ({ ...b })),
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  save();
  listeners.forEach((fn) => fn(state));
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({
      transactions: state.transactions,
      goals: state.goals,
      bills: state.bills,
      budgets: state.budgets,
    }));
  } catch {
    // localStorage may be unavailable (private mode, file://) — keep in-memory state.
  }
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.transactions) && saved.transactions.length > 0) state.transactions = saved.transactions;
    if (Array.isArray(saved.goals)) state.goals = saved.goals;
    if (Array.isArray(saved.bills)) state.bills = saved.bills;
    if (Array.isArray(saved.budgets)) state.budgets = saved.budgets;
  } catch {
    // Corrupt saved state — start fresh from the seed data.
  }
}

export function parseHash(hash) {
  const path = (hash || "#/").replace(/^#\/?/, "");
  const known = ["transactions", "budgets", "goals", "bills", "reports"];
  return known.includes(path) ? path : "dashboard";
}

export function syncFromHash() {
  state.route = parseHash(window.location.hash);
  notify();
}

export function go(route) {
  window.location.hash = `#/${route}`;
}

export function setFilter(category, text) {
  if (category !== undefined) state.filterCategory = category;
  if (text !== undefined) state.filterText = text;
  notify();
}

export function addTransaction(description, category, amount) {
  const nextId = Math.max(0, ...state.transactions.map((t) => t.id)) + 1;
  const today = new Date().toISOString().slice(0, 10);
  state.transactions.push({ id: nextId, date: today, description, category, amount });
  notify();
  return nextId;
}

export function toggleBill(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (bill) bill.paid = !bill.paid;
  notify();
}

export function contributeGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (goal) goal.saved = Math.min(goal.target, goal.saved + amount);
  notify();
}

export function setBudgetLimit(category, limit) {
  const found = state.budgets && state.budgets.find((b) => b.category === category);
  if (found) found.limit = limit;
  notify();
}
