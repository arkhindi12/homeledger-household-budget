// Plain DOM bar charts and a donut, with no library and no network.
// The donut is really a stacked horizontal bar plus a legend; the name
// stays because the rest of the app already calls it that.

const PALETTE = [
  "#1a5276",
  "#2e86c1",
  "#1e8449",
  "#b7950b",
  "#a569bd",
  "#ca6f1e",
  "#c0392b",
  "#148f77",
  "#5d6d7e",
];

export function barChart(items, getValue, getLabel, formatMoney) {
  const biggest = Math.max(1, ...items.map(getValue));
  const rows = items
    .map((item) => {
      const value = getValue(item);
      const width = ((value / biggest) * 100).toFixed(1);
      return (
        '<div class="bar-row">' +
        '<span class="bar-label">' + getLabel(item) + "</span>" +
        '<span class="bar-track"><span class="bar-fill" style="width: ' + width + '%"></span></span>' +
        '<span class="bar-value">' + formatMoney(value) + "</span>" +
        "</div>"
      );
    })
    .join("");
  return '<div class="bar-chart">' + rows + "</div>";
}

export function progressBar(spent, limit) {
  const percent = Math.min(100, (spent / limit) * 100);
  const over = spent > limit;
  const fillClass = over ? ' class="progress-fill over"' : ' class="progress-fill"';
  const label =
    "$" +
    spent.toLocaleString("en-US") +
    " of $" +
    limit.toLocaleString("en-US") +
    " (" +
    Math.round(percent) +
    "%)" +
    (over ? " — over budget" : "");
  return (
    '<div class="progress"><span' + fillClass + ' style="width: ' + percent + '%"></span></div>' +
    '<p class="progress-label">' + label + "</p>"
  );
}

export function donut(items, getValue, getLabel) {
  const total = Math.max(1, items.reduce((sum, item) => sum + getValue(item), 0));
  const segments = items
    .map((item, index) => {
      const share = ((getValue(item) / total) * 100).toFixed(1);
      const color = PALETTE[index % PALETTE.length];
      return (
        '<span class="donut-seg" style="width: ' +
        share +
        "%; background: " +
        color +
        '" title="' +
        getLabel(item) +
        " " +
        share +
        '%"></span>'
      );
    })
    .join("");
  const legend = items
    .map((item, index) => {
      const color = PALETTE[index % PALETTE.length];
      const percent = Math.round((getValue(item) / total) * 100);
      return (
        "<li>" +
        '<span class="dot" style="background: ' + color + '"></span>' +
        getLabel(item) +
        " " +
        percent +
        "%" +
        "</li>"
      );
    })
    .join("");
  return '<div class="donut"><div class="donut-bar">' + segments + '</div><ul class="donut-legend">' + legend + "</ul></div>";
}
