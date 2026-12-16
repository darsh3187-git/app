// IMPORTANT: Replace this with your live Render Web Service HTTPS URL before building the APK
const RENDER_API_URL = "https://YOUR-RENDER-APP-NAME.onrender.com";

function resolveApiBase() {
  const host = window.location.hostname;
  const proto = window.location.protocol;
  const isCapacitorNative =
    Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform());

  // Inside Capacitor APK (https://localhost or capacitor://) -> call Render backend
  if (isCapacitorNative || proto === "capacitor:" || proto === "file:" || (host === "localhost" && proto === "https:")) {
    return RENDER_API_URL.replace(/\/+$/, "");
  }

  // Running on local dev server (http://localhost:3000) or directly on Render browser URL
  return "";
}

const API_BASE = resolveApiBase();

const TOKEN_KEYS = {
  user: "krishisetu_user_token",
  userData: "krishisetu_user_profile",
  admin: "krishisetu_admin_token",
  adminData: "krishisetu_admin_profile",
};

function getToken(isAdmin = false) {
  return localStorage.getItem(isAdmin ? TOKEN_KEYS.admin : TOKEN_KEYS.user);
}

function getSavedProfile(isAdmin = false) {
  try {
    const raw = localStorage.getItem(isAdmin ? TOKEN_KEYS.adminData : TOKEN_KEYS.userData);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setSession(token, profile, isAdmin = false) {
  localStorage.setItem(isAdmin ? TOKEN_KEYS.admin : TOKEN_KEYS.user, token);
  localStorage.setItem(isAdmin ? TOKEN_KEYS.adminData : TOKEN_KEYS.userData, JSON.stringify(profile));
}

function clearSession(isAdmin = false) {
  localStorage.removeItem(isAdmin ? TOKEN_KEYS.admin : TOKEN_KEYS.user);
  localStorage.removeItem(isAdmin ? TOKEN_KEYS.adminData : TOKEN_KEYS.userData);
}

async function apiFetch(path, options = {}, isAdmin = false) {
  const token = getToken(isAdmin);
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch (networkErr) {
    throw new Error("Cannot reach KrishiSetu server. Check internet connection or Render backend URL.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) {
      clearSession(isAdmin);
    }
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function showAlert(elId, message, type = "error") {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = message;
  el.className = `alert show ${type}`;
}

function hideAlert(elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.className = "alert";
  el.textContent = "";
}
