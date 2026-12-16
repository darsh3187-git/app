const express = require("express");
const { query } = require("../database/db");

const router = express.Router();

router.get("/health", async (req, res) => {
  try {
    await query("SELECT 1");
    res.status(200).json({
      ok: true,
      service: "KrishiSetu API",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      ok: false,
      database: "disconnected",
      error: err.message,
    });
  }
});

module.exports = router;
