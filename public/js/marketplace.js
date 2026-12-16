let currentPage = 1;
let ordersPage = 1;
let selectedListing = null;
let currentUser = null;
const listingsById = {};

const BAG_SVG = '<svg class="cicon" viewBox="0 0 24 24" fill="none"><path d="M3 9l2-5h14l2 5H3z" fill="#FF9F43" stroke="#C86D14" stroke-width="1.5" stroke-linejoin="round"/><rect x="4" y="9" width="16" height="11" rx="2" fill="#2ECC71" stroke="#1B5E36" stroke-width="1.5"/><path d="M9 13a3 3 0 0 0 6 0" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/></svg>';
const CHAT_SVG = '<svg class="cicon" viewBox="0 0 24 24" fill="none"><path d="M21 14a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9z" fill="#3498DB" stroke="#1B4F72" stroke-width="1.5" stroke-linejoin="round"/><circle cx="8.5" cy="9.5" r="1.3" fill="#FFFFFF"/><circle cx="12.5" cy="9.5" r="1.3" fill="#FFFFFF"/><circle cx="16.5" cy="9.5" r="1.3" fill="#FFFFFF"/></svg>';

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
  window.addEventListener("krishisetu:langchange", () => {
    loadMarketplace(currentPage);
    if (currentUser && currentUser.role === "buyer") loadMyOrders(ordersPage);
  });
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
      grid.innerHTML = `<div class="card muted">${t("empty_market")}</div>`;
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
                  <span class="badge badge-green">${t("badge_live_cam")}</span>
                </div>
                <div class="muted">${esc(item.category)} &bull; ${esc(item.location_name)}</div>
                <div><strong>&#8377;${esc(item.price_per_kg)}/kg</strong> (Bulk &ge;${esc(item.bulk_min_kg)}kg: &#8377;${esc(item.bulk_price_per_kg)}/kg)</div>
                <div class="muted">${t("th_stock")}: <strong>${esc(item.quantity_kg)} kg</strong> &bull; ${esc(harvestDate)}</div>
                <div class="muted">${t("th_farmer")}: ${esc(item.farmer_name)} ${item.seller_verified ? `<span class="badge badge-amber">${t("badge_kyc")}</span>` : ""}</div>
                <div class="card-actions">
                  ${currentUser.role === "buyer" ? `<button class="btn" onclick="openOrderModalById(${Number(item.id)})">${BAG_SVG}<span>${t("btn_buy")}</span></button>` : ""}
                  <a class="btn btn-amber" href="${chatUrl}">${CHAT_SVG}<span>${t("btn_chat")}</span></a>
                  ${buildCallButton(item.farmer_phone, "btn_call")}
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
  document.getElementById("orderCropTitle").textContent = `${t("modal_place_order")}: ${item.crop_name} (${item.quantity_kg} kg)`;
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
    showAlert("marketAlert", "Order placed! Stock updated automatically.", "success");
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
      tbody.innerHTML = `<tr><td colspan="7" class="muted">${t("empty_orders")}</td></tr>`;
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
            <td>${buildCallButton(o.farmer_phone, "btn_call_farmer", "btn-sm")}</td>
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
    <button class="btn btn-outline btn-sm" ${p.page <= 1 ? "disabled" : ""} id="${containerId}_prev">${t("btn_prev")}</button>
    <span class="muted">${p.page} / ${p.totalPages} (${p.total})</span>
    <button class="btn btn-outline btn-sm" ${p.page >= p.totalPages ? "disabled" : ""} id="${containerId}_next">${t("btn_next")}</button>
  `;
  const prev = document.getElementById(`${containerId}_prev`);
  const next = document.getElementById(`${containerId}_next`);
  if (prev) prev.onclick = () => fn(p.page - 1);
  if (next) next.onclick = () => fn(p.page + 1);
}
