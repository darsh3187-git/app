const express = require("express");
const { query, withTransaction } = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { requireRole } = require("../middleware/roleGuard");

const router = express.Router();

// Atomic stock-deducted order placement (prevents overselling under concurrent requests)
router.post("/", authenticate, requireRole("buyer"), async (req, res) => {
  try {
    const {
      listingId,
      quantityKg,
      orderType = "retail",
      deliveryAddress,
      deliveryLat = null,
      deliveryLng = null,
    } = req.body || {};

    const qty = Number(quantityKg);
    if (!listingId || qty <= 0) {
      return res.status(400).json({ error: "Valid listing and positive quantity are required." });
    }
    if (!deliveryAddress || String(deliveryAddress).trim().length < 4) {
      return res.status(400).json({ error: "Please provide a delivery address." });
    }

    const order = await withTransaction(async (client) => {
      const lockRes = await client.query(
        "SELECT * FROM listings WHERE id = $1 AND status = 'approved' FOR UPDATE",
        [Number(listingId)]
      );
      if (!lockRes.rows.length) {
        throw new Error("Approved crop listing not found.");
      }

      const listing = lockRes.rows[0];
      const available = Number(listing.quantity_kg);
      if (qty > available) {
        throw new Error(`Only ${available} kg available in stock.`);
      }

      const isBulk = orderType === "bulk" && qty >= Number(listing.bulk_min_kg || 50);
      const unitPrice = isBulk && listing.bulk_price_per_kg
        ? Number(listing.bulk_price_per_kg)
        : Number(listing.price_per_kg);
      const totalAmount = Number((unitPrice * qty).toFixed(2));

      await client.query(
        "UPDATE listings SET quantity_kg = quantity_kg - $1 WHERE id = $2",
        [qty, listing.id]
      );

      const insRes = await client.query(
        `INSERT INTO orders (
           listing_id, buyer_id, farmer_id, order_type, quantity_kg,
           unit_price, total_amount, delivery_address, delivery_lat, delivery_lng
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         RETURNING *`,
        [
          listing.id,
          req.user.id,
          listing.farmer_id,
          isBulk ? "bulk" : "retail",
          qty,
          unitPrice,
          totalAmount,
          String(deliveryAddress).trim(),
          deliveryLat !== null && deliveryLat !== "" ? Number(deliveryLat) : null,
          deliveryLng !== null && deliveryLng !== "" ? Number(deliveryLng) : null,
        ]
      );
      return insRes.rows[0];
    });

    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Paginated orders for buyer or farmer (10 per page)
router.get("/mine", authenticate, requireRole("buyer", "farmer"), async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = 10;
    const offset = (page - 1) * limit;
    const col = req.user.role === "farmer" ? "o.farmer_id" : "o.buyer_id";

    const countRes = await query(`SELECT COUNT(*)::int AS total FROM orders o WHERE ${col} = $1`, [req.user.id]);
    const total = countRes.rows[0].total;

    const { rows } = await query(
      `SELECT o.*, l.crop_name, l.location_name,
              b.full_name AS buyer_name, b.phone AS buyer_phone,
              f.full_name AS farmer_name, f.phone AS farmer_phone
       FROM orders o
       JOIN listings l ON l.id = o.listing_id
       JOIN users b ON b.id = o.buyer_id
       JOIN users f ON f.id = o.farmer_id
       WHERE ${col} = $1
       ORDER BY o.created_at DESC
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

router.patch("/:id/status", authenticate, requireRole("farmer"), async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!["confirmed", "packed", "in_transit", "delivered"].includes(status)) {
      return res.status(400).json({ error: "Invalid order status." });
    }
    const { rows } = await query(
      "UPDATE orders SET status = $1 WHERE id = $2 AND farmer_id = $3 RETURNING *",
      [status, Number(req.params.id), req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Order not found." });
    res.json({ success: true, order: rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
