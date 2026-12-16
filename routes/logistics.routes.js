const express = require("express");
const { query } = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { optimizeSharedRoute } = require("../services/logisticsService");

const router = express.Router();

router.use(authenticate);

router.get("/transporters", async (req, res) => {
  try {
    const { rows } = await query(
      "SELECT * FROM transporters WHERE available = TRUE ORDER BY created_at DESC"
    );
    res.json({ transporters: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/transporters", async (req, res) => {
  try {
    const { name, phone, vehicleType, capacityKg, ratePerKm = 18, baseLocation } = req.body || {};
    if (!name || !phone || !vehicleType || Number(capacityKg) <= 0 || !baseLocation) {
      return res.status(400).json({ error: "All transporter fields are required." });
    }
    const { rows } = await query(
      `INSERT INTO transporters (name, phone, vehicle_type, capacity_kg, rate_per_km, base_location)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        String(name).trim(),
        String(phone).trim(),
        String(vehicleType).trim(),
        Number(capacityKg),
        Number(ratePerKm) || 18,
        String(baseLocation).trim(),
      ]
    );
    res.status(201).json({ success: true, transporter: rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/optimize", async (req, res) => {
  try {
    const {
      depot = { label: "Farm Collection Hub", lat: 12.9716, lng: 77.5946 },
      stops = [],
      vehicleCapacityKg = 1000,
      ratePerKm = 18,
    } = req.body || {};

    const plan = optimizeSharedRoute(depot, stops, Number(vehicleCapacityKg), Number(ratePerKm));
    res.json(plan);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
