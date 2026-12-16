let profileData = null;
let selectedAadhaarBase64 = "";

document.addEventListener("DOMContentLoaded", async () => {
  const user = await requireUserSession(["buyer", "farmer"]);
  if (!user) return;
  await loadProfile();

  document.getElementById("editProfileForm").addEventListener("submit", saveProfile);
  document.getElementById("upgradeSellerBtn").addEventListener("click", upgradeToSeller);
  document.getElementById("aadhaarFile").addEventListener("change", handleAadhaarFile);
  document.getElementById("aadhaarForm").addEventListener("submit", submitAadhaar);
  window.addEventListener("krishisetu:langchange", renderProfileUI);
});

async function loadProfile() {
  hideAlert("profileAlert");
  try {
    const data = await apiFetch("/api/auth/profile");
    profileData = data.profile;
    document.getElementById("statOrders").textContent = data.stats.my_orders || 0;
    document.getElementById("statListings").textContent = data.stats.my_listings || 0;
    document.getElementById("editName").value = profileData.full_name || "";
    document.getElementById("editLocation").value = profileData.village_city || "";
    if (profileData.aadhaar_photo_base64) {
      const img = document.getElementById("aadhaarPreview");
      img.src = profileData.aadhaar_photo_base64;
      img.classList.remove("hidden");
    }
    renderProfileUI();
  } catch (err) {
    showAlert("profileAlert", err.message, "error");
  }
}

function renderProfileUI() {
  if (!profileData) return;
  const p = profileData;
  document.getElementById("profileAvatar").textContent = (p.full_name || "K").trim().charAt(0).toUpperCase();
  document.getElementById("profNameHeading").textContent = p.full_name;
  document.getElementById("profPhoneLine").textContent = `${p.phone}${p.village_city ? " • " + p.village_city : ""}`;

  const roleBadge =
    p.role === "farmer"
      ? `<span class="badge badge-green">${t("role_farmer")}</span>`
      : `<span class="badge badge-blue">${t("role_buyer")}</span>`;

  let verBadge = "";
  if (p.role === "farmer") {
    if (p.seller_verified || p.verification_status === "approved") {
      verBadge = `<span class="badge badge-green">${t("status_verified")}</span>`;
    } else if (p.verification_status === "pending") {
      verBadge = `<span class="badge badge-amber">${t("status_pending")}</span>`;
    } else if (p.verification_status === "rejected") {
      verBadge = `<span class="badge badge-red">${t("status_rejected")}</span>`;
    } else {
      verBadge = `<span class="badge badge-amber">${t("status_unverified")}</span>`;
    }
  }
  document.getElementById("profBadges").innerHTML = roleBadge + verBadge;

  // Toggle Buyer->Seller upgrade vs Seller Aadhaar Verification
  document.getElementById("upgradeCard").classList.toggle("hidden", p.role !== "buyer");
  document.getElementById("aadhaarCard").classList.toggle("hidden", p.role !== "farmer");
  applyRoleVisibility(p.role);

  if (p.role === "farmer") {
    const box = document.getElementById("aadhaarStatusBox");
    const form = document.getElementById("aadhaarForm");
    if (p.seller_verified || p.verification_status === "approved") {
      box.className = "alert show success";
      box.textContent = t("sell_verify_approved");
      form.classList.add("hidden");
    } else if (p.verification_status === "pending") {
      box.className = "alert show info";
      box.textContent = t("sell_verify_pending");
      form.classList.remove("hidden");
    } else if (p.verification_status === "rejected") {
      box.className = "alert show error";
      box.textContent = `${t("sell_verify_rejected")}${p.verification_note ? " (" + p.verification_note + ")" : ""}`;
      form.classList.remove("hidden");
    } else {
      box.className = "alert show warning";
      box.textContent = t("sell_verify_needed");
      form.classList.remove("hidden");
    }
  }
}

async function saveProfile(e) {
  e.preventDefault();
  hideAlert("profileAlert");
  try {
    const res = await apiFetch("/api/auth/profile", {
      method: "PATCH",
      body: JSON.stringify({
        fullName: document.getElementById("editName").value.trim(),
        villageCity: document.getElementById("editLocation").value.trim(),
      }),
    });
    profileData = { ...profileData, ...res.user };
    setSession(getToken(false), res.user, false);
    renderProfileUI();
    showAlert("profileAlert", "Profile updated!", "success");
  } catch (err) {
    showAlert("profileAlert", err.message, "error");
  }
}

async function upgradeToSeller() {
  hideAlert("profileAlert");
  const btn = document.getElementById("upgradeSellerBtn");
  btn.disabled = true;
  try {
    const res = await apiFetch("/api/auth/upgrade-to-seller", { method: "POST" });
    setSession(res.token, res.user, false);
    profileData = { ...profileData, ...res.user };
    renderProfileUI();
    showAlert("profileAlert", res.message, "success");
  } catch (err) {
    showAlert("profileAlert", err.message, "error");
  } finally {
    btn.disabled = false;
  }
}

async function handleAadhaarFile(e) {
  hideAlert("profileAlert");
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    selectedAadhaarBase64 = await readAndCompressImage(file, 960, 0.8);
    const img = document.getElementById("aadhaarPreview");
    img.src = selectedAadhaarBase64;
    img.classList.remove("hidden");
  } catch (err) {
    showAlert("profileAlert", err.message, "error");
  }
}

async function submitAadhaar(e) {
  e.preventDefault();
  hideAlert("profileAlert");
  if (!selectedAadhaarBase64) {
    return showAlert("profileAlert", "Please select or capture your Aadhaar card photo first.", "error");
  }
  const btn = document.getElementById("submitAadhaarBtn");
  btn.disabled = true;
  try {
    const res = await apiFetch("/api/auth/verify-seller", {
      method: "POST",
      body: JSON.stringify({
        kycReference: document.getElementById("aadhaarNumber").value.trim(),
        aadhaarPhotoBase64: selectedAadhaarBase64,
      }),
    });
    setSession(getToken(false), res.user, false);
    profileData = { ...profileData, ...res.user, aadhaar_photo_base64: selectedAadhaarBase64 };
    renderProfileUI();
    showAlert("profileAlert", res.message, "success");
  } catch (err) {
    showAlert("profileAlert", err.message, "error");
  } finally {
    btn.disabled = false;
  }
}
