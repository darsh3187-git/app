const jwt = require("jsonwebtoken");
const { config } = require("../config/env");
const { query } = require("../database/db");

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
    if (!token) {
      return res.status(401).json({ error: "Authentication required. Please log in." });
    }

    const payload = jwt.verify(token, config.jwtSecret);
    const { rows } = await query(
      `SELECT s.token_id, s.revoked, u.id, u.full_name, u.phone, u.role, u.village_city,
              u.seller_verified, u.verification_status, u.verification_note,
              (u.aadhaar_photo_base64 IS NOT NULL AND u.aadhaar_photo_base64 <> '') AS has_aadhaar_photo
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_id = $1`,
      [payload.tid]
    );

    if (!rows.length || rows[0].revoked) {
      return res.status(401).json({ error: "Session ended. Please log in again." });
    }

    req.user = {
      id: rows[0].id,
      full_name: rows[0].full_name,
      phone: rows[0].phone,
      role: rows[0].role,
      village_city: rows[0].village_city,
      seller_verified: rows[0].seller_verified,
      verification_status: rows[0].verification_status,
      verification_note: rows[0].verification_note || "",
      has_aadhaar_photo: Boolean(rows[0].has_aadhaar_photo),
    };
    req.tokenId = rows[0].token_id;

    query("UPDATE sessions SET last_seen_at = NOW() WHERE token_id = $1", [req.tokenId]).catch(() => {});

    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or corrupted session token." });
  }
}

module.exports = { authenticate };
