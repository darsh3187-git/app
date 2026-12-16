require("dotenv").config();

function getEnv(name, fallback = "") {
  const value = process.env[name];
  return value !== undefined && value !== "" ? value : fallback;
}

const config = {
  port: Number(getEnv("PORT", "3000")),
  databaseUrl: getEnv("DATABASE_URL"),
  jwtSecret: getEnv("JWT_SECRET"),
  textbeeApiKey: getEnv("TEXTBEE_API_KEY"),
  textbeeDeviceId: getEnv("TEXTBEE_DEVICE_ID"),
  textbeeSimSlot: getEnv("TEXTBEE_SIM_SLOT"),
  adminPhone: getEnv("ADMIN_PHONE"),
  adminPassword: getEnv("ADMIN_PASSWORD"),
  corsOrigins: getEnv("CORS_ORIGINS")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
};

function validateConfig() {
  const missing = [];
  if (!config.databaseUrl) missing.push("DATABASE_URL");
  if (!config.jwtSecret) missing.push("JWT_SECRET");
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. Set them in .env or Render Environment Variables.`
    );
  }
}

module.exports = { config, validateConfig };
