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
  console.log("[DB] PostgreSQL tables verified/initialized.");

  if (config.adminPhone && config.adminPassword) {
    const normalizedAdminPhone = normalizeIndianPhone(config.adminPhone);
    const existing = await pool.query("SELECT id, role FROM users WHERE phone = $1", [
      normalizedAdminPhone,
    ]);
    if (existing.rows.length === 0) {
      const hash = await bcrypt.hash(config.adminPassword, 10);
      await pool.query(
        `INSERT INTO users (full_name, phone, password_hash, role, village_city, seller_verified)
         VALUES ($1, $2, $3, 'admin', 'Headquarters', TRUE)`,
        ["KrishiSetu Admin", normalizedAdminPhone, hash]
      );
      console.log("[DB] Dedicated Admin account created from environment variables.");
    } else if (existing.rows[0].role !== "admin") {
      console.warn("[DB] Warning: ADMIN_PHONE belongs to a non-admin user.");
    }
  } else {
    console.warn("[DB] ADMIN_PHONE / ADMIN_PASSWORD not set yet. Set them in Render Environment Variables to enable Admin login.");
  }
}

module.exports = { initDatabase };
