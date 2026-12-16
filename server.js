const path = require("path");
const express = require("express");
const cors = require("cors");
const { config, validateConfig } = require("./config/env");
const { initDatabase } = require("./database/init");

const healthRoutes = require("./routes/health.routes");
const { router: authRoutes } = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const listingsRoutes = require("./routes/listings.routes");
const ordersRoutes = require("./routes/orders.routes");
const chatRoutes = require("./routes/chat.routes");
const logisticsRoutes = require("./routes/logistics.routes");
const forecastRoutes = require("./routes/forecast.routes");

const app = express();

const allowedOrigins = new Set([
  "https://localhost",
  "http://localhost",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "capacitor://localhost",
  "ionic://localhost",
  ...config.corsOrigins,
]);

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.has(origin) || origin.endsWith(".onrender.com")) {
        return cb(null, true);
      }
      return cb(null, true);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// 15MB limit to support Aadhaar / Vehicle / DL / Live Camera photo uploads cleanly
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Serve static UI with no-store for HTML/CSS/JS so updates always appear immediately
const publicDir = path.join(__dirname, "public");
app.use(
  express.static(publicDir, {
    etag: false,
    setHeaders(res, filePath) {
      if (/\.(html|css|js)$/i.test(filePath)) {
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
        res.setHeader("Pragma", "no-cache");
        res.setHeader("Expires", "0");
      }
    },
  })
);

// Mount modular API routes
app.use("/", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/listings", listingsRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/logistics", logisticsRoutes);
app.use("/api/forecast", forecastRoutes);

// Root fallback
app.get("/", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.sendFile(path.join(publicDir, "index.html"));
});

async function startServer() {
  validateConfig();
  await initDatabase();
  app.listen(config.port, "0.0.0.0", () => {
    console.log(`[KrishiSetu V3] Server running on port ${config.port}`);
  });
}

startServer().catch((err) => {
  console.error("[KrishiSetu] Startup failed:", err.message);
  process.exit(1);
});
