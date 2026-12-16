const express = require("express");
const { query } = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { requireRole } = require("../middleware/roleGuard");

const router = express.Router();

// Approved marketplace listings (10 per page)
router.get("/", authenticate, async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = 10;
    const offset = (page - 1) * limit;
    const search = String(req.query.search || "").trim().toLowerCase();
    const category = String(req.query.category || "").trim();

    const conditions = ["l.status = 'approved'", "l.quantity_kg > 0"];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(LOWER(l.crop_name) LIKE $${params.length} OR LOWER(l.location_name) LIKE $${params.length})`);
    }
    if (category && category !== "All") {
      params.push(category);
      conditions.push(`l.category = $${params.length}`);
    }

    const whereClause = `WHERE ${conditions.join(" AND ")}`;

    const countRes = await query(`SELECT COUNT(*)::int AS total FROM listings l ${whereClause}`, params);
    const total = countRes.rows[0].total;

    params.push(limit, offset);
    const { rows } = await query(
      `SELECT l.id, l.farmer_id, l.crop_name, l.category, l.quantity_kg, l.price_per_kg,
              l.bulk_min_kg, l.bulk_price_per_kg, l.harvest_date, l.location_name,
              l.latitude, l.longitude, l.live_photo_base64, l.captured_at, l.created_at,
              u.full_name AS farmer_name, u.phone AS farmer_phone, u.seller_verified
       FROM listings l
       JOIN users u ON u.id = l.farmer_id
       ${whereClause}
       ORDER BY l.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json({
      items: rows,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Farmer's own listings (10 per page)
router.get("/mine", authenticate, requireRole("farmer"), async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = 10;
    const offset = (page - 1) * limit;

    const countRes = await query("SELECT COUNT(*)::int AS total FROM listings WHERE farmer_id = $1", [req.user.id]);
    const total = countRes.rows[0].total;

    const { rows } = await query(
      `SELECT * FROM listings
       WHERE farmer_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset]
    );

    res.json({
      items: rows,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create listing (requires verified Aadhaar seller + mandatory live camera photo)
router.post("/", authenticate, requireRole("farmer"), async (req, res) => {
  try {
    if (!req.user.seller_verified) {
      return res.status(403).json({
        error:
          req.user.verification_status === "pending"
            ? "Your Aadhaar verification is pending Admin approval. You can post crops once approved."
            : "Seller verification required: please upload your Aadhaar card photo in Profile or above before selling.",
      });
    }

    const {
      cropName,
      category = "Vegetables",
      quantityKg,
      pricePerKg,
      bulkMinKg = 50,
      bulkPricePerKg = null,
      harvestDate,
      locationName,
      latitude = null,
      longitude = null,
      livePhotoBase64,
      captureSource,
    } = req.body || {};

    if (captureSource !== "live_camera" || !livePhotoBase64 || !String(livePhotoBase64).startsWith("data:image/")) {
      return res.status(400).json({
        error: "Mandatory live camera photo is required. Gallery uploads are not allowed.",
      });
    }
    if (!cropName || !locationName || !harvestDate) {
      return res.status(400).json({ error: "Crop name, harvest date, and location are required." });
    }
    if (Number(quantityKg) <= 0 || Number(pricePerKg) <= 0) {
      return res.status(400).json({ error: "Quantity and price per kg must be positive numbers." });
    }

    const { rows } = await query(
      `INSERT INTO listings (
         farmer_id, crop_name, category, quantity_kg, price_per_kg,
         bulk_min_kg, bulk_price_per_kg, harvest_date, location_name,
         latitude, longitude, live_photo_base64, status
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending')
       RETURNING *`,
      [
        req.user.id,
        String(cropName).trim(),
        String(category).trim(),
        Number(quantityKg),
        Number(pricePerKg),
        Number(bulkMinKg) || 50,
        bulkPricePerKg ? Number(bulkPricePerKg) : Number((Number(pricePerKg) * 0.9).toFixed(2)),
        harvestDate,
        String(locationName).trim(),
        latitude !== null && latitude !== "" ? Number(latitude) : null,
        longitude !== null && longitude !== "" ? Number(longitude) : null,
        livePhotoBase64,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Listing submitted with live camera proof. Awaiting Admin approval.",
      listing: rows[0],
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/:id", authenticate, requireRole("farmer"), async (req, res) => {
  try {
    const { rowCount } = await query(
      "DELETE FROM listings WHERE id = $1 AND farmer_id = $2",
      [Number(req.params.id), req.user.id]
    );
    if (!rowCount) return res.status(404).json({ error: "Listing not found." });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
