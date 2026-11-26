// Small SVG chart helpers — no library, no network, just geometry.
// Every chart is drawn from the household's own numbers in data.js.

export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// A donut: slices of spending by category. The centre carries the total.
export function donut(slices, total, size = 220) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const stroke = 30;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  let parts = "";
  for (const s of slices) {
    if (s.value <= 0) continue;
    const frac = s.value / total;
    const len = frac * circ;
    parts += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-dasharray="${len.toFixed(1)} ${(circ - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += len;
  }
  const legend = slices
    .map(
      (s) =>
        `<li><span class="dot" style="background:${s.color}"></span>${esc(s.name)} <b>$${s.value.toLocaleString("en-US", { maximumFractionDigits: 0 })}</b></li>`,
    )
    .join("");
  return `<div class="donut-wrap"><svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category">${parts}<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">$${total.toLocaleString("en-US", { maximumFractionDigits: 0 })}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-label">spent</text></svg><ul class="legend">${legend}</ul></div>`;
}

// Vertical bars: one bar per month, income as a faint bar behind spending.
export function monthBars(rows, width = 560, height = 220) {
  const padL = 44;
  const padB = 26;
  const padT = 12;
  const max = Math.max(...rows.map((r) => r.income)) * 1.05;
  const innerW = width - padL - 8;
  const innerH = height - padT - padB;
  const slot = innerW / rows.length;
  const barW = Math.min(34, slot * 0.32);
  let bars = "";
  let labels = "";
  rows.forEach((r, i) => {
    const x = padL + i * slot + slot / 2;
    const incH = (r.income / max) * innerH;
    const spH = (r.spent / max) * innerH;
    bars += `<rect x="${(x - barW - 3).toFixed(1)}" y="${(padT + innerH - incH).toFixed(1)}" width="${barW}" height="${incH.toFixed(1)}" rx="3" fill="#d8e4dc" />`;
    bars += `<rect x="${(x + 3).toFixed(1)}" y="${(padT + innerH - spH).toFixed(1)}" width="${barW}" height="${spH.toFixed(1)}" rx="3" fill="#2f6f4f" />`;
    labels += `<text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis">${esc(r.month)}${r.note ? "*" : ""}</text>`;
  });
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = padT + innerH * (1 - f);
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - 8}" y2="${y.toFixed(1)}" class="grid" /><text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="axis">$${Math.round((max * f) / 100) * 100}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Monthly spending against income">${grid}${bars}${labels}</svg>
  <p class="chart-key"><span class="key-swatch spent"></span> Spent <span class="key-swatch income"></span> Income ${rows.some((r) => r.note) ? '<span class="note">* November counted to the 26th</span>' : ""}</p>`;
}

// A thin line chart: spending over six months, with dots on each month.
export function lineChart(rows, width = 560, height = 200) {
  const padL = 44;
  const padB = 26;
  const padT = 16;
  const max = Math.max(...rows.map((r) => r.spent)) * 1.08;
  const min = Math.min(...rows.map((r) => r.spent)) * 0.92;
  const innerW = width - padL - 12;
  const innerH = height - padT - padB;
  const xs = rows.map((_, i) => padL + (i * innerW) / (rows.length - 1));
  const ys = rows.map((r) => padT + innerH * (1 - (r.spent - min) / (max - min)));
  const points = xs.map((x, i) => `${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
  const area = `${padL},${padT + innerH} ${points} ${xs[xs.length - 1].toFixed(1)},${padT + innerH}`;
  const dots = rows.map((r, i) => `<circle cx="${xs[i].toFixed(1)}" cy="${ys[i].toFixed(1)}" r="4.5" fill="#2f6f4f" /><text x="${xs[i].toFixed(1)}" y="${(ys[i] - 10).toFixed(1)}" text-anchor="middle" class="axis val">$${r.spent.toLocaleString("en-US")}</text><text x="${xs[i].toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis">${esc(r.month)}</text>`).join("");
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Spending trend over six months"><polygon points="${area}" fill="#dceadf" opacity="0.35" /><polyline points="${points}" fill="none" stroke="#2f6f4f" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />${dots}</svg>`;
}

// A horizontal budget bar: spent against the month's budget for one category.
export function budgetBar(spent, budget, color) {
  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
  const over = spent > budget;
  const cls = over ? "bar-fill over" : "bar-fill";
  return `<div class="bar-track"><div class="${cls}" style="width:${pct.toFixed(1)}%;background:${over ? "#c0392b" : color}"></div></div>`;
}
