async function requireUserSession(allowedRoles = null) {
  const token = getToken(false);
  if (!token) {
    window.location.replace("index.html");
    return null;
  }

  // Optimistically return cached profile while confirming with server so pages feel instant
  try {
    const { user } = await apiFetch("/api/auth/me", {}, false);
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      window.location.replace(user.role === "farmer" ? "sell.html" : "marketplace.html");
      return null;
    }
    setSession(token, user, false);
    const nameSlot = document.getElementById("navUserName");
    if (nameSlot) nameSlot.textContent = `${user.full_name} (${user.role})`;
    return user;
  } catch (err) {
    // Only log out if token was actually cleared/revoked (401), not on brief offline hiccup
    if (!getToken(false)) {
      window.location.replace("index.html");
      return null;
    }
    return getSavedProfile(false);
  }
}

async function logoutUser() {
  try {
    await apiFetch("/api/auth/logout", { method: "POST" }, false);
  } catch {
    // Clear local session even if server is temporarily unreachable
  }
  clearSession(false);
  window.location.replace("index.html");
}
