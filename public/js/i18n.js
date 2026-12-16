const TRANSLATIONS = {
  en: {
    appTagline: "Direct Farm-to-Buyer Marketplace",
    loginTab: "Login",
    signupTab: "OTP Signup",
    resetTab: "Reset Password",
    marketplace: "Marketplace",
    sell: "Sell (Live Cam)",
    chat: "Chat",
    logistics: "Logistics",
    forecast: "Forecast",
    logout: "Logout",
  },
  kn: {
    appTagline: "ನೇರ ರೈತ-ಖರೀದಿದಾರ ಮಾರುಕಟ್ಟೆ",
    loginTab: "ಲಾಗಿನ್",
    signupTab: "OTP ನೋಂದಣಿ",
    resetTab: "ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ",
    marketplace: "ಮಾರುಕಟ್ಟೆ",
    sell: "ಮಾರಾಟ (ಲೈವ್ ಕ್ಯಾಮ್)",
    chat: "ಚಾಟ್",
    logistics: "ಸಾರಿಗೆ",
    forecast: "ಬೇಡಿಕೆ ಮುನ್ಸೂಚನೆ",
    logout: "ಲಾಗ್ ಔಟ್",
  },
  hi: {
    appTagline: "सीधा किसान-खरीदार बाज़ार",
    loginTab: "लॉगिन",
    signupTab: "OTP साइनअप",
    resetTab: "पासवर्ड बदलें",
    marketplace: "मार्केटप्लेस",
    sell: "बेचें (लाइव कैम)",
    chat: "चैट",
    logistics: "लॉजिस्टिक्स",
    forecast: "मांग पूर्वानुमान",
    logout: "लॉगआउट",
  },
};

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
