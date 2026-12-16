let currentPage = 1;
let ordersPage = 1;
let selectedListing = null;
let currentUser = null;
const listingsById = {};

const BAG_SVG = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>';
const CHAT_SVG = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

document.addEventListener("DOMContentLoaded", async () => {
  currentUser = await requireUserSession(["buyer", "farmer"]);
  if (!currentUser) return;
  loadMarketplace(1);
  if (currentUser.role === "buyer") {
    loadMyOrders(1);
  } else {
    document.getElementById("ordersSection").classList.add("hidden");
  }

  document.getElementById("searchBtn").addEventListener("click", () => loadMarketplace(1));
  document.getElementById("categoryFilter").addEventListener("change", () => loadMarketplace(1));
  document.getElementById("orderForm").addEventListener("submit", submitOrder);
});

async function loadMarketplace(page) {
  currentPage = page;
  hideAlert("marketAlert");
  const search = encodeURIComponent(document.getElementById("searchInput").value.trim());
  const category = encodeURIComponent(document.getElementById("categoryFilter").value);

  try {
    const data = await apiFetch(`/api/listings?page=${page}&search=${search}&category=${category}`);
    const grid = document.getElementById("cropGrid");
    if (!data.items.length) {
      grid.innerHTML = `<div class="card muted">No approved crops available right now. Farmers can add live-camera listings and Admin can approve them.</div>`;
    } else {
      grid.innerHTML = data.items
        .map((item) => {
          listingsById[item.id] = item;
          const harvestDate = String(item.harvest_date || "").slice(0, 10);
          const chatUrl = `chat.html?listingId=${Number(item.id)}&peerId=${Number(item.farmer_id)}&crop=${encodeURIComponent(item.crop_name)}&phone=${encodeURIComponent(item.farmer_phone || "")}`;
          return `
            <div class="crop-card">
              <img src="${item.live_photo_base64}" alt="${esc(item.crop_name)}" />
              <div class="crop-body">
                <div class="inline-row" style="justify-content:space-between;">
                  <strong>${esc(item.crop_name)}</strong>
                  <span class="badge badge-green">Live Cam Verified</span>
                </div>
                <div class="muted">${esc(item.category)} &bull; ${esc(item.location_name)}</div>
                <div><strong>&#8377;${esc(item.price_per_kg)}/kg</strong> (Bulk &ge;${esc(item.bulk_min_kg)}kg: &#8377;${esc(item.bulk_price_per_kg)}/kg)</div>
                <div class="muted">Stock: <strong>${esc(item.quantity_kg)} kg</strong> &bull; Harvest: ${esc(harvestDate)}</div>
                <div class="muted">Farmer: ${esc(item.farmer_name)} ${item.seller_verified ? '<span class="badge badge-amber">KYC Verified</span>' : ""}</div>
                <div class="card-actions">
                  ${currentUser.role === "buyer" ? `<button class="btn" onclick="openOrderModalById(${Number(item.id)})">${BAG_SVG}<span>Buy</span></button>` : ""}
                  <a class="btn btn-amber" href="${chatUrl}">${CHAT_SVG}<span>Chat</span></a>
                  ${buildCallButton(item.farmer_phone, "Call")}
                </div>
              </div>
            </div>
          `;
        })
        .join("");
    }
    renderPagination("marketPagination", data.pagination, loadMarketplace);
  } catch (err) {
    showAlert("marketAlert", err.message, "error");
  }
}

function openOrderModalById(id) {
  const item = listingsById[id];
  if (!item) return;
  selectedListing = item;
  document.getElementById("orderCropTitle").textContent = `Order ${item.crop_name} (Available: ${item.quantity_kg} kg)`;
  document.getElementById("orderQty").max = item.quantity_kg;
  document.getElementById("orderQty").value = Math.min(5, Number(item.quantity_kg));
  document.getElementById("orderModal").classList.add("open");
}

function closeOrderModal() {
  document.getElementById("orderModal").classList.remove("open");
}

async function submitOrder(e) {
  e.preventDefault();
  if (!selectedListing) return;
  try {
    const qty = Number(document.getElementById("orderQty").value);
    const orderType = document.getElementById("orderType").value;
    const deliveryAddress = document.getElementById("orderAddress").value.trim();

    await apiFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        listingId: selectedListing.id,
        quantityKg: qty,
        orderType,
        deliveryAddress,
      }),
    });
    closeOrderModal();
    showAlert("marketAlert", "Order placed! Stock updated automatically in database.", "success");
    loadMarketplace(currentPage);
    loadMyOrders(1);
  } catch (err) {
    alert(err.message);
  }
}

async function loadMyOrders(page) {
  ordersPage = page;
  try {
    const data = await apiFetch(`/api/orders/mine?page=${page}`);
    const tbody = document.getElementById("myOrdersBody");
    if (!data.items.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="muted">No orders placed yet.</td></tr>`;
    } else {
      tbody.innerHTML = data.items
        .map(
          (o) => `
          <tr>
            <td>#${Number(o.id)}</td>
            <td>${esc(o.crop_name)}</td>
            <td>${esc(o.quantity_kg)} kg (${esc(o.order_type)})</td>
            <td>&#8377;${esc(o.total_amount)}</td>
            <td>${esc(o.farmer_name)}</td>
            <td><span class="badge badge-green">${esc(o.status)}</span></td>
            <td>${buildCallButton(o.farmer_phone, "Call Farmer", "btn-sm")}</td>
          </tr>`
        )
        .join("");
    }
    renderPagination("ordersPagination", data.pagination, loadMyOrders);
  } catch {}
}

function renderPagination(containerId, p, fn) {
  const el = document.getElementById(containerId);
  if (!el || !p) return;
  el.innerHTML = `
    <button class="btn btn-outline btn-sm" ${p.page <= 1 ? "disabled" : ""} id="${containerId}_prev">Prev</button>
    <span class="muted">Page ${p.page} of ${p.totalPages} (${p.total} items)</span>
    <button class="btn btn-outline btn-sm" ${p.page >= p.totalPages ? "disabled" : ""} id="${containerId}_next">Next</button>
  `;
  const prev = document.getElementById(`${containerId}_prev`);
  const next = document.getElementById(`${containerId}_next`);
  if (prev) prev.onclick = () => fn(p.page - 1);
  if (next) next.onclick = () => fn(p.page + 1);
}
