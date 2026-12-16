let chatUser = null;
let activeListingId = null;
let activePeerId = null;
let pollTimer = null;
const threadsByKey = {};

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function updateHeaderCallButton(phone, name = "") {
  const btn = document.getElementById("chatCallBtn");
  const label = document.getElementById("chatCallLabel");
  if (!btn || !label) return;
  const clean = sanitizeTel(phone);
  if (!clean) {
    btn.classList.add("hidden");
    return;
  }
  btn.href = `tel:${clean}`;
  label.textContent = name ? `${t("btn_call")} ${name}` : `${t("btn_call")} ${clean}`;
  btn.classList.remove("hidden");
}

document.addEventListener("DOMContentLoaded", async () => {
  chatUser = await requireUserSession(["buyer", "farmer"]);
  if (!chatUser) return;

  const params = new URLSearchParams(window.location.search);
  if (params.get("listingId") && params.get("peerId")) {
    activeListingId = Number(params.get("listingId"));
    activePeerId = Number(params.get("peerId"));
    document.getElementById("chatHeader").textContent = `${params.get("crop") || "Listing #" + activeListingId}`;
    if (params.get("phone")) updateHeaderCallButton(params.get("phone"));
    loadMessages();
  }

  loadThreads();
  document.getElementById("chatForm").addEventListener("submit", sendMessage);
  window.addEventListener("krishisetu:langchange", () => {
    loadThreads();
    if (activeListingId && activePeerId) loadMessages();
  });
  pollTimer = setInterval(() => {
    if (activeListingId && activePeerId) loadMessages();
  }, 5000);
});

async function loadThreads() {
  try {
    const { threads } = await apiFetch("/api/chat/threads");
    const list = document.getElementById("threadList");
    if (!threads.length) {
      list.innerHTML = `<div class="muted">${t("empty_threads")}</div>`;
      return;
    }
    list.innerHTML = threads
      .map((tItem) => {
        const key = `${tItem.listing_id}_${tItem.other_user_id}`;
        threadsByKey[key] = tItem;
        return `
        <div class="card" style="padding:10px; margin-bottom:8px;">
          <div class="inline-row" style="justify-content:space-between; gap:8px;">
            <div style="cursor:pointer; flex:1;" onclick="selectThreadByKey('${key}')">
              <strong>${esc(tItem.crop_name)}</strong> &bull; <span class="muted">${esc(tItem.other_user_name)}</span>
              <div class="muted">${esc(tItem.last_message)}</div>
            </div>
            ${buildCallButton(tItem.other_user_phone, "btn_call", "btn-sm")}
          </div>
        </div>`;
      })
      .join("");
  } catch {}
}

function selectThreadByKey(key) {
  const tItem = threadsByKey[key];
  if (!tItem) return;
  activeListingId = Number(tItem.listing_id);
  activePeerId = Number(tItem.other_user_id);
  document.getElementById("chatHeader").textContent = `${tItem.crop_name} — ${tItem.other_user_name}`;
  updateHeaderCallButton(tItem.other_user_phone, tItem.other_user_name);
  loadMessages();
}

async function loadMessages() {
  if (!activeListingId || !activePeerId) return;
  try {
    const data = await apiFetch(`/api/chat/messages/${activeListingId}/${activePeerId}`);
    if (data.peer && data.peer.phone) {
      updateHeaderCallButton(data.peer.phone, data.peer.full_name);
    }
    const messages = data.messages || [];
    const box = document.getElementById("chatBox");
    if (!messages.length) {
      box.innerHTML = `<div class="muted">${t("empty_msgs")}</div>`;
      return;
    }
    box.innerHTML = messages
      .map((m) => {
        const mine = m.sender_id === chatUser.id;
        return `
          <div class="msg ${mine ? "me" : "them"}">
            <div>${esc(m.message)}</div>
            ${m.offer_price ? `<div style="font-size:0.8rem;opacity:0.9;">&#8377;${esc(m.offer_price)}/kg</div>` : ""}
          </div>`;
      })
      .join("");
    box.scrollTop = box.scrollHeight;
  } catch {}
}

async function sendMessage(e) {
  e.preventDefault();
  if (!activeListingId || !activePeerId) {
    return showAlert("chatAlert", "Select a conversation or open Chat from Market first.", "error");
  }
  hideAlert("chatAlert");
  const msgInput = document.getElementById("chatMessage");
  const offerInput = document.getElementById("offerPrice");
  try {
    await apiFetch("/api/chat/messages", {
      method: "POST",
      body: JSON.stringify({
        listingId: activeListingId,
        receiverId: activePeerId,
        message: msgInput.value.trim(),
        offerPrice: offerInput.value ? Number(offerInput.value) : null,
      }),
    });
    msgInput.value = "";
    offerInput.value = "";
    loadMessages();
    loadThreads();
  } catch (err) {
    showAlert("chatAlert", err.message, "error");
  }
}
