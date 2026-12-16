# KrishiSetu V2 — Complete Setup & Connecting Guide

This upgraded codebase includes:
- **Permanent Cloud Database** (Neon PostgreSQL — data never resets on Render restarts)
- **Instant App Launch & Zero Render Splash Screen** (UI bundled inside APK via Capacitor; API calls go silently to Render)
- **Persistent Login Until Explicit Logout** (PostgreSQL-backed sessions stay active across app restarts)
- **Dedicated Separate Admin Portal** (`admin-login.html` + `/api/admin/login`, isolated from farmer/buyer login)
- **Real TextBee SMS OTP** (strictly required for Account Signup and Password Change)
- **Mandatory WebRTC Live Camera Capture**, Atomic Stock Deduction, Negotiation Chat, VRP Shared Logistics, and Holt-Winters Forecasting

---

## Step 1: Create Your Free Neon PostgreSQL Database
1. Go to https://neon.tech and sign up / sign in.
2. Click **Create Project**, name it `krishisetu`, choose the nearest region (e.g., Asia Pacific / Singapore), and click **Create**.
3. On the project dashboard, click **Connect** and copy the **Connection String** (starts with `postgresql://...sslmode=require`).
4. Save this string — you will paste it into Render as `DATABASE_URL`.
   *(You do NOT need to run SQL manually: `database/init.js` creates all 7 tables automatically on first boot.)*

---

## Step 2: Connect TextBee for Real SMS OTPs
1. Go to https://textbee.dev and create a free account (300 SMS/month, 50/day, no credit card).
2. Download and install the **TextBee Android app** on an Android phone with an active SIM card (with outgoing SMS pack).
3. Grant **SMS permission** to TextBee:
   - On Android 13/14/15+, if SMS permission is greyed out: open **Settings -> Apps -> TextBee -> 3-dots menu -> Allow restricted settings**, then enable **Permissions -> SMS -> Allow**.
4. Open TextBee on that phone, sign in to link it, and in **Settings -> Device health**:
   - Set **Battery usage** to **Unrestricted**
   - Turn on **Sticky notification**
   - Tap **Send heartbeat** to confirm it shows Online.
5. In the TextBee web dashboard, go to **API Keys -> Create API Key** and copy your key (`TEXTBEE_API_KEY`).

---

## Step 3: Push This Project to GitHub
1. Extract `KrishiSetu_V2_Ready.zip` and open the `KRISHISETHU` folder in VS Code.
2. Open Git Bash inside `KRISHISETHU` and push to your repository:
   ```bash
   git init
   git add .
   git commit -m "KrishiSetu V2: Neon Postgres, TextBee OTP, persistent sessions, separate Admin, instant APK"
   git branch -M main
   git remote add origin https://github.com/darsh3187-git/krishisetu-app.git
   git push -u origin main --force
   ```

---

## Step 4: Deploy Backend on Render & Add Environment Variables
1. Go to https://dashboard.render.com -> **New + -> Web Service** -> connect your GitHub repository.
2. Configure:
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
3. Under **Environment Variables**, add these keys:
   - `DATABASE_URL` = *(your Neon PostgreSQL connection string)*
   - `JWT_SECRET` = *(any long random string, 32+ characters)*
   - `TEXTBEE_API_KEY` = *(your TextBee API key)*
   - `TEXTBEE_DEVICE_ID` = *(optional — leave blank to use default linked phone)*
   - `ADMIN_PHONE` = *(your dedicated 10-digit Admin mobile number)*
   - `ADMIN_PASSWORD` = *(your strong Admin password)*
4. Click **Deploy Web Service**.
5. Wait until status turns **Live**, then copy your Render URL (e.g., `https://krishisetu-app.onrender.com`).
6. Verify database connectivity by opening `https://YOUR-RENDER-URL.onrender.com/health` — it must return:
   ```json
   {"ok":true,"service":"KrishiSetu API","database":"connected"}
   ```

---

## Step 5: Connect the APK to Your Render URL & Build the APK
1. Open `public/js/api.js` in VS Code.
2. On **Line 2**, replace `YOUR-RENDER-APP-NAME` with your exact Render URL:
   ```js
   const RENDER_API_URL = "https://krishisetu-app.onrender.com";
   ```
   *(Do NOT add a URL to `capacitor.config.json` — keeping `server.url` out of `capacitor.config.json` ensures the APK loads instantly with zero Render loading screen!)*
3. Push that single change to GitHub:
   ```bash
   git add public/js/api.js
   git commit -m "Connect local APK UI to live Render API"
   git push origin main
   ```
4. Open GitHub -> **Actions** tab -> open the completed **Build KrishiSetu Android APK** run -> download **KrishiSetu-Debug-APK** -> extract `app-debug.apk` -> install on your Android phone.

---

## Step 6: Keep Render Awake 24/7 (Zero Cold-Start Delay)
1. Sign up free at https://uptimerobot.com (or https://cron-job.org).
2. Add an **HTTP(s) Monitor**:
   - **URL:** `https://YOUR-RENDER-URL.onrender.com/health`
   - **Interval:** Every **10 minutes**
3. Now your backend stays warm even when your laptop is powered off!

---

## Local Testing on Laptop (Optional)
1. Copy `.env.example` to `.env` and fill in your `DATABASE_URL`, `JWT_SECRET`, `TEXTBEE_API_KEY`, `ADMIN_PHONE`, and `ADMIN_PASSWORD`.
2. Run:
   ```bash
   npm install
   npm start
   ```
3. Open `http://localhost:3000` (User Login) and `http://localhost:3000/admin-login.html` (Separate Admin Portal).
