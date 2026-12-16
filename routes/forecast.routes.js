const express = require("express");
const { authenticate } = require("../middleware/auth");
const { generateCropForecast } = require("../services/forecastService");

const router = express.Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const crop = String(req.query.crop || "Tomato").trim();
    const horizon = Number(req.query.horizon) === 14 ? 14 : 7;
    const result = await generateCropForecast(crop, horizon);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
