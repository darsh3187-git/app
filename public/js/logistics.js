const stops = [
  { label: "Yelahanka Market", lat: 13.1007, lng: 77.5963, load_kg: 180 },
  { label: "Hebbal Hub", lat: 13.0358, lng: 77.597, load_kg: 220 },
  { label: "KR Market", lat: 12.9634, lng: 77.5775, load_kg: 300 },
];

let vehiclePhotoBase64 = "";
let dlPhotoBase64 = "";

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
  document.getElementById("trVehPhoto").addEventListener("change", (e) => handleDocUpload(e, "veh"));
  document.getElementById("trDlPhoto").addEventListener("change", (e) => handleDocUpload(e, "dl"));
  window.addEventListener("krishisetu:langchange", () => {
    renderStops();
    loadTransporters();
  });
});

async function handleDocUpload(e, type) {
  hideAlert("logAlert");
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    const b64 = await readAndCompressImage(file, 900, 0.78);
    if (type === "veh") {
      vehiclePhotoBase64 = b64;
      const img = document.getElementById("trVehPreview");
      img.src = b64;
      img.classList.remove("hidden");
    } else {
      dlPhotoBase64 = b64;
      const img = document.getElementById("trDlPreview");
      img.src = b64;
      img.classList.remove("hidden");
    }
  } catch (err) {
    showAlert("logAlert", err.message, "error");
  }
}

function renderStops() {
  const ul = document.getElementById("stopsList");
  ul.innerHTML = stops
    .map(
      (s, i) => `
      <tr>
        <td>${esc(s.label)}</td>
        <td>${esc(s.lat)}, ${esc(s.lng)}</td>
        <td>${esc(s.load_kg)} kg</td>
        <td><button class="btn btn-danger btn-sm" onclick="removeStop(${i})">${t("btn_remove")}</button></td>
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
        <div class="kpi"><div class="label">Solo</div><div class="value">${plan.solo_distance_km} km</div></div>
        <div class="kpi"><div class="label">Shared</div><div class="value">${plan.shared_distance_km} km</div></div>
        <div class="kpi"><div class="label">Saved</div><div class="value">&#8377;${plan.cost_saved_inr} (${plan.savings_percent}%)</div></div>
      </div>
      ${plan.trips
        .map(
          (tr) => `
          <div class="card" style="background:#f9fcfa;">
            <strong>Trip #${tr.trip_number}</strong> — ${tr.total_load_kg} kg | ${tr.distance_km} km
            <ol style="margin:8px 0 0 20px;">
              ${tr.stops.map((st) => `<li>${esc(st.label)} (${st.load_kg} kg, +${st.leg_km} km)</li>`).join("")}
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
    const grid = document.getElementById("transportersGrid");
    if (!transporters.length) {
      grid.innerHTML = `<div class="muted">${t("empty_tr")}</div>`;
      return;
    }
    grid.innerHTML = transporters
      .map((tr) => {
        const vBadge =
          tr.verification_status === "approved"
            ? `<span class="badge badge-green">Verified</span>`
            : `<span class="badge badge-amber">DL &amp; Vehicle Uploaded</span>`;
        return `
          <div class="crop-card">
            ${tr.vehicle_photo_base64 ? `<img src="${tr.vehicle_photo_base64}" alt="${esc(tr.vehicle_type)}" />` : ""}
            <div class="crop-body">
              <div class="inline-row" style="justify-content:space-between;">
                <strong>${esc(tr.name)}</strong>
                ${vBadge}
              </div>
              <div class="muted">${esc(tr.vehicle_type)} &bull; ${esc(tr.capacity_kg)} kg</div>
              <div><strong>&#8377;${esc(tr.rate_per_km)}/km</strong> &bull; ${esc(tr.base_location)}</div>
              <div class="card-actions">
                ${buildCallButton(tr.phone, "btn_call_driver")}
              </div>
            </div>
          </div>`;
      })
      .join("");
  } catch {}
}

async function addTransporter(e) {
  e.preventDefault();
  hideAlert("logAlert");
  if (!vehiclePhotoBase64 || !dlPhotoBase64) {
    return showAlert("logAlert", "Please upload BOTH Vehicle Photo and Driving Licence (DL) Photo.", "error");
  }
  const btn = document.getElementById("regTrBtn");
  btn.disabled = true;
  try {
    const res = await apiFetch("/api/logistics/transporters", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("trName").value.trim(),
        phone: document.getElementById("trPhone").value.trim(),
        vehicleType: document.getElementById("trVehicle").value.trim(),
        capacityKg: Number(document.getElementById("trCap").value),
        ratePerKm: Number(document.getElementById("trRate").value),
        baseLocation: document.getElementById("trLoc").value.trim(),
        vehiclePhotoBase64,
        dlPhotoBase64,
      }),
    });
    e.target.reset();
    vehiclePhotoBase64 = "";
    dlPhotoBase64 = "";
    document.getElementById("trVehPreview").classList.add("hidden");
    document.getElementById("trDlPreview").classList.add("hidden");
    showAlert("logAlert", res.message, "success");
    loadTransporters();
  } catch (err) {
    showAlert("logAlert", err.message, "error");
  } finally {
    btn.disabled = false;
  }
}
