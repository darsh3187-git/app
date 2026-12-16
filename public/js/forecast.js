let lastForecastData = null;

document.addEventListener("DOMContentLoaded", async () => {
  const user = await requireUserSession(["buyer", "farmer"]);
  if (!user) return;
  document.getElementById("forecastForm").addEventListener("submit", (e) => {
    e.preventDefault();
    loadForecast();
  });
  window.addEventListener("krishisetu:langchange", () => {
    if (lastForecastData) renderForecast(lastForecastData);
  });
  loadForecast();
});

async function loadForecast() {
  hideAlert("fcAlert");
  const crop = encodeURIComponent(document.getElementById("fcCrop").value);
  const horizon = document.getElementById("fcHorizon").value;
  try {
    const data = await apiFetch(`/api/forecast?crop=${crop}&horizon=${horizon}`);
    lastForecastData = data;
    renderForecast(data);
  } catch (err) {
    showAlert("fcAlert", err.message, "error");
  }
}

function renderForecast(data) {
  document.getElementById("fcKpis").innerHTML = `
    <div class="kpi"><div class="label">${t("th_pred")}</div><div class="value">${data.metrics.expected_total_kg} kg</div></div>
    <div class="kpi"><div class="label">${t("th_date")} (Peak)</div><div class="value">${data.metrics.peak_date}</div></div>
    <div class="kpi"><div class="label">Peak</div><div class="value">${data.metrics.peak_kg} kg</div></div>
    <div class="kpi"><div class="label">MAPE</div><div class="value">${data.metrics.mape_percent}%</div></div>
  `;
  document.getElementById("fcRecommendation").textContent = `${data.recommendation} (${data.model})`;
  renderSvgChart(data.forecasts);

  document.getElementById("fcTableBody").innerHTML = data.forecasts
    .map(
      (f) => `
      <tr>
        <td>${t("th_day")} ${f.day}</td>
        <td>${f.date}</td>
        <td><strong>${f.predicted_kg} kg</strong></td>
        <td class="muted">${f.lower_90} – ${f.upper_90} kg</td>
      </tr>`
    )
    .join("");
}

function renderSvgChart(points) {
  const w = 640;
  const h = 220;
  const pad = 32;
  const maxVal = Math.max(...points.map((p) => p.upper_90), 50);
  const stepX = (w - pad * 2) / Math.max(1, points.length - 1);
  const y = (val) => h - pad - (val / maxVal) * (h - pad * 2);

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${(pad + i * stepX).toFixed(1)},${y(p.predicted_kg).toFixed(1)}`)
    .join(" ");

  const upper = points.map((p, i) => `${(pad + i * stepX).toFixed(1)},${y(p.upper_90).toFixed(1)}`);
  const lower = [...points].reverse().map((p, i) => `${(pad + (points.length - 1 - i) * stepX).toFixed(1)},${y(p.lower_90).toFixed(1)}`);
  const bandPoints = [...upper, ...lower].join(" ");

  const dots = points
    .map((p, i) => {
      const cx = (pad + i * stepX).toFixed(1);
      const cy = y(p.predicted_kg).toFixed(1);
      return `<circle cx="${cx}" cy="${cy}" r="4" fill="#1b5e36" /><text x="${cx}" y="${h - 10}" text-anchor="middle" font-size="10" fill="#5b6d62">D${p.day}</text>`;
    })
    .join("");

  document.getElementById("fcChart").innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;background:#fbfdfb;border:1px solid #d5e3da;border-radius:10px;">
      <polygon points="${bandPoints}" fill="rgba(27,94,54,0.14)" />
      <path d="${linePath}" fill="none" stroke="#1b5e36" stroke-width="3" />
      ${dots}
    </svg>
  `;
}
