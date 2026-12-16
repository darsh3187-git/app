async function requireAdminSession() {
  const token = getToken(true);
  if (!token) {
    window.location.replace("admin-login.html");
    return null;
  }
  try {
    const { user } = await apiFetch("/api/auth/me", {}, true);
    if (user.role !== "admin") {
      clearSession(true);
      window.location.replace("admin-login.html");
      return null;
    }
    setSession(token, user, true);
    return user;
  } catch {
    clearSession(true);
    window.location.replace("admin-login.html");
    return null;
  }
}

async function logoutAdmin() {
  try {
    await apiFetch("/api/auth/logout", { method: "POST" }, true);
  } catch {}
  clearSession(true);
  window.location.replace("admin-login.html");
}
