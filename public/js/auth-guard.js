let _modalProfile = null;
let _modalAadhaarBase64 = "";

const MODAL_UPGRADE_SVG = '<svg class="cicon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#F59E0B" stroke="#B45309" stroke-width="1.5"/><path d="M12 16V8m0 0l-3.5 3.5M12 8l3.5 3.5" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const MODAL_UPLOAD_SVG = '<svg class="cicon" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/><path d="M12 16V8m0 0l-3.5 3.5M12 8l3.5 3.5" stroke="#1B5E36" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const MODAL_CHECK_SVG = '<svg class="cicon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#2ECC71" stroke="#1B5E36" stroke-width="1.5"/><polyline points="7.5 12.5 10.8 15.5 16.5 9" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const MODAL_ID_SVG = '<svg class="cicon" viewBox="0 0 24 24" fill="none"><rect x="2" y="4.5" width="20" height="15" rx="2.5" fill="#FFEDD5" stroke="#EA580C" stroke-width="1.5"/><circle cx="8" cy="11" r="2.2" fill="#1B5E36"/><path d="M5 16c.6-1.5 1.7-2.2 3-2.2s2.4.7 3 2.2" fill="#1B5E36"/><line x1="13" y1="9.5" x2="19" y2="9.5" stroke="#0284C7" stroke-width="1.8" stroke-linecap="round"/><line x1="13" y1="13" x2="18" y2="13" stroke="#EA580C" stroke-width="1.8" stroke-linecap="round"/></svg>';

function applyRoleVisibility(role) {
  document.querySelectorAll('[data-role="farmer-only"]').forEach((el) => {
    el.classList.toggle("hidden", role !== "farmer");
  });
}

function ensureProfileModalExists() {
  if (document.getElementById("ksProfileModal")) return;
  const wrap = document.createElement("div");
  wrap.id = "ksProfileModal";
  wrap.className = "modal-backdrop";
  wrap.innerHTML = `
    <div class="modal-card">
      <div class="inline-row" style="justify-content:space-between; margin-bottom:10px;">
        <h3 data-i18n="prof_title">${t("prof_title")}</h3>
        <button type="button" class="btn btn-outline btn-sm" onclick="closeProfileModal()" data-i18n="btn_close">${t("btn_close")}</button>
      </div>
      <div id="ksProfAlert" class="alert"></div>

      <div style="margin-bottom:10px;">
        <div style="font-weight:700; font-size:1.05rem;" id="ksProfName">-</div>
        <div class="muted" id="ksProfPhone">-</div>
        <div id="ksProfBadges" class="inline-row" style="margin-top:6px; flex-wrap:wrap;"></div>
      </div>

      <!-- Buyer -> Seller Upgrade Section -->
      <div id="ksUpgradeSection" class="hidden">
        <hr class="section-divider" />
        <div style="font-weight:700; margin-bottom:4px;" data-i18n="prof_upgrade_title">${t("prof_upgrade_title")}</div>
        <p class="muted" style="margin-bottom:10px;" data-i18n="prof_upgrade_desc">${t("prof_upgrade_desc")}</p>
        <button id="ksUpgradeBtn" type="button" class="btn btn-amber btn-full">
          ${MODAL_UPGRADE_SVG}<span data-i18n="btn_upgrade_seller">${t("btn_upgrade_seller")}</span>
        </button>
      </div>

      <!-- Seller Aadhaar Photo Verification Section -->
      <div id="ksAadhaarSection" class="hidden">
        <hr class="section-divider" />
        <div class="inline-row" style="margin-bottom:6px;">
          ${MODAL_ID_SVG}
          <strong data-i18n="prof_aadhaar_title">${t("prof_aadhaar_title")}</strong>
        </div>
        <div id="ksAadhaarStatus" class="alert show info"></div>
        <img id="ksAadhaarPreview" class="doc-preview hidden" alt="Aadhaar preview" />
        <form id="ksAadhaarForm" style="margin-top:10px;">
          <div class="form-group">
            <label for="ksAadhaarNum" data-i18n="lbl_aadhaar_num">${t("lbl_aadhaar_num")}</label>
            <input id="ksAadhaarNum" type="text" inputmode="numeric" maxlength="12" data-i18n-placeholder="ph_aadhaar_num" placeholder="${t("ph_aadhaar_num")}" />
          </div>
          <div class="form-group">
            <label for="ksAadhaarFile" data-i18n="lbl_aadhaar_pic">${t("lbl_aadhaar_pic")}</label>
            <input id="ksAadhaarFile" type="file" accept="image/*" capture="environment" />
          </div>
          <button id="ksAadhaarSubmitBtn" type="submit" class="btn btn-full">
            ${MODAL_UPLOAD_SVG}<span data-i18n="btn_submit_aadhaar">${t("btn_submit_aadhaar")}</span>
          </button>
        </form>
      </div>

      <!-- Edit Name & Village -->
      <hr class="section-divider" />
      <form id="ksEditProfileForm">
        <div class="form-group">
          <label for="ksEditName" data-i18n="lbl_fullname">${t("lbl_fullname")}</label>
          <input id="ksEditName" type="text" required />
        </div>
        <div class="form-group">
          <label for="ksEditLocation" data-i18n="lbl_location">${t("lbl_location")}</label>
          <input id="ksEditLocation" type="text" />
        </div>
        <button type="submit" class="btn btn-full">
          ${MODAL_CHECK_SVG}<span data-i18n="btn_save_profile">${t("btn_save_profile")}</span>
        </button>
      </form>
    </div>
  `;
  document.body.appendChild(wrap);

  wrap.addEventListener("click", (e) => {
    if (e.target === wrap) closeProfileModal();
  });

  document.getElementById("ksUpgradeBtn").addEventListener("click", handleModalUpgrade);
  document.getElementById("ksAadhaarFile").addEventListener("change", handleModalAadhaarFile);
  document.getElementById("ksAadhaarForm").addEventListener("submit", handleModalAadhaarSubmit);
  document.getElementById("ksEditProfileForm").addEventListener("submit", handleModalProfileSave);
  window.addEventListener("krishisetu:langchange", renderProfileModal);
}

