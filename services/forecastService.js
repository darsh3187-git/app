const { query } = require("../database/db");

// Baseline weekly demand profiles (kg/day) used when a crop has fewer than 14 days of live orders
const BASELINE_PROFILES = {
  tomato: [210, 225, 218, 240, 265, 310, 295, 220, 232, 228, 248, 275, 322, 305],
  onion: [180, 188, 185, 195, 210, 245, 235, 190, 195, 192, 205, 220, 255, 242],
  potato: [160, 165, 162, 170, 185, 210, 205, 168, 172, 170, 178, 192, 218, 212],
  banana: [140, 148, 152, 160, 182, 215, 208, 146, 155, 158, 166, 190, 224, 216],
  ragi: [95, 98, 102, 105, 112, 128, 122, 100, 104, 108, 110, 118, 134, 126],
  rice: [240, 248, 245, 255, 270, 305, 295, 250, 256, 252, 264, 280, 315, 304],
};

function holtWintersAdditive(series, seasonLen = 7, horizon = 7, alpha = 0.35, beta = 0.12, gamma = 0.28) {
  const n = series.length;
  if (n < seasonLen * 2) {
    throw new Error("At least two seasonal cycles required for Holt-Winters.");
  }

  let level = series.slice(0, seasonLen).reduce((a, b) => a + b, 0) / seasonLen;
  let trend = 0;
  for (let i = 0; i < seasonLen; i++) {
    trend += (series[i + seasonLen] - series[i]) / seasonLen;
  }
  trend /= seasonLen;

  const seasonals = [];
  for (let i = 0; i < seasonLen; i++) {
    seasonals.push(series[i] - level);
  }

  const fitted = [];
  const residuals = [];

  for (let i = 0; i < n; i++) {
    const val = series[i];
    const sIdx = i % seasonLen;
    const prevSeasonal = seasonals[sIdx];
    const pred = Math.max(0, level + trend + prevSeasonal);
    fitted.push(pred);
    if (i >= seasonLen) {
      residuals.push(val - pred);
    }

    const prevLevel = level;
    level = alpha * (val - prevSeasonal) + (1 - alpha) * (level + trend);
    trend = beta * (level - prevLevel) + (1 - beta) * trend;
    seasonals[sIdx] = gamma * (val - level) + (1 - gamma) * prevSeasonal;
  }

  // Error metrics (MAE, MAPE, RMSE)
  let absErr = 0;
  let pctErr = 0;
  let sqErr = 0;
  const evalCount = residuals.length || 1;
  for (let i = seasonLen; i < n; i++) {
    const err = Math.abs(series[i] - fitted[i]);
    absErr += err;
    sqErr += err * err;
    pctErr += series[i] > 0 ? (err / series[i]) * 100 : 0;
  }
  const mae = absErr / evalCount;
  const mape = pctErr / evalCount;
  const stdErr = Math.sqrt(sqErr / evalCount);

  const forecasts = [];
  const today = new Date();
  for (let h = 1; h <= horizon; h++) {
    const dt = new Date(today);
    dt.setDate(today.getDate() + h);
    const sIdx = (n + h - 1) % seasonLen;
    const point = Math.max(5, level + h * trend + seasonals[sIdx]);
    const margin = 1.645 * stdErr * Math.sqrt(1 + (h - 1) * 0.12); // 90% CI
    forecasts.push({
      day: h,
      date: dt.toISOString().slice(0, 10),
      predicted_kg: Number(point.toFixed(1)),
      lower_90: Number(Math.max(0, point - margin).toFixed(1)),
      upper_90: Number((point + margin).toFixed(1)),
    });
  }

  return {
    mae: Number(mae.toFixed(2)),
    mape: Number(mape.toFixed(2)),
    trend_per_day: Number(trend.toFixed(2)),
    forecasts,
  };
}

async function generateCropForecast(cropName = "Tomato", horizonDays = 7) {
  const horizon = horizonDays === 14 ? 14 : 7;
  const cleanCrop = String(cropName || "Tomato").trim();
  const key = cleanCrop.toLowerCase();

  // Aggregate actual daily order volume from PostgreSQL over the last 21 days
  const { rows } = await query(
    `SELECT DATE(o.created_at) AS order_day, SUM(o.quantity_kg) AS total_kg
     FROM orders o
     JOIN listings l ON l.id = o.listing_id
     WHERE LOWER(l.crop_name) LIKE $1
       AND o.status <> 'cancelled'
       AND o.created_at >= NOW() - INTERVAL '21 days'
     GROUP BY DATE(o.created_at)
     ORDER BY order_day ASC`,
    [`%${key}%`]
  );

  let series;
  let dataSource = "live_orders";

  if (rows.length >= 14) {
    series = rows.slice(-14).map((r) => Number(r.total_kg));
  } else {
    dataSource = rows.length > 0 ? "blended_orders_and_seasonal_baseline" : "seasonal_baseline";
    const base = BASELINE_PROFILES[key] || [130, 138, 135, 144, 158, 185, 176, 136, 142, 140, 150, 165, 192, 184];
    series = [...base];
    // Blend any live orders into the most recent days
    rows.forEach((r, idx) => {
      const targetIdx = series.length - rows.length + idx;
      if (targetIdx >= 0 && targetIdx < series.length) {
        series[targetIdx] = Number(((series[targetIdx] * 0.6) + Number(r.total_kg) * 0.4).toFixed(1));
      }
    });
  }

  const hw = holtWintersAdditive(series, 7, horizon);
  const peak = hw.forecasts.reduce((a, b) => (b.predicted_kg > a.predicted_kg ? b : a), hw.forecasts[0]);
  const totalDemand = hw.forecasts.reduce((sum, f) => sum + f.predicted_kg, 0);

  let recommendation = `Stable demand for ${cleanCrop}. Peak expected on ${peak.date} (~${peak.predicted_kg} kg).`;
  if (hw.trend_per_day > 1.5) {
    recommendation = `Rising demand trend (+${hw.trend_per_day} kg/day) for ${cleanCrop}. Schedule harvest before ${peak.date} for best farm-gate prices.`;
  } else if (hw.trend_per_day < -1.5) {
    recommendation = `Softening demand for ${cleanCrop}. Consider bulk pre-booking or shared-route delivery to avoid spoilage.`;
  }

  return {
    crop: cleanCrop,
    horizon_days: horizon,
    data_source: dataSource,
    model: "Holt-Winters Additive Seasonal Smoothing (7-day cycle)",
    metrics: {
      mae_kg: hw.mae,
      mape_percent: hw.mape,
      expected_total_kg: Number(totalDemand.toFixed(1)),
      peak_date: peak.date,
      peak_kg: peak.predicted_kg,
    },
    recommendation,
    forecasts: hw.forecasts,
  };
}

module.exports = { generateCropForecast };
