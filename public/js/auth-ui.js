// Auto-login immediately if a persistent session exists (no login required until Logout)
document.addEventListener("DOMContentLoaded", async () => {
  const token = getToken(false);
  if (token) {
    const cached = getSavedProfile(false);
    try {
      const { user } = await apiFetch("/api/auth/me", {}, false);
      setSession(token, user, false);
      window.location.replace(user.role === "farmer" ? "sell.html" : "marketplace.html");
      return;
    } catch {
      if (getToken(false) && cached) {
        window.location.replace(cached.role === "farmer" ? "sell.html" : "marketplace.html");
        return;
      }
      clearSession(false);
    }
  }
  bindAuthHandlers();
});

function switchTab(tabName) {
  hideAlert("authAlert");
  ["login", "signup", "reset"].forEach((t) => {
    document.getElementById(`panel-${t}`).classList.toggle("hidden", t !== tabName);
    document.getElementById(`tab-${t}`).classList.toggle("active", t === tabName);
  });
}

function bindAuthHandlers() {
  // Login form
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    hideAlert("authAlert");
    const btn = e.target.querySelector("button[type='submit']");
    btn.disabled = true;
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          phone: document.getElementById("loginPhone").value.trim(),
          password: document.getElementById("loginPassword").value,
          deviceLabel: navigator.userAgent.slice(0, 80),
        }),
      });
      setSession(data.token, data.user, false);
      window.location.replace(data.user.role === "farmer" ? "sell.html" : "marketplace.html");
    } catch (err) {
      showAlert("authAlert", err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  // Send Signup OTP via TextBee
  document.getElementById("sendSignupOtpBtn").addEventListener("click", async (e) => {
    hideAlert("authAlert");
    const btn = e.target;
    const phone = document.getElementById("signupPhone").value.trim();
    if (!phone) return showAlert("authAlert", "Enter your 10-digit mobile number first.", "error");
    btn.disabled = true;
    try {
      const res = await apiFetch("/api/auth/send-otp", {
        method: "POST",
        body: JSON.stringify({ phone, purpose: "signup" }),
      });
      showAlert("authAlert", res.message, "success");
    } catch (err) {
      showAlert("authAlert", err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  // Signup submit (requires verified TextBee OTP)
  document.getElementById("signupForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    hideAlert("authAlert");
    const btn = e.target.querySelector("button[type='submit']");
    btn.disabled = true;
    try {
      const data = await apiFetch("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          fullName: document.getElementById("signupName").value.trim(),
          phone: document.getElementById("signupPhone").value.trim(),
          role: document.getElementById("signupRole").value,
          villageCity: document.getElementById("signupLocation").value.trim(),
          password: document.getElementById("signupPassword").value,
          otp: document.getElementById("signupOtp").value.trim(),
          deviceLabel: navigator.userAgent.slice(0, 80),
        }),
      });
      setSession(data.token, data.user, false);
      window.location.replace(data.user.role === "farmer" ? "sell.html" : "marketplace.html");
    } catch (err) {
      showAlert("authAlert", err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  // Send Password Reset OTP via TextBee
  document.getElementById("sendResetOtpBtn").addEventListener("click", async (e) => {
    hideAlert("authAlert");
    const btn = e.target;
    const phone = document.getElementById("resetPhone").value.trim();
    if (!phone) return showAlert("authAlert", "Enter your registered mobile number first.", "error");
    btn.disabled = true;
    try {
      const res = await apiFetch("/api/auth/send-otp", {
        method: "POST",
        body: JSON.stringify({ phone, purpose: "reset_password" }),
      });
      showAlert("authAlert", res.message, "success");
    } catch (err) {
      showAlert("authAlert", err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  // Change Password submit (requires verified TextBee OTP)
  document.getElementById("resetForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    hideAlert("authAlert");
    const btn = e.target.querySelector("button[type='submit']");
    btn.disabled = true;
    try {
      const res = await apiFetch("/api/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          phone: document.getElementById("resetPhone").value.trim(),
          otp: document.getElementById("resetOtp").value.trim(),
          newPassword: document.getElementById("resetNewPassword").value,
        }),
      });
      showAlert("authAlert", res.message, "success");
      e.target.reset();
      switchTab("login");
      showAlert("authAlert", res.message, "success");
    } catch (err) {
      showAlert("authAlert", err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });
}
