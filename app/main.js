// HomeLedger boot: render on every state change and wire every control
// fresh after each render, so a re-render never loses a button.

import {
  state,
  subscribe,
  syncFromHash,
  load,
  setFilter,
  addTransaction,
  deleteTransaction,
  toggleBill,
  contributeGoal,
  addGoal,
  setBudgetLimit,
  resetData,
} from "./store.js";
import { render } from "./views.js";

const app = document.getElementById("app");

function paint() {
  app.innerHTML = render();
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === state.route);
  });

  const catFilter = document.getElementById("catFilter");
  if (catFilter) {
    catFilter.addEventListener("change", () => setFilter(catFilter.value, undefined));
  }
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => setFilter(undefined, q.value));
  }

  const addForm = document.getElementById("addTx");
  if (addForm) {
    addForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const data = new FormData(addForm);
      const desc = String(data.get("desc") || "").trim();
      const category = String(data.get("category") || "Other");
      const amount = Number(data.get("amount"));
      const date = String(data.get("date") || "");
      if (!desc || !Number.isFinite(amount) || amount === 0) return;
      const id = addTransaction(desc, category, amount, date);
      if (id !== null) addForm.reset();
    });
  }

  const goalForm = document.getElementById("addGoal");
  if (goalForm) {
    goalForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const data = new FormData(goalForm);
      const id = addGoal(String(data.get("name") || ""), Number(data.get("target")));
      if (id !== null) goalForm.reset();
    });
  }

  document.querySelectorAll("[data-bill]").forEach((btn) => {
    btn.addEventListener("click", () => toggleBill(btn.dataset.bill));
  });
  document.querySelectorAll("[data-goal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.querySelector('[data-goal-amount="' + btn.dataset.goal + '"]');
      const amount = input ? Number(input.value) : 100;
      contributeGoal(btn.dataset.goal, amount);
    });
  });
  document.querySelectorAll("[data-budget-save]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.querySelector('[data-budget-category="' + btn.dataset.budgetSave + '"]');
      if (input) setBudgetLimit(btn.dataset.budgetSave, Number(input.value));
    });
  });
  document.querySelectorAll("[data-delete-tx]").forEach((btn) => {
    btn.addEventListener("click", () => deleteTransaction(btn.dataset.deleteTx));
  });
  document.querySelectorAll('[data-action="reset-data"]').forEach((btn) => {
    btn.addEventListener("click", () => resetData());
  });
}

export function init() {
  load();
  subscribe(paint);
  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();
}

init();
