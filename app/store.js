// HomeLedger shared state: hash routing plus persistence.
// Everything the user changes (transactions, goals, bills, budget limits)
// is saved to localStorage under one key and reloaded on the next visit.
// If storage is unavailable the app keeps working in memory.

import { TRANSACTIONS, GOALS, BILLS, BUDGETS } from "./data.js";

export const STORAGE_KEY = "homeledger-v1";

export const ROUTES = ["transactions", "budgets", "goals", "bills", "reports"];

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

function save() {
  try {
    const snapshot = {
      transactions: state.transactions,
      goals: state.goals,
      bills: state.bills,
      budgets: state.budgets,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch (e) {
    // Private mode or file:// without storage: keep going in memory.
  }
}

function notify() {
  save();
  for (const fn of listeners) fn(state);
}

export function load() {
  let raw = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    return;
  }
  if (!raw) return;
  let saved = null;
  try {
    saved = JSON.parse(raw);
  } catch (e) {
    return;
  }
  if (!saved || !Array.isArray(saved.transactions) || saved.transactions.length === 0) return;
  if (!Array.isArray(saved.goals) || !Array.isArray(saved.bills) || !Array.isArray(saved.budgets)) return;
  state.transactions = saved.transactions;
  state.goals = saved.goals;
  state.bills = saved.bills;
  state.budgets = saved.budgets;
}

export function parseHash(hash) {
  const cleaned = String(hash || "").replace(/^#\/?/, "");
  return ROUTES.includes(cleaned) ? cleaned : "dashboard";
}

export function syncFromHash() {
  state.route = parseHash(window.location.hash);
  notify();
}

export function go(route) {
  window.location.hash = "#/" + route;
}

export function setFilter(category, text) {
  if (category !== undefined) state.filterCategory = category;
  if (text !== undefined) state.filterText = text;
  notify();
}

function isNovemberDate(date) {
  return typeof date === "string" && date >= "2026-11-01" && date <= "2026-11-30";
}

export function addTransaction(desc, category, amount, date) {
  if (!isNovemberDate(date)) return null;
  const nextId = state.transactions.reduce((m, t) => Math.max(m, t.id), 0) + 1;
  const tx = { id: nextId, date, desc: String(desc).trim(), category, amount };
  state.transactions.push(tx);
  notify();
  return nextId;
}

export function deleteTransaction(id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== Number(id));
  if (state.transactions.length !== before) notify();
}

export function toggleBill(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return;
  bill.paid = !bill.paid;
  notify();
}

export function contributeGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return;
  const add = Number(amount) || 0;
  if (add <= 0) return;
  goal.saved = Math.min(goal.target, goal.saved + add);
  notify();
}

export function addGoal(name, target) {
  const clean = String(name || "").trim();
  const goalTarget = Number(target);
  if (!clean || !Number.isFinite(goalTarget) || goalTarget <= 0) return null;
  const id = "g" + Date.now().toString(36);
  state.goals.push({ id, name: clean, saved: 0, target: Math.round(goalTarget) });
  notify();
  return id;
}

export function setBudgetLimit(category, limit) {
  const budget = state.budgets.find((b) => b.category === category);
  if (!budget) return;
  const value = Number(limit);
  if (!Number.isFinite(value) || value < 0) return;
  budget.limit = value;
  notify();
}

export function resetData() {
  state.transactions = TRANSACTIONS.map((t) => ({ ...t }));
  state.goals = GOALS.map((g) => ({ ...g }));
  state.bills = BILLS.map((b) => ({ ...b }));
  state.budgets = BUDGETS.map((b) => ({ ...b }));
  state.filterCategory = "All";
  state.filterText = "";
  notify();
}
