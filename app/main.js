// Boot: start the router, render the view, and wire up the controls.
// Controls are attached again after every render, so a re-render never
// leaves a button or a form without its listener.

import { state, subscribe, syncFromHash, load, setFilter, addTransaction, toggleBill, contributeGoal } from "./store.js";
import { render } from "./views.js";

const app = document.getElementById("app");

function paint() {
  app.innerHTML = render();

  for (const link of document.querySelectorAll(".nav-link")) {
    link.classList.toggle("active", link.dataset.route === state.route);
  }

  const categorySelect = document.getElementById("filter-category");
  if (categorySelect) {
    categorySelect.addEventListener("change", (event) => {
      setFilter(event.target.value, undefined);
    });
  }

  const textInput = document.getElementById("filter-text");
  if (textInput) {
    textInput.addEventListener("input", (event) => {
      setFilter(undefined, event.target.value);
    });
  }

  const form = document.getElementById("add-transaction");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const description = String(data.get("description") || "").trim();
      const category = String(data.get("category") || "Other");
      const amount = Number(data.get("amount"));
      if (description === "" || !Number.isFinite(amount) || amount === 0) return;
      addTransaction(description, category, amount);
      form.reset();
    });
  }

  for (const button of document.querySelectorAll("[data-bill]")) {
    button.addEventListener("click", () => toggleBill(button.dataset.bill));
  }

  for (const button of document.querySelectorAll("[data-goal]")) {
    button.addEventListener("click", () => {
      const amount = Number(button.dataset.amount || 100);
      contributeGoal(button.dataset.goal, amount);
    });
  }
}

export function init() {
  load();
  subscribe(paint);
  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();
}

init();
