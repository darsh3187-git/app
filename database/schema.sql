CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer', 'farmer', 'admin')),
  village_city VARCHAR(120) DEFAULT '',
  seller_verified BOOLEAN NOT NULL DEFAULT FALSE,
  seller_kyc_hash TEXT,
  aadhaar_photo_base64 TEXT,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'approved', 'rejected')),
  verification_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  token_id VARCHAR(64) PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL,
  device_label VARCHAR(120) DEFAULT '',
  revoked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id SERIAL PRIMARY KEY,
  phone VARCHAR(20) NOT NULL,
  purpose VARCHAR(30) NOT NULL CHECK (purpose IN ('signup', 'reset_password')),
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS listings (
  id SERIAL PRIMARY KEY,
  farmer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  crop_name VARCHAR(120) NOT NULL,
  category VARCHAR(60) NOT NULL DEFAULT 'Vegetables',
  quantity_kg NUMERIC(10, 2) NOT NULL CHECK (quantity_kg >= 0),
  price_per_kg NUMERIC(10, 2) NOT NULL CHECK (price_per_kg > 0),
  bulk_min_kg NUMERIC(10, 2) DEFAULT 50,
  bulk_price_per_kg NUMERIC(10, 2),
  harvest_date DATE NOT NULL,
  location_name VARCHAR(120) NOT NULL,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  live_photo_base64 TEXT NOT NULL,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  buyer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  farmer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_type VARCHAR(20) NOT NULL DEFAULT 'retail' CHECK (order_type IN ('retail', 'bulk')),
  quantity_kg NUMERIC(10, 2) NOT NULL CHECK (quantity_kg > 0),
  unit_price NUMERIC(10, 2) NOT NULL,
  total_amount NUMERIC(12, 2) NOT NULL,
  delivery_address TEXT NOT NULL,
  delivery_lat NUMERIC(9, 6),
  delivery_lng NUMERIC(9, 6),
  status VARCHAR(30) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'packed', 'in_transit', 'delivered', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id SERIAL PRIMARY KEY,
  listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  offer_price NUMERIC(10, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transporters (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  vehicle_type VARCHAR(60) NOT NULL,
  capacity_kg NUMERIC(10, 2) NOT NULL CHECK (capacity_kg > 0),
  rate_per_km NUMERIC(8, 2) NOT NULL DEFAULT 18,
  base_location VARCHAR(120) NOT NULL,
  base_lat NUMERIC(9, 6) DEFAULT 12.9716,
  base_lng NUMERIC(9, 6) DEFAULT 77.5946,
  vehicle_photo_base64 TEXT,
  dl_photo_base64 TEXT,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id) WHERE revoked = FALSE;
CREATE INDEX IF NOT EXISTS idx_otp_lookup ON otp_codes(phone, purpose, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_farmer ON orders(farmer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_listing ON chat_messages(listing_id, created_at ASC);
