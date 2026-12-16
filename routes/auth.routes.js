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
  return jwt.sign(
    { tid: tokenId, uid: user.id, role: user.role },
    config.jwtSecret
  );
}

// 1. Send TextBee SMS OTP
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

// 2. User Signup (strictly enforces TextBee OTP)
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
       RETURNING id, full_name, phone, role, village_city, seller_verified, verification_status, verification_note`,
      [String(fullName).trim(), normalized, passwordHash, role, String(villageCity).trim()]
    );

    const user = { ...rows[0], has_aadhaar_photo: false };
    const token = await issuePersistentSession(user, deviceLabel);
    res.status(201).json({ token, user });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "Mobile number is already registered." });
    }
    res.status(400).json({ error: err.message });
  }
});

// 3. Farmer / Buyer Login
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
        verification_status: user.verification_status,
        verification_note: user.verification_note || "",
        has_aadhaar_photo: Boolean(user.aadhaar_photo_base64),
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 4. Change / Reset Password (requires TextBee OTP)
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
    await query("UPDATE sessions SET revoked = TRUE WHERE user_id = $1", [rows[0].id]);

    res.json({
      success: true,
      message: "Password updated successfully. Please log in with your new password.",
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 5. Current user info
router.get("/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

// 6. Detailed Profile (includes counts + Aadhaar preview if uploaded)
router.get("/profile", authenticate, requireRole("buyer", "farmer"), async (req, res) => {
  try {
    const [uRes, statsRes] = await Promise.all([
      query(
        `SELECT id, full_name, phone, role, village_city, seller_verified,
                verification_status, verification_note, aadhaar_photo_base64, created_at
         FROM users WHERE id = $1`,
        [req.user.id]
      ),
      query(
        `SELECT
           (SELECT COUNT(*)::int FROM listings WHERE farmer_id = $1) AS my_listings,
           (SELECT COUNT(*)::int FROM orders WHERE buyer_id = $1 OR farmer_id = $1) AS my_orders`,
        [req.user.id]
      ),
    ]);
    res.json({
      profile: uRes.rows[0],
      stats: statsRes.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Update Profile (name & village/city)
router.patch("/profile", authenticate, requireRole("buyer", "farmer"), async (req, res) => {
  try {
    const { fullName, villageCity } = req.body || {};
    if (!fullName || String(fullName).trim().length < 2) {
      return res.status(400).json({ error: "Please enter a valid full name." });
    }
    const { rows } = await query(
      `UPDATE users SET full_name = $1, village_city = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING id, full_name, phone, role, village_city, seller_verified, verification_status, verification_note`,
      [String(fullName).trim(), String(villageCity || "").trim(), req.user.id]
    );
    res.json({ success: true, user: { ...rows[0], has_aadhaar_photo: req.user.has_aadhaar_photo } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 8. Upgrade Buyer Account -> Seller (Farmer) from Profile Page
router.post("/upgrade-to-seller", authenticate, requireRole("buyer"), async (req, res) => {
  try {
    const { rows } = await query(
      `UPDATE users SET role = 'farmer', updated_at = NOW()
       WHERE id = $1
       RETURNING id, full_name, phone, role, village_city, seller_verified, verification_status, verification_note`,
      [req.user.id]
    );
    await query("UPDATE sessions SET role = 'farmer' WHERE user_id = $1 AND revoked = FALSE", [req.user.id]);
    const updatedUser = { ...rows[0], has_aadhaar_photo: req.user.has_aadhaar_photo };
    const newToken = await issuePersistentSession(updatedUser, "Upgraded to Seller");
    // Revoke old buyer token so clean farmer token is used
    await query("UPDATE sessions SET revoked = TRUE WHERE token_id = $1", [req.tokenId]);

    res.json({
      success: true,
      message: "Account upgraded to Seller! Please upload your Aadhaar photo to get verified and start selling.",
      token: newToken,
      user: updatedUser,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 9. Seller Verification — Upload Aadhaar Photo (required before selling)
router.post("/verify-seller", authenticate, requireRole("farmer"), async (req, res) => {
  try {
    const { kycReference = "", aadhaarPhotoBase64 } = req.body || {};
    if (!aadhaarPhotoBase64 || !String(aadhaarPhotoBase64).startsWith("data:image/")) {
      return res.status(400).json({ error: "Please upload a clear photo of your Aadhaar card." });
    }

    let kycHash = null;
    const digits = String(kycReference || "").replace(/\D/g, "");
    if (digits.length > 0) {
      if (digits.length !== 12) {
        return res.status(400).json({ error: "Aadhaar number must be 12 digits (or leave blank and upload photo only)." });
      }
      kycHash = crypto.createHash("sha256").update(digits + config.jwtSecret).digest("hex");
    }

    const { rows } = await query(
      `UPDATE users
       SET aadhaar_photo_base64 = $1,
           seller_kyc_hash = COALESCE($2, seller_kyc_hash),
           seller_verified = FALSE,
           verification_status = 'pending',
           verification_note = 'Submitted for Admin review',
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, full_name, phone, role, village_city, seller_verified, verification_status, verification_note`,
      [aadhaarPhotoBase64, kycHash, req.user.id]
    );

    res.json({
      success: true,
      message: "Aadhaar photo uploaded! Awaiting Admin verification before listing crops.",
      user: { ...rows[0], has_aadhaar_photo: true },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 10. Explicit Logout
router.post("/logout", authenticate, async (req, res) => {
  await query("UPDATE sessions SET revoked = TRUE WHERE token_id = $1", [req.tokenId]);
  res.json({ success: true, message: "Logged out successfully." });
});

module.exports = { router, issuePersistentSession };