async function openProfileModal() {
  ensureProfileModalExists();
  hideAlert("ksProfAlert");
  document.getElementById("ksProfileModal").classList.add("open");
  try {
    const data = await apiFetch("/api/auth/profile");
    _modalProfile = data.profile;
    document.getElementById("ksEditName").value = _modalProfile.full_name || "";
    document.getElementById("ksEditLocation").value = _modalProfile.village_city || "";
    const prev = document.getElementById("ksAadhaarPreview");
    if (_modalProfile.aadhaar_photo_base64) {
      prev.src = _modalProfile.aadhaar_photo_base64;
      prev.classList.remove("hidden");
    } else {
      prev.classList.add("hidden");
    }
    renderProfileModal();
  } catch (err) {
    showAlert("ksProfAlert", err.message, "error");
  }
}

function closeProfileModal() {
  const el = document.getElementById("ksProfileModal");
  if (el) el.classList.remove("open");
}

function renderProfileModal() {
  if (!_modalProfile) return;
  const p = _modalProfile;
  document.getElementById("ksProfName").textContent = p.full_name || "-";
  document.getElementById("ksProfPhone").textContent = `${p.phone}${p.village_city ? " • " + p.village_city : ""}`;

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
  document.getElementById("ksProfBadges").innerHTML = roleBadge + verBadge;

  document.getElementById("ksUpgradeSection").classList.toggle("hidden", p.role !== "buyer");
  document.getElementById("ksAadhaarSection").classList.toggle("hidden", p.role !== "farmer");
  applyRoleVisibility(p.role);

  if (p.role === "farmer") {
    const box = document.getElementById("ksAadhaarStatus");
    const form = document.getElementById("ksAadhaarForm");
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
  applyLanguage(getCurrentLang(), false);
}

async function handleModalUpgrade() {
  hideAlert("ksProfAlert");
  const btn = document.getElementById("ksUpgradeBtn");
  btn.disabled = true;
  try {
    const res = await apiFetch("/api/auth/upgrade-to-seller", { method: "POST" });
    setSession(res.token, res.user, false);
    _modalProfile = { ..._modalProfile, ...res.user };
    renderProfileModal();
    showAlert("ksProfAlert", res.message, "success");
    const nameSlot = document.getElementById("navUserName");
    if (nameSlot) nameSlot.textContent = `${res.user.full_name} (${res.user.role})`;
  } catch (err) {
    showAlert("ksProfAlert", err.message, "error");
  } finally {
    btn.disabled = false;
  }
}

async function handleModalAadhaarFile(e) {
  hideAlert("ksProfAlert");
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    _modalAadhaarBase64 = await readAndCompressImage(file, 960, 0.8);
    const img = document.getElementById("ksAadhaarPreview");
    img.src = _modalAadhaarBase64;
    img.classList.remove("hidden");
  } catch (err) {
    showAlert("ksProfAlert", err.message, "error");
  }
}

