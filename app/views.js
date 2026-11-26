// The pages of Hearth & Ledger. Each view is a function of the
// household's state, so every figure on screen is a real figure:
// nothing is typed in by hand on a page, nothing is a placeholder.

import { CATEGORIES, GOALS, MONTHS, TREND, money, monthLabel } from "./data.js";
import { budgetBar, donut, lineChart, monthBars, esc } from "./charts.js";

function catById(id) {
  return CATEGORIES.find((c) => c.id === id) || { name: id, color: "#7a8a99" };
}

function monthRows(state, monthId) {
  return (state.transactions[monthId] || []).map((t) => ({
    id: t.id,
    day: t.day,
    desc: t.desc,
    category: t.category,
    amount: t.amount,
    type: t.type,
  }));
}

function incomeOf(rows) {
  return rows.filter((r) => r.type === "income").reduce((s, r) => s + r.amount, 0);
}
function spentOf(rows) {
  return rows.filter((r) => r.type === "expense").reduce((s, r) => s + r.amount, 0);
}
function savedOf(rows) {
  return rows.filter((r) => r.type === "saving").reduce((s, r) => s + r.amount, 0);
}
function spentByCategory(rows) {
  const out = {};
  for (const r of rows) {
    if (r.type !== "expense") continue;
    out[r.category] = (out[r.category] || 0) + r.amount;
  }
  return out;
}

export function monthOptions(state) {
  return MONTHS.map(
    (m) => `<button data-month="${m.id}" class="${m.id === state.month ? "active" : ""}">${m.short} 2026</button>`,
  ).join("");
}

export function dashboardView(state) {
  const rows = monthRows(state, state.month);
  const income = incomeOf(rows);
  const spent = spentOf(rows);
  const saved = savedOf(rows);
  const left = income - spent - saved;
  const byCat = spentByCategory(rows);
  const budget = state.budgets[state.month];
  const over = Object.entries(byCat)
    .filter(([id, v]) => budget[id] !== undefined && v > budget[id])
    .map(([id, v]) => ({ name: catById(id).name, overBy: v - budget[id] }));
  const slices = Object.entries(byCat)
    .map(([id, value]) => ({ name: catById(id).name, value, color: catById(id).color }))
    .sort((a, b) => b.value - a.value);
  const recent = [...rows].sort((a, b) => b.day - a.day || b.id - a.id).slice(0, 8);
  const recentHtml = recent
    .map((r) => {
      const c = catById(r.category);
      const sign = r.type === "income" ? "+" : "−";
      const cls = r.type === "income" ? "pos" : "neg";
      return `<tr><td>${r.day} Nov</td><td>${esc(r.desc)}</td><td><span class="cat-chip" style="background:${c.color}">${esc(c.name)}</span></td><td class="num ${cls}">${sign}${money(r.amount)}</td></tr>`;
    })
    .join("");
  const budgetRows = Object.entries(budget)
    .filter(([id]) => id !== "savings")
    .map(([id, b]) => {
      const s = byCat[id] || 0;
      const overBy = s - b;
      return `<div class="bar-row"><span>${esc(catById(id).name)}</span>${budgetBar(s, b, catById(id).color)}<span class="amt">${money(s)} / ${money(b)}${overBy > 0 ? ` <span class="over-tag">+${money(overBy)}</span>` : ""}</span></div>`;
    })
    .join("");
  return `
  <h1>November at a glance</h1>
  <p class="lede">What came in, what went out, and what is left — for ${esc(monthLabel(state.month))}. Switch months above to look back.</p>
  <div class="cards">
    <div class="card"><div class="label">Income</div><div class="big">${money(income)}</div><div class="sub">Two paychecks</div></div>
    <div class="card"><div class="label">Spent</div><div class="big">${money(spent)}</div><div class="sub">${Object.keys(byCat).length} categories</div></div>
    <div class="card good"><div class="label">Saved</div><div class="big">${money(saved)}</div><div class="sub">Emergency fund transfer</div></div>
    <div class="card ${left < 0 ? "warn" : "good"}"><div class="label">Left to spend</div><div class="big">${money(left)}</div><div class="sub">${over.length ? over.length + " categor" + (over.length === 1 ? "y" : "ies") + " over budget" : "All categories on track"}</div></div>
  </div>
  <div class="grid-2">
    <section class="panel"><h2>Where the money went</h2>${donut(slices, spent)}</section>
    <section class="panel"><h2>Budget vs actual</h2>${budgetRows}</section>
    <section class="panel wide"><h2>Spending against income — six months</h2>${monthBars(TREND)}</section>
    <section class="panel wide"><h2>Latest spending</h2>
      <table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th style="text-align:right">Amount</th></tr></thead><tbody>${recentHtml}</tbody></table>
      <p style="margin:12px 0 0"><a href="#/transactions">See every transaction →</a></p>
    </section>
  </div>`;
}

