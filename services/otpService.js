const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { query } = require("../database/db");
const { normalizeIndianPhone, sendTextBeeOtp } = require("./textbee");

const OTP_EXPIRY_MINUTES = 5;
const OTP_COOLDOWN_SECONDS = 45;
const MAX_VERIFY_ATTEMPTS = 5;

async function createAndSendOtp(rawPhone, purpose) {
  if (!["signup", "reset_password"].includes(purpose)) {
    throw new Error("Invalid OTP purpose.");
  }

  const phone = normalizeIndianPhone(rawPhone);

  // Cooldown check to prevent accidental SMS spam
  const recent = await query(
    `SELECT created_at FROM otp_codes
     WHERE phone = $1 AND purpose = $2
     ORDER BY created_at DESC LIMIT 1`,
    [phone, purpose]
  );

  if (recent.rows.length > 0) {
    const elapsedSec = (Date.now() - new Date(recent.rows[0].created_at).getTime()) / 1000;
    if (elapsedSec < OTP_COOLDOWN_SECONDS) {
      const wait = Math.ceil(OTP_COOLDOWN_SECONDS - elapsedSec);
      throw new Error(`Please wait ${wait} seconds before requesting another OTP.`);
    }
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const codeHash = await bcrypt.hash(otp, 10);

  // Invalidate older unused OTPs for the same phone & purpose
  await query(
    "UPDATE otp_codes SET used = TRUE WHERE phone = $1 AND purpose = $2 AND used = FALSE",
    [phone, purpose]
  );

  await query(
    `INSERT INTO otp_codes (phone, purpose, code_hash, expires_at)
     VALUES ($1, $2, $3, NOW() + ($4 || ' minutes')::INTERVAL)`,
    [phone, purpose, codeHash, String(OTP_EXPIRY_MINUTES)]
  );

  const delivery = await sendTextBeeOtp(phone, otp, purpose);
  return { phone, smsBatchId: delivery.smsBatchId, expiresInMinutes: OTP_EXPIRY_MINUTES };
}

async function verifyAndConsumeOtp(rawPhone, rawOtp, purpose) {
  const phone = normalizeIndianPhone(rawPhone);
  const otp = String(rawOtp || "").trim();
  if (!/^\d{6}$/.test(otp)) {
    throw new Error("Enter the 6-digit OTP received via SMS.");
  }

  const { rows } = await query(
    `SELECT id, code_hash, attempts, expires_at
     FROM otp_codes
     WHERE phone = $1 AND purpose = $2 AND used = FALSE AND expires_at > NOW()
     ORDER BY created_at DESC
     LIMIT 1`,
    [phone, purpose]
  );

  if (!rows.length) {
    throw new Error("OTP expired or not found. Please request a new OTP.");
  }

  const record = rows[0];
  if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
    await query("UPDATE otp_codes SET used = TRUE WHERE id = $1", [record.id]);
    throw new Error("Too many invalid OTP attempts. Please request a new OTP.");
  }

  const isMatch = await bcrypt.compare(otp, record.code_hash);
  if (!isMatch) {
    await query("UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $1", [record.id]);
    const remaining = MAX_VERIFY_ATTEMPTS - (record.attempts + 1);
    throw new Error(`Incorrect OTP. ${Math.max(0, remaining)} attempt(s) left.`);
  }

  await query("UPDATE otp_codes SET used = TRUE WHERE id = $1", [record.id]);
  return phone;
}

module.exports = { createAndSendOtp, verifyAndConsumeOtp };
