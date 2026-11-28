// Shared state plus the hash router, persisted to localStorage.
// Routes are: the empty hash for the dashboard, then transactions,
// budgets, goals, bills and reports, each after a hash and a slash.

import { TRANSACTIONS, GOALS, BILLS, BUDGETS } from "./data.js";

const STORAGE_KEY = "homeledger-v1";

const KNOWN_ROUTES = ["transactions", "budgets", "goals", "bills", "reports"];

export const state = {
  route: "dashboard",
  filterCategory: "All",
  filterText: "",
  transactions: TRANSACTIONS.map((item) => ({ ...item })),
  goals: GOALS.map((item) => ({ ...item })),
  bills: BILLS.map((item) => ({ ...item })),
  budgets: BUDGETS.map((item) => ({ ...item })),
};

const listeners = new Set();

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function save() {
  try {
    const snapshot = {
      transactions: state.transactions,
      goals: state.goals,
      bills: state.bills,
      budgets: state.budgets,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch (error) {
    // Private mode or a plain file URL can block storage; the
    // in-memory state keeps working on its own in that case.
  }
}

function notify() {
  save();
  for (const listener of listeners) {
    listener(state);
  }
}

export function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    return;
  }
  if (!raw) return;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    return;
  }
  if (!parsed || !Array.isArray(parsed.transactions) || parsed.transactions.length === 0) return;
  if (!Array.isArray(parsed.goals) || !Array.isArray(parsed.bills) || !Array.isArray(parsed.budgets)) return;
  state.transactions = parsed.transactions;
  state.goals = parsed.goals;
  state.bills = parsed.bills;
  state.budgets = parsed.budgets;
}

export function parseHash(hash) {
  const cleaned = hash.replace(/^#\/?/, "");
  if (KNOWN_ROUTES.includes(cleaned)) return cleaned;
  return "dashboard";
}

export function syncFromHash() {
  state.route = parseHash(window.location.hash);
  notify();
}

export function go(route) {
  window.location.hash = "#/" + route;
}

export function setFilter(category, text) {
  if (category !== undefined && category !== null) {
    state.filterCategory = category;
  }
  if (text !== undefined && text !== null) {
    state.filterText = text;
  }
  notify();
}

export function addTransaction(description, category, amount) {
  const highest = state.transactions.reduce((max, item) => Math.max(max, item.id), 0);
  const nextId = highest + 1;
  const today = new Date().toISOString().slice(0, 10);
  state.transactions.push({
    id: nextId,
    date: today,
    description,
    category,
    amount,
  });
  notify();
  return nextId;
}

export function toggleBill(id) {
  const bill = state.bills.find((item) => item.id === id);
  if (bill) {
    bill.paid = !bill.paid;
    notify();
  }
}

export function contributeGoal(id, amount) {
  const goal = state.goals.find((item) => item.id === id);
  if (goal) {
    goal.saved = Math.min(goal.target, goal.saved + amount);
    notify();
  }
}

export function setBudgetLimit(category, limit) {
  const budget = state.budgets.find((item) => item.category === category);
  if (budget) {
    budget.limit = limit;
    notify();
  }
}