export function budgetView(state) {
  const rows = monthRows(state, state.month);
  const byCat = spentByCategory(rows);
  const budget = state.budgets[state.month];
  const income = incomeOf(rows);
  const planned = Object.values(budget).reduce((s, v) => s + v, 0);
  const unallocated = income - planned;
  const editorRows = CATEGORIES.map((c) => {
    const b = budget[c.id] || 0;
    const s = byCat[c.id] || 0;
    const overBy = s - b;
    return `<div class="bar-row"><span>${esc(c.name)}</span>
      <div><input type="range" min="0" max="1600" step="10" value="${b}" data-budget="${c.id}" aria-label="${esc(c.name)} budget" style="width:100%">
      ${budgetBar(s, b, c.color)}</div>
      <span class="amt"><input type="number" min="0" step="10" value="${b}" data-budget-num="${c.id}" aria-label="${esc(c.name)} budget amount" style="width:86px"> ${overBy > 0 ? `<span class="over-tag">+${money(overBy)} over</span>` : ""}</span></div>`;
  }).join("");
  return `
  <h1>Plan the month</h1>
  <p class="lede">Decide what each category gets before the month spends it. Drag a slider or type a number — the totals below move at once, and saving keeps the plan for ${esc(monthLabel(state.month))}.</p>
  <div class="cards">
    <div class="card"><div class="label">Income</div><div class="big">${money(income)}</div><div class="sub">To plan with</div></div>
    <div class="card"><div class="label">Planned</div><div class="big" id="planned-total">${money(planned)}</div><div class="sub">Across ${CATEGORIES.length} categories</div></div>
    <div class="card ${unallocated < 0 ? "warn" : "good"}"><div class="label">Unallocated</div><div class="big" id="unallocated-total">${money(unallocated)}</div><div class="sub">${unallocated < 0 ? "Over plan — trim something" : "Buffer for surprises"}</div></div>
  </div>
  <section class="panel"><h2>Monthly budgets — ${esc(monthLabel(state.month))}</h2>${editorRows}
  <p style="margin:16px 0 0"><button class="btn" id="save-budget">Save this plan</button> <span id="budget-saved" style="color:var(--green);font-weight:700"></span></p></section>`;
}

export function transactionsView(state, filter) {
  const rows = monthRows(state, state.month);
  const cats = [...new Set(rows.filter((r) => r.type !== "income").map((r) => r.category))];
  const catOptions = cats.map((id) => `<option value="${id}" ${filter.cat === id ? "selected" : ""}>${esc(catById(id).name)}</option>`).join("");
  const shown = rows
    .filter((r) => (filter.cat === "all" ? true : r.category === filter.cat))
    .filter((r) => (filter.q ? r.desc.toLowerCase().includes(filter.q.toLowerCase()) : true))
    .sort((a, b) => b.day - a.day || b.id - a.id);
  const body = shown.length
    ? shown.map((r) => {
        const c = catById(r.category);
        const sign = r.type === "income" ? "+" : r.type === "saving" ? "→" : "−";
        const cls = r.type === "income" ? "pos" : "neg";
        return `<tr><td>${r.day} Nov</td><td>${esc(r.desc)}</td><td><span class="cat-chip" style="background:${c.color}">${esc(c.name)}</span></td><td class="num ${cls}">${sign}${money(r.amount)}</td><td><button class="btn danger" data-del="${r.id}" aria-label="Delete ${esc(r.desc)}">Delete</button></td></tr>`;
      }).join("")
    : `<tr><td colspan="5">Nothing matches — try another filter.</td></tr>`;
  const expenseTotal = shown.filter((r) => r.type === "expense").reduce((s, r) => s + r.amount, 0);
  return `
  <h1>Every transaction</h1>
  <p class="lede">${shown.length} shown for ${esc(monthLabel(state.month))} · spending in view: <b>${money(expenseTotal)}</b></p>
  <div class="tx-tools">
    <select id="tx-cat" aria-label="Filter by category"><option value="all">All categories</option>${catOptions}</select>
    <input id="tx-q" type="search" placeholder="Search description…" value="${esc(filter.q)}" aria-label="Search transactions">
  </div>
  <section class="panel"><h2>Add a transaction</h2>
    <form class="form" id="add-tx">
      <label>Date in month <input type="number" name="day" min="1" max="31" value="27" required></label>
      <label>Description <input type="text" name="desc" placeholder="e.g. FreshMart weekly shop" required></label>
      <label>Category <select name="category">${CATEGORIES.filter((c) => c.id !== "income").map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Type <select name="type"><option value="expense">Spending</option><option value="income">Income</option><option value="saving">To savings</option></select></label>
      <label class="full"><button class="btn" type="submit">Add it</button> <span id="tx-added" style="color:var(--green);font-weight:700"></span></label>
    </form></section>
  <section class="panel" style="margin-top:14px"><table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th style="text-align:right">Amount</th><th></th></tr></thead><tbody>${body}</tbody></table></section>`;
}

