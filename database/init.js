const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const { pool } = require("./db");
const { config } = require("../config/env");
const { normalizeIndianPhone } = require("../services/textbee");

async function initDatabase() {
  const schemaPath = path.join(__dirname, "schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf8");
  await pool.query(sql);

  // Safe idempotent migrations for existing Neon PostgreSQL databases (preserves all data)
  await pool.query(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS aadhaar_photo_base64 TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_status VARCHAR(20) NOT NULL DEFAULT 'unverified';
    ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_note TEXT DEFAULT '';
    UPDATE users SET verification_status = 'approved' WHERE seller_verified = TRUE AND verification_status = 'unverified';

    ALTER TABLE transporters ADD COLUMN IF NOT EXISTS vehicle_photo_base64 TEXT;
    ALTER TABLE transporters ADD COLUMN IF NOT EXISTS dl_photo_base64 TEXT;
    ALTER TABLE transporters ADD COLUMN IF NOT EXISTS verification_status VARCHAR(20) NOT NULL DEFAULT 'pending';
  `);
  console.log("[DB] PostgreSQL tables & V3 verification columns ready.");

  if (config.adminPhone && config.adminPassword) {
    const normalizedAdminPhone = normalizeIndianPhone(config.adminPhone);
    const existing = await pool.query("SELECT id, role FROM users WHERE phone = $1", [
      normalizedAdminPhone,
    ]);
    if (existing.rows.length === 0) {
      const hash = await bcrypt.hash(config.adminPassword, 10);
      await pool.query(
        `INSERT INTO users (full_name, phone, password_hash, role, village_city, seller_verified, verification_status)
         VALUES ($1, $2, $3, 'admin', 'Headquarters', TRUE, 'approved')`,
        ["KrishiSetu Admin", normalizedAdminPhone, hash]
      );
      console.log("[DB] Dedicated Admin account created from environment variables.");
    } else if (existing.rows[0].role !== "admin") {
      console.warn("[DB] Warning: ADMIN_PHONE belongs to a non-admin user.");
    }
  } else {
    console.warn("[DB] ADMIN_PHONE / ADMIN_PASSWORD not set yet.");
  }
}

module.exports = { initDatabase };
