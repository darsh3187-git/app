let mediaStream = null;
let capturedBase64 = "";
let farmerUser = null;

document.addEventListener("DOMContentLoaded", async () => {
  farmerUser = await requireUserSession(["farmer"]);
  if (!farmerUser) return;

  updateKycBadge(farmerUser.seller_verified);
  document.getElementById("harvestDate").value = new Date().toISOString().slice(0, 10);

  document.getElementById("startCamBtn").addEventListener("click", startLiveCamera);
  document.getElementById("captureBtn").addEventListener("click", captureLiveSnapshot);
  document.getElementById("listingForm").addEventListener("submit", submitListing);
  document.getElementById("kycForm").addEventListener("submit", submitSellerKyc);

  loadMyListings(1);
  loadIncomingOrders(1);
});

function updateKycBadge(isVerified) {
  const statusEl = document.getElementById("kycStatus");
  const formEl = document.getElementById("kycForm");
  if (isVerified) {
    statusEl.innerHTML = `<span class="badge badge-green">Seller Identity Verified</span>`;
    formEl.classList.add("hidden");
  } else {
    statusEl.innerHTML = `<span class="badge badge-amber">Seller Verification Recommended</span>`;
    formEl.classList.remove("hidden");
  }
}

async function submitSellerKyc(e) {
  e.preventDefault();
  hideAlert("sellAlert");
  try {
    const kycReference = document.getElementById("kycInput").value.trim();
    await apiFetch("/api/auth/verify-seller", {
      method: "POST",
      body: JSON.stringify({ kycReference }),
    });
    updateKycBadge(true);
    showAlert("sellAlert", "Seller verification completed.", "success");
  } catch (err) {
    showAlert("sellAlert", err.message, "error");
  }
}

async function startLiveCamera() {
  hideAlert("sellAlert");
  try {
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
    }
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" }, width: { ideal: 960 } },
      audio: false,
    });
    const video = document.getElementById("camVideo");
    video.srcObject = mediaStream;
    video.classList.remove("hidden");
    document.getElementById("photoPreview").classList.add("hidden");
    document.getElementById("captureBtn").disabled = false;
  } catch (err) {
    showAlert("sellAlert", "Camera access denied or unavailable. Please allow Camera permission.", "error");
  }
}

function captureLiveSnapshot() {
  const video = document.getElementById("camVideo");
  if (!video.videoWidth) return;

  const canvas = document.createElement("canvas");
  const maxW = 720;
  const scale = Math.min(1, maxW / video.videoWidth);
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  // Stamp live verification timestamp on the captured crop photo
  const stamp = `KrishiSetu LIVE | ${new Date().toLocaleString("en-IN")}`;
  ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
  ctx.fillRect(0, canvas.height - 28, canvas.width, 28);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText(stamp, 10, canvas.height - 10);

  capturedBase64 = canvas.toDataURL("image/jpeg", 0.78);
  const img = document.getElementById("photoPreview");
  img.src = capturedBase64;
  img.classList.remove("hidden");
  video.classList.add("hidden");

  if (mediaStream) {
    mediaStream.getTracks().forEach((t) => t.stop());
    mediaStream = null;
  }
  showAlert("sellAlert", "Live camera photo captured with timestamp.", "info");
}

async function submitListing(e) {
  e.preventDefault();
  hideAlert("sellAlert");
  if (!capturedBase64) {
    return showAlert("sellAlert", "Please capture a live camera photo first (gallery uploads are disabled).", "error");
  }

  const btn = e.target.querySelector("button[type='submit']");
  btn.disabled = true;
  try {
    const res = await apiFetch("/api/listings", {
      method: "POST",
      body: JSON.stringify({
        cropName: document.getElementById("cropName").value.trim(),
        category: document.getElementById("cropCategory").value,
        quantityKg: Number(document.getElementById("cropQty").value),
        pricePerKg: Number(document.getElementById("cropPrice").value),
        bulkMinKg: Number(document.getElementById("bulkMinKg").value || 50),
        bulkPricePerKg: Number(document.getElementById("bulkPrice").value || 0) || null,
        harvestDate: document.getElementById("harvestDate").value,
        locationName: document.getElementById("cropLocation").value.trim(),
        livePhotoBase64: capturedBase64,
        captureSource: "live_camera",
      }),
    });
    showAlert("sellAlert", res.message, "success");
    e.target.reset();
    document.getElementById("harvestDate").value = new Date().toISOString().slice(0, 10);
    capturedBase64 = "";
    document.getElementById("photoPreview").classList.add("hidden");
    loadMyListings(1);
  } catch (err) {
    showAlert("sellAlert", err.message, "error");
  } finally {
    btn.disabled = false;
  }
}