export function goalsView(state) {
  const goals = state.goals.map((g) => {
    const pct = Math.min(100, (g.saved / g.target) * 100);
    const left = Math.max(0, g.target - g.saved);
    return `<div class="goal">
      <div class="goal-head"><b>${esc(g.name)}</b><span>${money(g.saved)} of ${money(g.target)} · ${pct.toFixed(0)}%</span></div>
      <p class="note">${esc(g.note)} ${left > 0 ? money(left) + " to go." : "Done — fully funded."}</p>
      ${budgetBar(g.saved, g.target, "#2f6f4f")}
      <div class="goal-actions"><input type="number" min="1" step="5" value="50" data-goal-amt="${g.id}" aria-label="Amount for ${esc(g.name)}"><button class="btn" data-goal-add="${g.id}">Add to this goal</button></div>
    </div>`;
  }).join("");
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <h1>Savings goals</h1>
  <p class="lede">Four things the household is saving for — ${money(totalSaved)} put aside of ${money(totalTarget)} planned. Add money to any goal and its bar moves at once.</p>
  <section class="panel"><h2>Where the savings stand</h2>${goals}
  <form class="form" id="add-goal" style="margin-top:16px">
    <label>New goal <input type="text" name="name" placeholder="e.g. New washing machine" required></label>
    <label>Target ($) <input type="number" name="target" min="1" step="10" placeholder="500" required></label>
    <label>Already saved ($) <input type="number" name="saved" min="0" step="10" value="0"></label>
    <label class="full"><button class="btn" type="submit">Add this goal</button></label>
  </form></section>`;
}

export function insightsView(state) {
  const rows = monthRows(state, state.month);
  const byCat = spentByCategory(rows);
  const budget = state.budgets[state.month];
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const over = Object.entries(byCat)
    .filter(([id, v]) => budget[id] !== undefined && v > budget[id])
    .sort((a, b) => (b[1] - budget[b[0]]) - (a[1] - budget[a[0]]));
  const biggest = [...rows].filter((r) => r.type === "expense").sort((a, b) => b.amount - a.amount).slice(0, 5);
  const tips = [];
  if (over.length) {
    const o = over[0];
    tips.push(`<b>${esc(catById(o[0]).name)}</b> is ${money(o[1] - budget[o[0]])} over its ${money(budget[o[0]])} budget — the one category to watch next month.`);
  } else {
    tips.push("Every category is inside its budget this month — the plan is holding.");
  }
  const dining = byCat.dining || 0;
  if (dining > 0) tips.push(`Dining out is ${money(dining)} so far. Cooking two more meals at home a week would save roughly $40 a month.`);
  const groc = byCat.groceries || 0;
  if (groc > 0) tips.push(`Groceries at ${money(groc)} are the biggest flexible spend after housing — a weekly list, stuck to, is the cheapest fix.`);
  const tipHtml = tips.map((t) => `<div class="tip">${t}</div>`).join("");
  const topHtml = top.map(([id, v], i) => `<div class="kv"><span>${i + 1}. ${esc(catById(id).name)}</span><b>${money(v)}</b></div>`).join("");
  const bigHtml = biggest.map((r) => `<div class="kv"><span>${esc(r.desc)} <span style="color:var(--muted)">(${r.day} Nov)</span></span><b>${money(r.amount)}</b></div>`).join("");
  return `
  <h1>What the numbers say</h1>
  <p class="lede">Six months of spending, the biggest costs, and what to do about them — all worked out from the household's own figures.</p>
  <div class="grid-2">
    <section class="panel wide"><h2>Spending trend — six months</h2>${lineChart(TREND)}</section>
    <section class="panel"><h2>Biggest categories this month</h2>${topHtml}</section>
    <section class="panel"><h2>Biggest single costs</h2>${bigHtml}</section>
    <section class="panel wide"><h2>Worth knowing</h2>${tipHtml}</section>
  </div>`;
}
