const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { config } = require("../config/env");
const { query } = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { requireRole } = require("../middleware/roleGuard");
const { normalizeIndianPhone } = require("../services/textbee");
const { createAndSendOtp, verifyAndConsumeOtp } = require("../services/otpService");

const router = express.Router();

async function issuePersistentSession(user, deviceLabel = "") {
  const tokenId = crypto.randomBytes(24).toString("hex");
  await query(
    `INSERT INTO sessions (token_id, user_id, role, device_label)
     VALUES ($1, $2, $3, $4)`,
    [tokenId, user.id, user.role, String(deviceLabel).slice(0, 120)]
  );
  // Persistent token: stays valid across app restarts until user explicitly calls /logout
  return jwt.sign(
    { tid: tokenId, uid: user.id, role: user.role },
    config.jwtSecret
  );
}

// 1. Send TextBee SMS OTP (mandatory for signup & password change)
router.post("/send-otp", async (req, res) => {
  try {
    const { phone, purpose } = req.body || {};
    if (!["signup", "reset_password"].includes(purpose)) {
      return res.status(400).json({ error: "OTP purpose must be 'signup' or 'reset_password'." });
    }

    const normalized = normalizeIndianPhone(phone);
    const existing = await query("SELECT id, role FROM users WHERE phone = $1", [normalized]);

    if (purpose === "signup" && existing.rows.length > 0) {
      return res.status(409).json({ error: "This mobile number is already registered. Please log in." });
    }
    if (purpose === "reset_password" && existing.rows.length === 0) {
      return res.status(404).json({ error: "No account found for this mobile number." });
    }
    if (purpose === "reset_password" && existing.rows[0].role === "admin") {
      return res.status(403).json({ error: "Admin password cannot be reset via public OTP." });
    }

    const delivery = await createAndSendOtp(normalized, purpose);
    res.json({
      success: true,
      message: `OTP sent via SMS to ${delivery.phone}. Valid for ${delivery.expiresInMinutes} minutes.`,
      smsBatchId: delivery.smsBatchId,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 2. User Signup (strictly enforces verified TextBee OTP)
router.post("/signup", async (req, res) => {
  try {
    const { fullName, phone, password, role = "buyer", villageCity = "", otp, deviceLabel = "" } = req.body || {};

    if (!fullName || String(fullName).trim().length < 2) {
      return res.status(400).json({ error: "Please enter your full name." });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }
    if (!["buyer", "farmer"].includes(role)) {
      return res.status(400).json({ error: "Role must be either 'buyer' or 'farmer'." });
    }

    const normalized = await verifyAndConsumeOtp(phone, otp, "signup");
    const passwordHash = await bcrypt.hash(String(password), 10);

    const { rows } = await query(
      `INSERT INTO users (full_name, phone, password_hash, role, village_city)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, phone, role, village_city, seller_verified`,
      [String(fullName).trim(), normalized, passwordHash, role, String(villageCity).trim()]
    );

    const user = rows[0];
    const token = await issuePersistentSession(user, deviceLabel);
    res.status(201).json({ token, user });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "Mobile number is already registered." });
    }
    res.status(400).json({ error: err.message });
  }
});

// 3. Farmer / Buyer Login (Admin accounts are blocked here and must use Admin Portal)
router.post("/login", async (req, res) => {
  try {
    const { phone, password, deviceLabel = "" } = req.body || {};
    const normalized = normalizeIndianPhone(phone);

    const { rows } = await query("SELECT * FROM users WHERE phone = $1", [normalized]);
    if (!rows.length) {
      return res.status(401).json({ error: "Invalid mobile number or password." });
    }

    const user = rows[0];
    if (user.role === "admin") {
      return res.status(403).json({
        error: "Admin accounts must sign in using the dedicated Admin Login portal.",
      });
    }

    const ok = await bcrypt.compare(String(password || ""), user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid mobile number or password." });
    }

    const token = await issuePersistentSession(user, deviceLabel);
    res.json({
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        phone: user.phone,
        role: user.role,
        village_city: user.village_city,
        seller_verified: user.seller_verified,
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 4. Change / Reset Password (strictly enforces verified TextBee OTP)
router.post("/change-password", async (req, res) => {
  try {
    const { phone, otp, newPassword } = req.body || {};
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: "New password must be at least 6 characters." });
    }

    const normalized = await verifyAndConsumeOtp(phone, otp, "reset_password");
    const { rows } = await query("SELECT id, role FROM users WHERE phone = $1", [normalized]);
    if (!rows.length || rows[0].role === "admin") {
      return res.status(404).json({ error: "User account not found." });
    }

    const hash = await bcrypt.hash(String(newPassword), 10);
    await query(
      "UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2",
      [hash, rows[0].id]
    );
    // Revoke all old sessions after password change
    await query("UPDATE sessions SET revoked = TRUE WHERE user_id = $1", [rows[0].id]);

    res.json({
      success: true,
      message: "Password updated successfully. Please log in with your new password.",
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 5. Auto-login verification endpoint
router.get("/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

// 6. Explicit Logout (revokes current persistent session in PostgreSQL)
router.post("/logout", authenticate, async (req, res) => {
  await query("UPDATE sessions SET revoked = TRUE WHERE token_id = $1", [req.tokenId]);
  res.json({ success: true, message: "Logged out successfully." });
});

// 7. Farmer Seller KYC Verification (hashes ID reference; never stores raw sensitive ID)
router.post("/verify-seller", authenticate, requireRole("farmer"), async (req, res) => {
  try {
    const { kycReference } = req.body || {};
    const digits = String(kycReference || "").replace(/\D/g, "");
    if (digits.length !== 12) {
      return res.status(400).json({ error: "Enter a valid 12-digit verification number." });
    }
    const kycHash = crypto.createHash("sha256").update(digits + config.jwtSecret).digest("hex");
    await query(
      "UPDATE users SET seller_verified = TRUE, seller_kyc_hash = $1, updated_at = NOW() WHERE id = $2",
      [kycHash, req.user.id]
    );
    res.json({ success: true, seller_verified: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = { router, issuePersistentSession };
