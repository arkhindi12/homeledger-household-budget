// HomeLedger main — boots the router, renders views, wires up controls.
// Controls are wired after every render, so re-renders never lose them.

import { state, subscribe, syncFromHash, load, setFilter, addTransaction, toggleBill, contributeGoal } from "./store.js";
import { render } from "./views.js";

const app = document.getElementById("app");

function paint() {
  app.innerHTML = render();
  document.querySelectorAll(".nav-link").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("data-route") === state.route);
  });
  const catSel = document.getElementById("filter-category");
  if (catSel) catSel.addEventListener("change", (e) => setFilter(e.target.value, undefined));
  const text = document.getElementById("filter-text");
  if (text) text.addEventListener("input", (e) => setFilter(undefined, e.target.value));
  const form = document.getElementById("add-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const description = String(data.get("description") || "").trim();
      const category = String(data.get("category") || "Other");
      const amount = Number(data.get("amount"));
      if (!description || !Number.isFinite(amount) || amount === 0) return;
      addTransaction(description, category, amount);
      form.reset();
    });
  }
  document.querySelectorAll("[data-bill]").forEach((btn) => {
    btn.addEventListener("click", () => toggleBill(btn.getAttribute("data-bill")));
  });
  document.querySelectorAll("[data-goal]").forEach((btn) => {
    btn.addEventListener("click", () => contributeGoal(btn.getAttribute("data-goal"), Number(btn.getAttribute("data-amount") || 100)));
  });
}

export function init() {
  load();
  subscribe(paint);
  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();
}

init();
