const TRANSLATIONS = {
  en: {
    appTagline: "Direct Farm-to-Buyer Marketplace",
    loginTab: "Login",
    signupTab: "Signup",
    resetTab: "Reset",
    marketplace: "Market",
    sell: "Sell",
    chat: "Chat",
    logistics: "Logistics",
    forecast: "Forecast",
    logout: "Logout",
  },
  kn: {
    appTagline: "ನೇರ ರೈತ-ಖರೀದಿದಾರ ಮಾರುಕಟ್ಟೆ",
    loginTab: "ಲಾಗಿನ್",
    signupTab: "ನೋಂದಣಿ",
    resetTab: "ಪಾಸ್‌ವರ್ಡ್",
    marketplace: "ಮಾರುಕಟ್ಟೆ",
    sell: "ಮಾರಾಟ",
    chat: "ಚಾಟ್",
    logistics: "ಸಾರಿಗೆ",
    forecast: "ಮುನ್ಸೂಚನೆ",
    logout: "ಲಾಗ್ ಔಟ್",
  },
  hi: {
    appTagline: "सीधा किसान-खरीदार बाज़ार",
    loginTab: "लॉगिन",
    signupTab: "साइनअप",
    resetTab: "पासवर्ड",
    marketplace: "बाज़ार",
    sell: "बेचें",
    chat: "चैट",
    logistics: "सारांश",
    forecast: "पूर्वानुमान",
    logout: "लॉगआउट",
  },
};

const EYE_OPEN_SVG = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF_SVG = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
const PHONE_ICON_SVG = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const showing = input.type === "text";
  input.type = showing ? "password" : "text";
  if (btn) {
    btn.innerHTML = showing ? EYE_OPEN_SVG : EYE_OFF_SVG;
    btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    btn.title = showing ? "Show password" : "Hide password";
  }
}

function sanitizeTel(phone) {
  return String(phone || "").replace(/[^+\d]/g, "");
}

function buildCallButton(phone, label = "Call", extraClass = "") {
  const clean = sanitizeTel(phone);
  if (!clean) return "";
  return `<a class="btn btn-call ${extraClass}" href="tel:${clean}" title="Call ${clean}">${PHONE_ICON_SVG}<span>${label}</span></a>`;
}

function applyLanguage(lang) {
  const chosen = TRANSLATIONS[lang] ? lang : "en";
  localStorage.setItem("krishisetu_lang", chosen);
  const dict = TRANSLATIONS[chosen];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
}

function initLanguageSelector() {
  const saved = localStorage.getItem("krishisetu_lang") || "en";
  const sel = document.getElementById("langSelect");
  if (sel) {
    sel.value = saved;
    sel.addEventListener("change", () => applyLanguage(sel.value));
  }
  applyLanguage(saved);
}

function startVoiceInput(targetInputId) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    alert("Voice input is not supported on this device browser.");
    return;
  }
  const rec = new SpeechRec();
  const lang = localStorage.getItem("krishisetu_lang") || "en";
  rec.lang = lang === "kn" ? "kn-IN" : lang === "hi" ? "hi-IN" : "en-IN";
  rec.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    const input = document.getElementById(targetInputId);
    if (input) input.value = transcript;
  };
  rec.start();
}

document.addEventListener("DOMContentLoaded", initLanguageSelector);
