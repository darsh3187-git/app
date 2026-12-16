let mediaStream = null;
let capturedBase64 = "";
let aadhaarBase64 = "";
let farmerUser = null;
let listingsPage = 1;
let incomingPage = 1;

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

document.addEventListener("DOMContentLoaded", async () => {
  farmerUser = await requireUserSession(["farmer"]);
  if (!farmerUser) return;

  updateKycUI();
  document.getElementById("harvestDate").value = new Date().toISOString().slice(0, 10);

  document.getElementById("startCamBtn").addEventListener("click", startLiveCamera);
  document.getElementById("captureBtn").addEventListener("click", captureLiveSnapshot);
  document.getElementById("listingForm").addEventListener("submit", submitListing);
  document.getElementById("kycForm").addEventListener("submit", submitSellerKyc);
  document.getElementById("kycPhotoFile").addEventListener("change", handleSellAadhaarFile);

  loadMyListings(1);
  loadIncomingOrders(1);
  window.addEventListener("krishisetu:langchange", () => {
    updateKycUI();
    loadMyListings(listingsPage);
    loadIncomingOrders(incomingPage);
  });
});

function updateKycUI() {
  if (!farmerUser) return;
  const statusEl = document.getElementById("kycStatus");
  const banner = document.getElementById("sellerVerifyBanner");
  const bannerText = document.getElementById("sellerVerifyText");
  const formEl = document.getElementById("kycForm");
  const submitBtn = document.getElementById("submitListingBtn");

  if (farmerUser.seller_verified || farmerUser.verification_status === "approved") {
    statusEl.innerHTML = `<span class="badge badge-green">${t("status_verified")}</span>`;
    banner.classList.add("hidden");
    submitBtn.disabled = false;
  } else if (farmerUser.verification_status === "pending") {
    statusEl.innerHTML = `<span class="badge badge-amber">${t("status_pending")}</span>`;
    banner.classList.remove("hidden");
    bannerText.textContent = t("sell_verify_pending");
    formEl.classList.add("hidden");
    submitBtn.disabled = true;
  } else if (farmerUser.verification_status === "rejected") {
    statusEl.innerHTML = `<span class="badge badge-red">${t("status_rejected")}</span>`;
    banner.classList.remove("hidden");
    bannerText.textContent = `${t("sell_verify_rejected")}${farmerUser.verification_note ? " (" + farmerUser.verification_note + ")" : ""}`;
    formEl.classList.remove("hidden");
    submitBtn.disabled = true;
  } else {
    statusEl.innerHTML = `<span class="badge badge-amber">${t("status_unverified")}</span>`;
    banner.classList.remove("hidden");
    bannerText.textContent = t("sell_verify_needed");
    formEl.classList.remove("hidden");
    submitBtn.disabled = true;
  }
}

async function handleSellAadhaarFile(e) {
  hideAlert("sellAlert");
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    aadhaarBase64 = await readAndCompressImage(file, 960, 0.8);
    const img = document.getElementById("sellAadhaarPreview");
    img.src = aadhaarBase64;
    img.classList.remove("hidden");
  } catch (err) {
    showAlert("sellAlert", err.message, "error");
  }
}

async function submitSellerKyc(e) {
  e.preventDefault();
  hideAlert("sellAlert");
  if (!aadhaarBase64) {
    return showAlert("sellAlert", "Please upload your Aadhaar card photo first.", "error");
  }
  try {
    const res = await apiFetch("/api/auth/verify-seller", {
      method: "POST",
      body: JSON.stringify({
        kycReference: document.getElementById("kycInput").value.trim(),
        aadhaarPhotoBase64: aadhaarBase64,
      }),
    });
    farmerUser = res.user;
    setSession(getToken(false), farmerUser, false);
    updateKycUI();
    showAlert("sellAlert", res.message, "success");
  } catch (err) {
    showAlert("sellAlert", err.message, "error");
  }
}

async function startLiveCamera() {
  hideAlert("sellAlert");
  try {
    if (mediaStream) mediaStream.getTracks().forEach((t) => t.stop());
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
    return showAlert("sellAlert", "Please capture a live camera photo first.", "error");
  }

  const btn = document.getElementById("submitListingBtn");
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
    updateKycUI();
  }
}

async function loadMyListings(page) {
  listingsPage = page;
  try {
    const data = await apiFetch(`/api/listings/mine?page=${page}`);
    const tbody = document.getElementById("myListingsBody");
    if (!data.items.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="muted">${t("empty_listings")}</td></tr>`;
    } else {
      tbody.innerHTML = data.items
        .map((l) => {
          const badgeCls = l.status === "approved" ? "badge-green" : l.status === "rejected" ? "badge-red" : "badge-amber";
          return `
            <tr>
              <td><strong>${esc(l.crop_name)}</strong></td>
              <td>${esc(l.quantity_kg)} kg</td>
              <td>&#8377;${esc(l.price_per_kg)}/kg</td>
              <td><span class="badge ${badgeCls}">${esc(l.status)}</span></td>
              <td class="muted">${esc(l.admin_note || "-")}</td>
              <td><button class="btn btn-danger btn-sm" onclick="deleteListing(${Number(l.id)})">${t("btn_delete")}</button></td>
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
  incomingPage = page;
  try {
    const data = await apiFetch(`/api/orders/mine?page=${page}`);
    const tbody = document.getElementById("incomingOrdersBody");
    if (!data.items.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="muted">${t("empty_orders")}</td></tr>`;
    } else {
      tbody.innerHTML = data.items
        .map(
          (o) => `
          <tr>
            <td>#${Number(o.id)}</td>
            <td>${esc(o.crop_name)} (${esc(o.quantity_kg)} kg)</td>
            <td>&#8377;${esc(o.total_amount)}</td>
            <td>${esc(o.buyer_name)}</td>
            <td>${buildCallButton(o.buyer_phone, "btn_call_buyer", "btn-sm")}</td>
            <td>${esc(o.delivery_address)}</td>
            <td>
              <select onchange="updateOrderStatus(${Number(o.id)}, this.value)">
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
    <button class="btn btn-outline btn-sm" ${p.page <= 1 ? "disabled" : ""} id="${id}_p">${t("btn_prev")}</button>
    <span class="muted">${p.page} / ${p.totalPages}</span>
    <button class="btn btn-outline btn-sm" ${p.page >= p.totalPages ? "disabled" : ""} id="${id}_n">${t("btn_next")}</button>
  `;
  document.getElementById(`${id}_p`).onclick = () => fn(p.page - 1);
  document.getElementById(`${id}_n`).onclick = () => fn(p.page + 1);
}
