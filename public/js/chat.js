let chatUser = null;
let activeListingId = null;
let activePeerId = null;
let pollTimer = null;

document.addEventListener("DOMContentLoaded", async () => {
  chatUser = await requireUserSession(["buyer", "farmer"]);
  if (!chatUser) return;

  const params = new URLSearchParams(window.location.search);
  if (params.get("listingId") && params.get("peerId")) {
    activeListingId = Number(params.get("listingId"));
    activePeerId = Number(params.get("peerId"));
    document.getElementById("chatHeader").textContent = `Negotiating: ${params.get("crop") || "Listing #" + activeListingId}`;
    loadMessages();
  }

  loadThreads();
  document.getElementById("chatForm").addEventListener("submit", sendMessage);
  pollTimer = setInterval(() => {
    if (activeListingId && activePeerId) loadMessages();
  }, 5000);
});

async function loadThreads() {
  try {
    const { threads } = await apiFetch("/api/chat/threads");
    const list = document.getElementById("threadList");
    if (!threads.length) {
      list.innerHTML = `<div class="muted">No active chats yet. Open any crop in Marketplace and tap Negotiate.</div>`;
      return;
    }
    list.innerHTML = threads
      .map(
        (t) => `
        <div class="card" style="padding:10px; margin-bottom:8px; cursor:pointer;"
             onclick="selectThread(${t.listing_id}, ${t.other_user_id}, '${String(t.crop_name).replace(/'/g, "")}', '${String(t.other_user_name).replace(/'/g, "")}')">
          <strong>${t.crop_name}</strong> &bull; <span class="muted">${t.other_user_name}</span>
          <div class="muted">${t.last_message}</div>
        </div>`
      )
      .join("");
  } catch {}
}

function selectThread(listingId, peerId, cropName, peerName) {
  activeListingId = listingId;
  activePeerId = peerId;
  document.getElementById("chatHeader").textContent = `${cropName} — ${peerName}`;
  loadMessages();
}

async function loadMessages() {
  if (!activeListingId || !activePeerId) return;
  try {
    const { messages } = await apiFetch(`/api/chat/messages/${activeListingId}/${activePeerId}`);
    const box = document.getElementById("chatBox");
    if (!messages.length) {
      box.innerHTML = `<div class="muted">Start price & quantity negotiation below.</div>`;
      return;
    }
    box.innerHTML = messages
      .map((m) => {
        const mine = m.sender_id === chatUser.id;
        return `
          <div class="msg ${mine ? "me" : "them"}">
            <div>${m.message}</div>
            ${m.offer_price ? `<div style="font-size:0.8rem;opacity:0.9;">Offered: &#8377;${m.offer_price}/kg</div>` : ""}
          </div>`;
      })
      .join("");
    box.scrollTop = box.scrollHeight;
  } catch {}
}

async function sendMessage(e) {
  e.preventDefault();
  if (!activeListingId || !activePeerId) {
    return showAlert("chatAlert", "Select a conversation or open Negotiate from Marketplace first.", "error");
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