async function handleModalAadhaarSubmit(e) {
  e.preventDefault();
  hideAlert("ksProfAlert");
  if (!_modalAadhaarBase64) {
    return showAlert("ksProfAlert", "Please select or capture your Aadhaar card photo first.", "error");
  }
  const btn = document.getElementById("ksAadhaarSubmitBtn");
  btn.disabled = true;
  try {
    const res = await apiFetch("/api/auth/verify-seller", {
      method: "POST",
      body: JSON.stringify({
        kycReference: document.getElementById("ksAadhaarNum").value.trim(),
        aadhaarPhotoBase64: _modalAadhaarBase64,
      }),
    });
    setSession(getToken(false), res.user, false);
    _modalProfile = { ..._modalProfile, ...res.user, aadhaar_photo_base64: _modalAadhaarBase64 };
    renderProfileModal();
    showAlert("ksProfAlert", res.message, "success");
    if (typeof updateKycUI === "function") {
      window.location.reload();
    }
  } catch (err) {
    showAlert("ksProfAlert", err.message, "error");
  } finally {
    btn.disabled = false;
  }
}

async function handleModalProfileSave(e) {
  e.preventDefault();
  hideAlert("ksProfAlert");
  try {
    const res = await apiFetch("/api/auth/profile", {
      method: "PATCH",
      body: JSON.stringify({
        fullName: document.getElementById("ksEditName").value.trim(),
        villageCity: document.getElementById("ksEditLocation").value.trim(),
      }),
    });
    setSession(getToken(false), res.user, false);
    _modalProfile = { ..._modalProfile, ...res.user };
    renderProfileModal();
    showAlert("ksProfAlert", "Profile updated!", "success");
    const nameSlot = document.getElementById("navUserName");
    if (nameSlot) nameSlot.textContent = `${res.user.full_name} (${res.user.role})`;
  } catch (err) {
    showAlert("ksProfAlert", err.message, "error");
  }
}

async function requireUserSession(allowedRoles = null) {
  const token = getToken(false);
  if (!token) {
    window.location.replace("index.html");
    return null;
  }

  const cached = getSavedProfile(false);
  if (cached && cached.role) {
    applyRoleVisibility(cached.role);
  }

  try {
    const { user } = await apiFetch("/api/auth/me", {}, false);
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      window.location.replace(user.role === "farmer" ? "sell.html" : "marketplace.html");
      return null;
    }
    setSession(token, user, false);
    applyRoleVisibility(user.role);
    const nameSlot = document.getElementById("navUserName");
    if (nameSlot) nameSlot.textContent = `${user.full_name} (${user.role})`;

    // Auto-open Profile modal if redirected from profile.html
    const params = new URLSearchParams(window.location.search);
    if (params.get("profile") === "1") {
      openProfileModal();
    }
    return user;
  } catch (err) {
    if (!getToken(false)) {
      window.location.replace("index.html");
      return null;
    }
    return cached;
  }
}

async function logoutUser() {
  try {
    await apiFetch("/api/auth/logout", { method: "POST" }, false);
  } catch {}
  clearSession(false);
  window.location.replace("index.html");
}
