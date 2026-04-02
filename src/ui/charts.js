function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeSeries(series, height) {
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;

  return series.map((value, index) => ({
    x: index,
    y: height - ((value - min) / span) * height
  }));
}

export function renderLineChart(series, { width = 100, height = 32, tone = "teal" } = {}) {
  if (!series?.length) {
    return "";
  }

  const points = normalizeSeries(series, height);
  const step = width / Math.max(points.length - 1, 1);
  const path = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${round(point.x * step)} ${round(point.y)}`)
    .join(" ");
  const area = `${path} L ${width} ${height} L 0 ${height} Z`;

  return `
    <svg viewBox="0 0 ${width} ${height}" class="line-chart line-chart-${tone}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${area}" class="line-chart-area"></path>
      <path d="${path}" class="line-chart-path"></path>
    </svg>
  `;
}

export function renderRiskMeter(value) {
  const capped = clamp(value, 1, 10);
  const bars = Array.from({ length: 10 }, (_, index) => {
    const active = index < capped ? "risk-segment active" : "risk-segment";
    return `<span class="${active}"></span>`;
  }).join("");

  return `<div class="risk-meter">${bars}</div>`;
}

export function renderWaterfall(items) {
  const max = Math.max(...items.map((item) => Math.abs(item.value)), 1);

  return items
    .map((item) => {
      const width = clamp((Math.abs(item.value) / max) * 100, 8, 100);
      const tone = item.value >= 0 ? "positive" : "negative";

      return `
        <div class="waterfall-row">
          <span>${item.label}</span>
          <div class="waterfall-bar">
            <span class="waterfall-fill ${tone}" style="width:${width}%"></span>
          </div>
          <strong>${formatSignedCurrency(item.value)}</strong>
        </div>
      `;
    })
    .join("");
}

export function heatCellStyle(value, positive = true) {
  const opacity = clamp(Math.abs(value) / (positive ? 100 : 1), 0.12, 0.96);
  return positive
    ? `background: rgba(18, 203, 173, ${opacity});`
    : `background: rgba(255, 106, 77, ${opacity});`;
}

export function formatSignedCurrency(value) {
  const sign = value >= 0 ? "+" : "-";
  return `${sign}$${Math.abs(value).toFixed(2)}`;
}

function round(value) {
  return Number(value.toFixed(2));
}
