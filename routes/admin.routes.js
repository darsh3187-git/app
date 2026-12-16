const express = require("express");
const bcrypt = require("bcryptjs");
const { query } = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { requireRole } = require("../middleware/roleGuard");
const { normalizeIndianPhone } = require("../services/textbee");
const { issuePersistentSession } = require("./auth.routes");

const router = express.Router();

// Dedicated Admin Login
router.post("/login", async (req, res) => {
  try {
    const { phone, password, deviceLabel = "Admin Portal" } = req.body || {};
    const normalized = normalizeIndianPhone(phone);

    const { rows } = await query(
      "SELECT * FROM users WHERE phone = $1 AND role = 'admin'",
      [normalized]
    );
    if (!rows.length) {
      return res.status(401).json({ error: "Invalid Admin credentials." });
    }

    const admin = rows[0];
    const ok = await bcrypt.compare(String(password || ""), admin.password_hash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid Admin credentials." });
    }

    const token = await issuePersistentSession(admin, deviceLabel);
    res.json({
      token,
      admin: {
        id: admin.id,
        full_name: admin.full_name,
        phone: admin.phone,
        role: "admin",
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.use(authenticate, requireRole("admin"));

router.get("/stats", async (req, res) => {
  try {
    const [usersRes, listingsRes, ordersRes, trRes] = await Promise.all([
      query(
        `SELECT
           COUNT(*) FILTER (WHERE role = 'farmer')::int AS farmers,
           COUNT(*) FILTER (WHERE role = 'buyer')::int AS buyers,
           COUNT(*) FILTER (WHERE role = 'farmer' AND verification_status = 'pending')::int AS pending_sellers
         FROM users`
      ),
      query(
        `SELECT
           COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_listings,
           COUNT(*) FILTER (WHERE status = 'approved')::int AS approved_listings,
           COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected_listings
         FROM listings`
      ),
      query(
        `SELECT
           COUNT(*)::int AS total_orders,
           COALESCE(SUM(total_amount), 0)::numeric(12,2) AS gross_volume_inr
         FROM orders WHERE status <> 'cancelled'`
      ),
      query(
        `SELECT COUNT(*) FILTER (WHERE verification_status = 'pending')::int AS pending_transporters
         FROM transporters`
      ),
    ]);

    res.json({
      ...usersRes.rows[0],
      ...listingsRes.rows[0],
      ...ordersRes.rows[0],
      ...trRes.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Seller Aadhaar Verification Queue
router.get("/verifications", async (req, res) => {
  try {
    const status = ["pending", "approved", "rejected"].includes(req.query.status)
      ? req.query.status
      : "pending";
    const { rows } = await query(
      `SELECT id, full_name, phone, village_city, seller_verified,
              verification_status, verification_note, aadhaar_photo_base64, updated_at
       FROM users
       WHERE role = 'farmer' AND verification_status = $1
       ORDER BY updated_at DESC
       LIMIT 30`,
      [status]
    );
    res.json({ items: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/verifications/:id/approve", async (req, res) => {
  try {
    const { note = "Aadhaar verified by Admin" } = req.body || {};
    const { rows } = await query(
      `UPDATE users
       SET seller_verified = TRUE, verification_status = 'approved', verification_note = $1, updated_at = NOW()
       WHERE id = $2 AND role = 'farmer'
       RETURNING id, full_name, seller_verified, verification_status`,
      [String(note).slice(0, 250), Number(req.params.id)]
    );
    if (!rows.length) return res.status(404).json({ error: "Seller not found." });
    res.json({ success: true, seller: rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/verifications/:id/reject", async (req, res) => {
  try {
    const { note = "Aadhaar photo unclear — please re-upload" } = req.body || {};
    const { rows } = await query(
      `UPDATE users
       SET seller_verified = FALSE, verification_status = 'rejected', verification_note = $1, updated_at = NOW()
       WHERE id = $2 AND role = 'farmer'
       RETURNING id, full_name, seller_verified, verification_status`,
      [String(note).slice(0, 250), Number(req.params.id)]
    );
    if (!rows.length) return res.status(404).json({ error: "Seller not found." });
    res.json({ success: true, seller: rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Transporter Vehicle & DL Document Verification Queue
router.get("/transporters", async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT * FROM transporters ORDER BY created_at DESC LIMIT 30`
    );
    res.json({ items: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/transporters/:id/:action", async (req, res) => {
  try {
    const action = req.params.action;
    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({ error: "Invalid action." });
    }
    const status = action === "approve" ? "approved" : "rejected";
    const { rows } = await query(
      "UPDATE transporters SET verification_status = $1 WHERE id = $2 RETURNING id, name, verification_status",
      [status, Number(req.params.id)]
    );
    if (!rows.length) return res.status(404).json({ error: "Transporter not found." });
    res.json({ success: true, transporter: rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Paginated listings review queue (10 per page)
router.get("/listings", async (req, res) => {
  try {
    const status = ["pending", "approved", "rejected"].includes(req.query.status)
      ? req.query.status
      : "pending";
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = 10;
    const offset = (page - 1) * limit;

    const countRes = await query("SELECT COUNT(*)::int AS total FROM listings WHERE status = $1", [status]);
    const total = countRes.rows[0].total;

    const { rows } = await query(
      `SELECT l.*, u.full_name AS farmer_name, u.phone AS farmer_phone, u.seller_verified
       FROM listings l
       JOIN users u ON u.id = l.farmer_id
       WHERE l.status = $1
       ORDER BY l.created_at DESC
       LIMIT $2 OFFSET $3`,
      [status, limit, offset]
    );

    res.json({
      items: rows,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/listings/:id/approve", async (req, res) => {
  try {
    const { note = "Approved after live-photo verification" } = req.body || {};
    const { rows } = await query(
      "UPDATE listings SET status = 'approved', admin_note = $1 WHERE id = $2 RETURNING id, status",
      [String(note).slice(0, 250), Number(req.params.id)]
    );
    if (!rows.length) return res.status(404).json({ error: "Listing not found." });
    res.json({ success: true, listing: rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/listings/:id/reject", async (req, res) => {
  try {
    const { note = "Photo unclear or details incomplete" } = req.body || {};
    const { rows } = await query(
      "UPDATE listings SET status = 'rejected', admin_note = $1 WHERE id = $2 RETURNING id, status",
      [String(note).slice(0, 250), Number(req.params.id)]
    );
    if (!rows.length) return res.status(404).json({ error: "Listing not found." });
    res.json({ success: true, listing: rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Paginated user directory (10 per page)
router.get("/users", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = 10;
    const offset = (page - 1) * limit;

    const countRes = await query("SELECT COUNT(*)::int AS total FROM users WHERE role <> 'admin'");
    const total = countRes.rows[0].total;

    const { rows } = await query(
      `SELECT id, full_name, phone, role, village_city, seller_verified, verification_status, created_at
       FROM users
       WHERE role <> 'admin'
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.json({
      items: rows,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
