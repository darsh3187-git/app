const crypto = require("crypto");
const { config } = require("../config/env");

const TEXTBEE_SEND_URL = "https://api.textbee.dev/api/v1/gateway/send-sms";

function normalizeIndianPhone(phone) {
  const raw = String(phone || "").trim();
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  if (raw.startsWith("+") && digits.length >= 10 && digits.length <= 15) {
    return `+${digits}`;
  }
  throw new Error("Enter a valid 10-digit mobile number.");
}

async function sendTextBeeOtp(phone, otp, purpose) {
  if (!config.textbeeApiKey) {
    throw new Error("TextBee SMS gateway is not configured (missing TEXTBEE_API_KEY).");
  }

  const formattedPhone = normalizeIndianPhone(phone);
  const actionLabel = purpose === "signup" ? "account signup" : "password reset";
  // Plain GSM-7 ASCII text keeps SMS to 1 segment for faster, cheaper carrier delivery
  const message = `KrishiSetu OTP for ${actionLabel}: ${otp}. Valid for 5 minutes. Do not share this code.`;

  const payload = {
    recipients: [formattedPhone],
    message,
  };

  if (config.textbeeDeviceId) {
    payload.deviceId = config.textbeeDeviceId;
  }
  if (config.textbeeSimSlot !== "" && !Number.isNaN(Number(config.textbeeSimSlot))) {
    payload.simSlotIndex = Number(config.textbeeSimSlot);
  }

  const response = await fetch(TEXTBEE_SEND_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.textbeeApiKey,
      "Idempotency-Key": crypto.randomUUID(),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.message || data.error || `HTTP ${response.status}`;
    throw new Error(`SMS delivery failed via TextBee: ${detail}`);
  }

  return {
    phone: formattedPhone,
    smsBatchId: data.smsBatchId || (data.data && data.data.smsBatchId) || null,
  };
}

module.exports = { normalizeIndianPhone, sendTextBeeOtp };
