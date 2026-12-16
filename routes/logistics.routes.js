const express = require("express");
const { query } = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { optimizeSharedRoute } = require("../services/logisticsService");

const router = express.Router();

router.use(authenticate);

// List available transporters (includes vehicle photo & verification status; DL photo kept for Admin review)
router.get("/transporters", async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT id, name, phone, vehicle_type, capacity_kg, rate_per_km, base_location,
              vehicle_photo_base64, (dl_photo_base64 IS NOT NULL AND dl_photo_base64 <> '') AS has_dl_photo,
              verification_status, available, created_at
       FROM transporters
       WHERE available = TRUE AND verification_status <> 'rejected'
       ORDER BY created_at DESC`
    );
    res.json({ transporters: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Register transporter — strictly requires Vehicle Photo AND Driving Licence (DL) Photo
router.post("/transporters", async (req, res) => {
  try {
    const {
      name,
      phone,
      vehicleType,
      capacityKg,
      ratePerKm = 18,
      baseLocation,
      vehiclePhotoBase64,
      dlPhotoBase64,
    } = req.body || {};

    if (!name || !phone || !vehicleType || Number(capacityKg) <= 0 || !baseLocation) {
      return res.status(400).json({ error: "All transporter text details are required." });
    }
    if (!vehiclePhotoBase64 || !String(vehiclePhotoBase64).startsWith("data:image/")) {
      return res.status(400).json({ error: "Please upload a clear photo of your vehicle." });
    }
    if (!dlPhotoBase64 || !String(dlPhotoBase64).startsWith("data:image/")) {
      return res.status(400).json({ error: "Please upload a clear photo of your Driving Licence (DL)." });
    }

    const { rows } = await query(
      `INSERT INTO transporters (
         name, phone, vehicle_type, capacity_kg, rate_per_km, base_location,
         vehicle_photo_base64, dl_photo_base64, verification_status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
       RETURNING id, name, phone, vehicle_type, capacity_kg, rate_per_km, base_location,
                 vehicle_photo_base64, verification_status, created_at`,
      [
        String(name).trim(),
        String(phone).trim(),
        String(vehicleType).trim(),
        Number(capacityKg),
        Number(ratePerKm) || 18,
        String(baseLocation).trim(),
        vehiclePhotoBase64,
        dlPhotoBase64,
      ]
    );
    res.status(201).json({
      success: true,
      message: "Transporter registered with Vehicle & DL photos!",
      transporter: rows[0],
    });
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