async function loadMyListings(page) {
  try {
    const data = await apiFetch(`/api/listings/mine?page=${page}`);
    const tbody = document.getElementById("myListingsBody");
    if (!data.items.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="muted">No listings uploaded yet.</td></tr>`;
    } else {
      tbody.innerHTML = data.items
        .map((l) => {
          const badgeCls = l.status === "approved" ? "badge-green" : l.status === "rejected" ? "badge-red" : "badge-amber";
          return `
            <tr>
              <td><strong>${l.crop_name}</strong></td>
              <td>${l.quantity_kg} kg</td>
              <td>&#8377;${l.price_per_kg}/kg</td>
              <td><span class="badge ${badgeCls}">${l.status}</span></td>
              <td class="muted">${l.admin_note || "-"}</td>
              <td><button class="btn btn-danger" style="padding:4px 8px;font-size:0.8rem;" onclick="deleteListing(${l.id})">Delete</button></td>
            </tr>`;
        })
        .join("");
    }
    renderPager("myListingsPager", data.pagination, loadMyListings);
  } catch {}
}

async function deleteListing(id) {
  if (!confirm("Delete this crop listing?")) return;
  try {
    await apiFetch(`/api/listings/${id}`, { method: "DELETE" });
    loadMyListings(1);
  } catch (err) {
    showAlert("sellAlert", err.message, "error");
  }
}

async function loadIncomingOrders(page) {
  try {
    const data = await apiFetch(`/api/orders/mine?page=${page}`);
    const tbody = document.getElementById("incomingOrdersBody");
    if (!data.items.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="muted">No orders received yet.</td></tr>`;
    } else {
      tbody.innerHTML = data.items
        .map(
          (o) => `
          <tr>
            <td>#${o.id}</td>
            <td>${o.crop_name} (${o.quantity_kg} kg)</td>
            <td>&#8377;${o.total_amount}</td>
            <td>${o.buyer_name} (${o.buyer_phone})</td>
            <td>${o.delivery_address}</td>
            <td>
              <select onchange="updateOrderStatus(${o.id}, this.value)">
                ${["confirmed", "packed", "in_transit", "delivered"]
                  .map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`)
                  .join("")}
              </select>
            </td>
          </tr>`
        )
        .join("");
    }
    renderPager("incomingOrdersPager", data.pagination, loadIncomingOrders);
  } catch {}
}

async function updateOrderStatus(orderId, status) {
  try {
    await apiFetch(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    showAlert("sellAlert", `Order #${orderId} updated to ${status}.`, "success");
  } catch (err) {
    showAlert("sellAlert", err.message, "error");
  }
}

function renderPager(id, p, fn) {
  const el = document.getElementById(id);
  if (!el || !p) return;
  el.innerHTML = `
    <button class="btn btn-outline" ${p.page <= 1 ? "disabled" : ""} id="${id}_p">Prev</button>
    <span class="muted">Page ${p.page} / ${p.totalPages}</span>
    <button class="btn btn-outline" ${p.page >= p.totalPages ? "disabled" : ""} id="${id}_n">Next</button>
  `;
  document.getElementById(`${id}_p`).onclick = () => fn(p.page - 1);
  document.getElementById(`${id}_n`).onclick = () => fn(p.page + 1);
}
