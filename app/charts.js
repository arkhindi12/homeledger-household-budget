// HomeLedger charts — plain DOM bars and real SVG, no library, no network.
// The donut here is a genuine SVG donut (circle segments), not the stacked
// bar the old version called a donut.

export const PALETTE = [
  "#0f766e",
  "#65a30d",
  "#0284c7",
  "#7c3aed",
  "#d97706",
  "#db2777",
  "#dc2626",
  "#ea580c",
  "#475569",
  "#15803d",
];

function escText(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Horizontal bars, one row per item. Used for the category breakdown.
export function barChart(items, getValue, getLabel, fmt) {
  const top = items.reduce((m, it) => Math.max(m, getValue(it)), 1);
  const rows = items
    .map((it) => {
      const value = getValue(it);
      const pct = ((value / top) * 100).toFixed(1);
      return (
        '<div class="bar-row"><span class="bar-label">' +
        escText(getLabel(it)) +
        '</span><span class="bar-track"><span class="bar-fill" style="width:' +
        pct +
        '%"></span></span><span class="bar-value">' +
        escText(fmt(value)) +
        "</span></div>"
      );
    })
    .join("");
  return '<div class="bar-chart">' + rows + "</div>";
}

// Progress bar whose label tells the truth: the bar itself is capped at
// 100% wide, but the percentage shown is the real one (118%, not 100%).
export function progressBar(spent, limit) {
  const pct = limit > 0 ? (spent / limit) * 100 : 0;
  const width = Math.min(100, pct);
  const over = spent > limit;
  const shown = Math.round(pct);
  const label =
    "$" +
    spent.toLocaleString("en-US") +
    " of $" +
    limit.toLocaleString("en-US") +
    " — " +
    shown +
    "%" +
    (over ? " — over budget" : "");
  return (
    '<div class="progress"><span class="progress-fill' +
    (over ? " over" : "") +
    '" style="width:' +
    width +
    '%"></span></div><p class="progress-label">' +
    escText(label) +
    "</p>"
  );
}

// Real SVG donut: one <circle> arc per segment, total in the middle,
// legend with rounded percentages underneath.
export function donutSVG(items, getValue, getLabel) {
  const total = items.reduce((s, it) => s + getValue(it), 0) || 1;
  const radius = 70;
  const circle = 2 * Math.PI * radius;
  let offset = 0;
  const arcs = items
    .map((it, i) => {
      const share = getValue(it) / total;
      const len = share * circle;
      const color = PALETTE[i % PALETTE.length];
      const piece =
        '<circle cx="100" cy="100" r="' +
        radius +
        '" fill="none" stroke="' +
        color +
        '" stroke-width="34" stroke-dasharray="' +
        len.toFixed(1) +
        " " +
        (circle - len).toFixed(1) +
        '" stroke-dashoffset="' +
        (-offset).toFixed(1) +
        '" transform="rotate(-90 100 100)"><title>' +
        escText(getLabel(it)) +
        " — " +
        (share * 100).toFixed(1) +
        "%</title></circle>";
      offset += len;
      return piece;
    })
    .join("");
  const legend = items
    .map((it, i) => {
      const share = (getValue(it) / total) * 100;
      return (
        '<li><span class="dot" style="background:' +
        PALETTE[i % PALETTE.length] +
        '"></span>' +
        escText(getLabel(it)) +
        " — " +
        Math.round(share) +
        "%</li>"
      );
    })
    .join("");
  return (
    '<div class="donut-wrap"><svg class="donut-svg" viewBox="0 0 200 200" role="img" aria-label="Spending by category donut chart">' +
    arcs +
    '<text x="100" y="96" text-anchor="middle" class="donut-total">$' +
    total.toLocaleString("en-US") +
    '</text><text x="100" y="118" text-anchor="middle" class="donut-caption">spent in Nov</text></svg>' +
    '<ul class="donut-legend">' +
    legend +
    "</ul></div>"
  );
}

// Grouped SVG bar chart: two bars per month (income teal, spending amber),
// value labels on top of each bar, month labels below, light gridlines.
export function groupedBarChartSVG(history) {
  const width = 560;
  const height = 260;
  const padLeft = 48;
  const padBottom = 28;
  const padTop = 26;
  const plotW = width - padLeft - 8;
  const plotH = height - padTop - padBottom;
  const peak = history.reduce((m, h) => Math.max(m, h.income, h.spent), 0);
  const max = Math.ceil((peak * 1.08) / 2000) * 2000 || 2000;
  const scale = plotH / max;
  const groupW = plotW / history.length;
  const barW = Math.min(30, (groupW - 18) / 2);

  let grid = "";
  for (let step = 0; step <= 4; step++) {
    const value = (max / 4) * step;
    const y = padTop + plotH - value * scale;
    grid +=
      '<line x1="' +
      padLeft +
      '" y1="' +
      y.toFixed(1) +
      '" x2="' +
      (width - 8) +
      '" y2="' +
      y.toFixed(1) +
      '" class="chart-grid"/><text x="' +
      (padLeft - 6) +
      '" y="' +
      (y + 4).toFixed(1) +
      '" text-anchor="end" class="chart-axis">$' +
      value.toLocaleString("en-US") +
      "</text>";
  }

  let bars = "";
  history.forEach((h, i) => {
    const gx = padLeft + i * groupW + (groupW - barW * 2 - 6) / 2;
    const incomeH = h.income * scale;
    const spentH = h.spent * scale;
    bars +=
      '<rect x="' +
      gx.toFixed(1) +
      '" y="' +
      (padTop + plotH - incomeH).toFixed(1) +
      '" width="' +
      barW +
      '" height="' +
      incomeH.toFixed(1) +
      '" fill="#0f766e"><title>' +
      h.month +
      " income $" +
      h.income.toLocaleString("en-US") +
      "</title></rect>";
    bars +=
      '<rect x="' +
      (gx + barW + 6).toFixed(1) +
      '" y="' +
      (padTop + plotH - spentH).toFixed(1) +
      '" width="' +
      barW +
      '" height="' +
      spentH.toFixed(1) +
      '" fill="#d97706"><title>' +
      h.month +
      " spending $" +
      h.spent.toLocaleString("en-US") +
      "</title></rect>";
    bars +=
      '<text x="' +
      (gx + barW / 2).toFixed(1) +
      '" y="' +
      (padTop + plotH - incomeH - 5).toFixed(1) +
      '" text-anchor="middle" class="chart-value">' +
      h.income.toLocaleString("en-US") +
      "</text>";
    bars +=
      '<text x="' +
      (gx + barW + 6 + barW / 2).toFixed(1) +
      '" y="' +
      (padTop + plotH - spentH - 5).toFixed(1) +
      '" text-anchor="middle" class="chart-value">' +
      h.spent.toLocaleString("en-US") +
      "</text>";
    bars +=
      '<text x="' +
      (padLeft + i * groupW + groupW / 2).toFixed(1) +
      '" y="' +
      (height - 8) +
      '" text-anchor="middle" class="chart-axis">' +
      h.month +
      "</text>";
  });

  return (
    '<svg class="chart-svg" viewBox="0 0 ' +
    width +
    " " +
    height +
    '" role="img" aria-label="Income versus spending, last six months">' +
    grid +
    bars +
    '<g class="chart-legend"><rect x="' +
    (width - 150) +
    '" y="4" width="10" height="10" fill="#0f766e"/><text x="' +
    (width - 136) +
    '" y="13">Income</text><rect x="' +
    (width - 78) +
    '" y="4" width="10" height="10" fill="#d97706"/><text x="' +
    (width - 64) +
    '" y="13">Spending</text></g></svg>'
  );
}
