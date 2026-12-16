function applyRoleVisibility(role) {
  document.querySelectorAll('[data-role="farmer-only"]').forEach((el) => {
    el.classList.toggle("hidden", role !== "farmer");
  });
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
