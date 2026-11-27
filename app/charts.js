// HomeLedger charts — plain DOM bars and a donut, no libraries, no network.

export function barChart(items, valueFn, labelFn, moneyFn) {
  const max = Math.max(1, ...items.map((it) => valueFn(it)));
  const rows = items.map((it) => {
    const v = valueFn(it);
    const pct = (v / max) * 100;
    return `<div class="bar-row"><span class="bar-label">${labelFn(it)}</span>` +
      `<span class="bar-track"><span class="bar-fill" style="width:${pct.toFixed(1)}%"></span></span>` +
      `<span class="bar-value">${moneyFn(v)}</span></div>`;
  });
  return `<div class="bar-chart">${rows.join("")}</div>`;
}

export function progressBar(used, limit) {
  const pct = Math.min(100, (used / limit) * 100);
  const over = used > limit;
  return `<div class="progress"><span class="progress-fill${over ? " over" : ""}" style="width:${pct.toFixed(1)}%"></span></div>` +
    `<p class="progress-label">$${used.toLocaleString("en-US")} of $${limit.toLocaleString("en-US")} — ${pct.toFixed(0)}%${over ? " — over budget!" : ""}</p>`;
}

export function donut(items, valueFn, labelFn) {
  // A simple stacked horizontal bar that reads like a donut's legend:
  // each segment's width is its share of the total, with a colour per slice.
  const total = items.reduce((s, it) => s + valueFn(it), 0) || 1;
  const colours = ["#1a5276", "#2e86c1", "#1e8449", "#b7950b", "#a569bd", "#ca6f1e", "#c0392b", "#148f77", "#5d6d7e"];
  const segments = items.map((it, i) => {
    const pct = (valueFn(it) / total) * 100;
    return `<span class="donut-seg" style="width:${pct.toFixed(1)}%;background:${colours[i % colours.length]}" title="${labelFn(it)} ${pct.toFixed(1)}%"></span>`;
  }).join("");
  const legend = items.map((it, i) => {
    const pct = (valueFn(it) / total) * 100;
    return `<li><span class="dot" style="background:${colours[i % colours.length]}"></span>${labelFn(it)} — ${pct.toFixed(0)}%</li>`;
  }).join("");
  return `<div class="donut"><div class="donut-bar">${segments}</div><ul class="donut-legend">${legend}</ul></div>`;
}
