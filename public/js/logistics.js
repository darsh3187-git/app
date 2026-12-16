const stops = [
  { label: "Yelahanka Market", lat: 13.1007, lng: 77.5963, load_kg: 180 },
  { label: "Hebbal Hub", lat: 13.0358, lng: 77.597, load_kg: 220 },
  { label: "KR Market", lat: 12.9634, lng: 77.5775, load_kg: 300 },
];

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

document.addEventListener("DOMContentLoaded", async () => {
  const user = await requireUserSession(["buyer", "farmer"]);
  if (!user) return;
  renderStops();
  loadTransporters();
  document.getElementById("addStopForm").addEventListener("submit", addStop);
  document.getElementById("optimizeBtn").addEventListener("click", runOptimizer);
  document.getElementById("transporterForm").addEventListener("submit", addTransporter);
});

function renderStops() {
  const ul = document.getElementById("stopsList");
  ul.innerHTML = stops
    .map(
      (s, i) => `
      <tr>
        <td>${esc(s.label)}</td>
        <td>${esc(s.lat)}, ${esc(s.lng)}</td>
        <td>${esc(s.load_kg)} kg</td>
        <td><button class="btn btn-danger btn-sm" onclick="removeStop(${i})">Remove</button></td>
      </tr>`
    )
    .join("");
}

function addStop(e) {
  e.preventDefault();
  stops.push({
    label: document.getElementById("stopLabel").value.trim(),
    lat: Number(document.getElementById("stopLat").value),
    lng: Number(document.getElementById("stopLng").value),
    load_kg: Number(document.getElementById("stopLoad").value),
  });
  e.target.reset();
  renderStops();
}

function removeStop(idx) {
  stops.splice(idx, 1);
  renderStops();
}

async function runOptimizer() {
  hideAlert("logAlert");
  try {
    const plan = await apiFetch("/api/logistics/optimize", {
      method: "POST",
      body: JSON.stringify({
        depot: {
          label: document.getElementById("depotName").value.trim() || "Farm Collection Hub",
          lat: Number(document.getElementById("depotLat").value),
          lng: Number(document.getElementById("depotLng").value),
        },
        stops,
        vehicleCapacityKg: Number(document.getElementById("vehCap").value || 1000),
        ratePerKm: Number(document.getElementById("rateKm").value || 18),
      }),
    });

    document.getElementById("routeResult").innerHTML = `
      <div class="kpi-grid">
        <div class="kpi"><div class="label">Solo Distance</div><div class="value">${plan.solo_distance_km} km</div></div>
        <div class="kpi"><div class="label">Shared Route</div><div class="value">${plan.shared_distance_km} km</div></div>
        <div class="kpi"><div class="label">Cost Saved</div><div class="value">&#8377;${plan.cost_saved_inr} (${plan.savings_percent}%)</div></div>
      </div>
      ${plan.trips
        .map(
          (t) => `
          <div class="card" style="background:#f9fcfa;">
            <strong>Trip #${t.trip_number}</strong> — Load: ${t.total_load_kg} kg | Distance: ${t.distance_km} km
            <ol style="margin:8px 0 0 20px;">
              ${t.stops.map((st) => `<li>${esc(st.label)} (${st.load_kg} kg, +${st.leg_km} km)</li>`).join("")}
            </ol>
          </div>`
        )
        .join("")}
    `;
  } catch (err) {
    showAlert("logAlert", err.message, "error");
  }
}

async function loadTransporters() {
  try {
    const { transporters } = await apiFetch("/api/logistics/transporters");
    const tbody = document.getElementById("transportersBody");
    if (!transporters.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="muted">No transporters registered yet. Add one below.</td></tr>`;
      return;
    }
    tbody.innerHTML = transporters
      .map(
        (t) => `
        <tr>
          <td><strong>${esc(t.name)}</strong></td>
          <td>${buildCallButton(t.phone, "Call", "btn-sm")}</td>
          <td>${esc(t.vehicle_type)}</td>
          <td>${esc(t.capacity_kg)} kg</td>
          <td>${esc(t.base_location)} (&#8377;${esc(t.rate_per_km)}/km)</td>
        </tr>`
      )
      .join("");
  } catch {}
}

async function addTransporter(e) {
  e.preventDefault();
  hideAlert("logAlert");
  try {
    await apiFetch("/api/logistics/transporters", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("trName").value.trim(),
        phone: document.getElementById("trPhone").value.trim(),
        vehicleType: document.getElementById("trVehicle").value.trim(),
        capacityKg: Number(document.getElementById("trCap").value),
        ratePerKm: Number(document.getElementById("trRate").value),
        baseLocation: document.getElementById("trLoc").value.trim(),
      }),
    });
    e.target.reset();
    showAlert("logAlert", "Transporter saved to PostgreSQL.", "success");
    loadTransporters();
  } catch (err) {
    showAlert("logAlert", err.message, "error");
  }
}
