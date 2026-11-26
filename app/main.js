// Hearth & Ledger — the part that makes the site work.
// State lives in localStorage when the browser allows it, and falls
// back to the seed figures in data.js. Every control on every page
// changes the state and re-renders: nothing is for show.

import { BUDGETS, CATEGORIES, GOALS, TRANSACTIONS, money } from "./data.js";
import { budgetView, dashboardView, goalsView, insightsView, monthOptions, transactionsView } from "./views.js";

const STORE_KEY = "hearth-ledger-v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && saved.transactions && saved.budgets && saved.goals) return saved;
    }
  } catch {
    // No storage (private mode, blocked cookies): the seed data stands.
  }
  return seedState();
}

function seedState() {
  const transactions = {};
  for (const [month, list] of Object.entries(TRANSACTIONS)) {
    transactions[month] = list.map((t, i) => ({
      id: `${month}-${i + 1}`,
      day: t[0],
      desc: t[1],
      category: t[2],
      amount: t[3],
      type: t[4],
    }));
  }
  const budgets = {};
  for (const [month, b] of Object.entries(BUDGETS)) budgets[month] = { ...b };
  return {
    month: "2026-11",
    transactions,
    budgets,
    goals: GOALS.map((g) => ({ ...g })),
  };
}

function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable: the page still works for this visit.
  }
}

const state = loadState();
let txFilter = { cat: "all", q: "" };

// Remember where the household was, so a reload returns to the same
// page instead of always dropping back on the dashboard.
const LAST_ROUTE_KEY = "hearth-ledger-route";
function restoreRoute() {
  if (location.hash) return;
  try {
    const saved = sessionStorage.getItem(LAST_ROUTE_KEY);
    if (saved && ["budget", "transactions", "goals", "insights"].includes(saved)) {
      location.hash = "#/" + saved;
    }
  } catch {
    // No stored route to restore.
  }
}
restoreRoute();

function currentRoute() {
  const hash = location.hash || "#/";
  if (hash.startsWith("#/budget")) return "budget";
  if (hash.startsWith("#/transactions")) return "transactions";
  if (hash.startsWith("#/goals")) return "goals";
  if (hash.startsWith("#/insights")) return "insights";
  return "dashboard";
}

function render() {
  const route = currentRoute();
  try {
    sessionStorage.setItem(LAST_ROUTE_KEY, route);
  } catch {
    // Storage unavailable: the page still works for this visit.
  }
  document.querySelectorAll("nav a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#/" + (route === "dashboard" ? "" : route));
  });
  const view = document.getElementById("view");
  const switcher = `<div class="month-switch" role="group" aria-label="Choose a month">${monthOptions(state)}</div>`;
  if (route === "budget") view.innerHTML = switcher + budgetView(state);
  else if (route === "transactions") view.innerHTML = switcher + transactionsView(state, txFilter);
  else if (route === "goals") view.innerHTML = goalsView(state);
  else if (route === "insights") view.innerHTML = insightsView(state);
  else view.innerHTML = switcher + dashboardView(state);
  wire(view, route);
  window.scrollTo(0, 0);
}

function wire(view, route) {
  view.querySelectorAll("[data-month]").forEach((b) => {
    b.addEventListener("click", () => {
      state.month = b.getAttribute("data-month");
      saveState(state);
      render();
    });
  });
  if (route === "budget") wireBudget(view);
  if (route === "transactions") wireTransactions(view);
  if (route === "goals") wireGoals(view);
}

function wireBudget(view) {
  const income = state.transactions[state.month]
    .filter((r) => r.type === "income")
    .reduce((s, r) => s + r.amount, 0);
  const refreshTotals = () => {
    const planned = Object.values(state.budgets[state.month]).reduce((s, v) => s + v, 0);
    const plannedEl = document.getElementById("planned-total");
    const unallocEl = document.getElementById("unallocated-total");
    if (plannedEl) plannedEl.textContent = money(planned);
    if (unallocEl) {
      unallocEl.textContent = money(income - planned);
      unallocEl.parentElement.classList.toggle("warn", income - planned < 0);
      unallocEl.parentElement.classList.toggle("good", income - planned >= 0);
    }
  };
  view.querySelectorAll("[data-budget]").forEach((slider) => {
    slider.addEventListener("input", () => {
      const id = slider.getAttribute("data-budget");
      const num = view.querySelector(`[data-budget-num="${id}"]`);
      if (num) num.value = slider.value;
      state.budgets[state.month][id] = Number(slider.value);
      refreshTotals();
    });
  });
  view.querySelectorAll("[data-budget-num]").forEach((num) => {
    num.addEventListener("change", () => {
      const id = num.getAttribute("data-budget-num");
      const slider = view.querySelector(`[data-budget="${id}"]`);
      const v = Math.max(0, Number(num.value) || 0);
      if (slider) slider.value = v;
      state.budgets[state.month][id] = v;
      refreshTotals();
    });
  });
  const saveBtn = document.getElementById("save-budget");
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      saveState(state);
      const note = document.getElementById("budget-saved");
      if (note) note.textContent = "Saved.";
      render();
    });
  }
}

function wireTransactions(view) {
  const cat = document.getElementById("tx-cat");
  const q = document.getElementById("tx-q");
  if (cat) cat.addEventListener("change", () => { txFilter.cat = cat.value; render(); });
  if (q) q.addEventListener("input", () => { txFilter.q = q.value; render(); });
  view.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-del");
      state.transactions[state.month] = state.transactions[state.month].filter((t) => t.id !== id);
      saveState(state);
      render();
    });
  });
  const form = document.getElementById("add-tx");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const day = Math.min(31, Math.max(1, Number(data.get("day")) || 1));
      const amount = Number(data.get("amount"));
      if (!amount || amount <= 0) return;
      const list = state.transactions[state.month];
      list.push({
        id: `${state.month}-u${Date.now()}`,
        day,
        desc: String(data.get("desc") || "Untitled").trim() || "Untitled",
        category: String(data.get("category")),
        amount,
        type: String(data.get("type")),
      });
      saveState(state);
      render();
      const note = document.getElementById("tx-added");
      if (note) note.textContent = "Added.";
    });
  }
}

function wireGoals(view) {
  view.querySelectorAll("[data-goal-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-goal-add");
      const input = view.querySelector(`[data-goal-amt="${id}"]`);
      const amount = Number(input ? input.value : 0);
      if (!amount || amount <= 0) return;
      const goal = state.goals.find((g) => g.id === id);
      if (goal) {
        goal.saved = Math.min(goal.target, goal.saved + amount);
        saveState(state);
        render();
      }
    });
  });
  const form = document.getElementById("add-goal");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const target = Number(data.get("target"));
      const saved = Math.max(0, Number(data.get("saved")) || 0);
      if (!name || !target || target <= 0) return;
      state.goals.push({
        id: `goal-${Date.now()}`,
        name,
        target,
        saved: Math.min(saved, target),
        note: "Added by the household.",
      });
      saveState(state);
      render();
    });
  }
}

window.addEventListener("hashchange", render);
render();

// The footer reset: clears what the household stored and puts the
// seed figures back, so the demo can start over.
document.getElementById("reset-demo").addEventListener("click", () => {
  try {
    localStorage.removeItem(STORE_KEY);
  } catch {
    // Nothing stored to clear.
  }
  location.hash = "#/";
  location.reload();
});
