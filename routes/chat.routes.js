const express = require("express");
const { query } = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { requireRole } = require("../middleware/roleGuard");

const router = express.Router();

router.use(authenticate, requireRole("buyer", "farmer"));

// Conversation threads involving current user (includes peer phone for 1-tap Call)
router.get("/threads", async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT DISTINCT ON (m.listing_id, LEAST(m.sender_id, m.receiver_id), GREATEST(m.sender_id, m.receiver_id))
         m.listing_id,
         l.crop_name,
         l.price_per_kg,
         CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END AS other_user_id,
         u.full_name AS other_user_name,
         u.phone AS other_user_phone,
         u.role AS other_user_role,
         m.message AS last_message,
         m.offer_price AS last_offer_price,
         m.created_at AS last_message_at
       FROM chat_messages m
       JOIN listings l ON l.id = m.listing_id
       JOIN users u ON u.id = CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END
       WHERE m.sender_id = $1 OR m.receiver_id = $1
       ORDER BY m.listing_id, LEAST(m.sender_id, m.receiver_id), GREATEST(m.sender_id, m.receiver_id), m.created_at DESC`,
      [req.user.id]
    );

    rows.sort((a, b) => new Date(b.last_message_at) - new Date(a.last_message_at));
    res.json({ threads: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Messages for a specific listing & peer + peer phone contact details
router.get("/messages/:listingId/:otherUserId", async (req, res) => {
  try {
    const listingId = Number(req.params.listingId);
    const otherUserId = Number(req.params.otherUserId);

    const [msgRes, peerRes] = await Promise.all([
      query(
        `SELECT m.*, s.full_name AS sender_name
         FROM chat_messages m
         JOIN users s ON s.id = m.sender_id
         WHERE m.listing_id = $1
           AND ((m.sender_id = $2 AND m.receiver_id = $3) OR (m.sender_id = $3 AND m.receiver_id = $2))
         ORDER BY m.created_at ASC`,
        [listingId, req.user.id, otherUserId]
      ),
      query(
        "SELECT id, full_name, phone, role FROM users WHERE id = $1",
        [otherUserId]
      ),
    ]);

    res.json({
      messages: msgRes.rows,
      peer: peerRes.rows[0] || null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send negotiation message
router.post("/messages", async (req, res) => {
  try {
    const { listingId, receiverId, message, offerPrice = null } = req.body || {};
    if (!listingId || !receiverId || !message || !String(message).trim()) {
      return res.status(400).json({ error: "Listing, recipient, and message are required." });
    }

    const { rows } = await query(
      `INSERT INTO chat_messages (listing_id, sender_id, receiver_id, message, offer_price)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        Number(listingId),
        req.user.id,
        Number(receiverId),
        String(message).trim().slice(0, 1000),
        offerPrice ? Number(offerPrice) : null,
      ]
    );

    res.status(201).json({ success: true, message: rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
