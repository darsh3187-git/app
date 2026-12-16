const TRANSLATIONS = {
  "en": {
    "app_name": "KrishiSetu",
    "app_tagline": "Direct Farm-to-Buyer Marketplace",
    "choose_lang": "Choose Language",
    "nav_market": "Market",
    "nav_sell": "Sell",
    "nav_chat": "Chat",
    "nav_logistics": "Transport",
    "nav_forecast": "Forecast",
    "nav_profile": "Profile",
    "logout": "Logout",
    "tab_login": "Login",
    "tab_signup": "Signup",
    "tab_reset": "Reset",
    "lbl_mobile": "Mobile Number",
    "ph_mobile": "10-digit mobile number",
    "lbl_password": "Password",
    "ph_password": "Enter password",
    "btn_signin": "Sign In",
    "stay_logged_note": "You stay logged in on this device until you tap Logout.",
    "lbl_fullname": "Full Name",
    "ph_fullname": "Your full name",
    "lbl_role": "Account Type",
    "role_farmer": "Farmer (Seller)",
    "role_buyer": "Buyer (Consumer / Bulk)",
    "lbl_location": "Village / Town / City",
    "ph_location": "e.g., Mandya / Bengaluru",
    "lbl_mobile_otp": "Mobile Number (SMS OTP Required)",
    "btn_send_otp": "Send OTP",
    "lbl_otp": "6-Digit SMS OTP",
    "ph_otp": "Enter OTP from SMS",
    "lbl_create_pw": "Create Password",
    "ph_min_pw": "Minimum 6 characters",
    "btn_verify_signup": "Verify OTP & Create Account",
    "lbl_reg_mobile": "Registered Mobile Number",
    "lbl_new_pw": "New Password",
    "btn_verify_reset": "Verify OTP & Change Password",
    "btn_admin_portal": "Separate Admin Portal",
    "market_heading": "Verified Fresh Produce",
    "ph_search": "Search crop or town...",
    "cat_all": "All Categories",
    "cat_veg": "Vegetables",
    "cat_fruits": "Fruits",
    "cat_grains": "Grains",
    "cat_pulses": "Pulses",
    "cat_spices": "Spices",
    "btn_search": "Search",
    "my_orders": "My Orders",
    "th_order": "Order",
    "th_crop": "Crop",
    "th_qty": "Qty",
    "th_total": "Total",
    "th_farmer": "Farmer",
    "th_buyer": "Buyer",
    "th_status": "Status",
    "th_contact": "Call",
    "th_address": "Address",
    "th_action": "Action",
    "th_stock": "Stock",
    "th_price": "Price",
    "th_note": "Admin Note",
    "modal_place_order": "Place Order",
    "lbl_order_mode": "Order Mode",
    "opt_retail": "Retail Order",
    "opt_bulk": "Bulk Order (Wholesale Rate)",
    "lbl_qty_kg": "Quantity (kg)",
    "lbl_delivery_addr": "Delivery Address",
    "ph_delivery_addr": "Full delivery address & landmark",
    "btn_confirm_order": "Confirm Order",
    "btn_cancel": "Cancel",
    "btn_buy": "Buy",
    "btn_chat": "Chat",
    "btn_call": "Call",
    "btn_call_farmer": "Call Farmer",
    "btn_call_buyer": "Call Buyer",
    "btn_call_driver": "Call Driver",
    "badge_live_cam": "Live Cam Verified",
    "badge_kyc": "Aadhaar Verified",
    "empty_market": "No approved crops available right now.",
    "empty_orders": "No orders found yet.",
    "sell_heading": "Farmer Listing Studio",
    "sell_verify_needed": "Seller Aadhaar Verification Required: Upload your Aadhaar card photo below (or in Profile) and get Admin approval before selling.",
    "sell_verify_pending": "Your Aadhaar card photo is under Admin review. You can post crops once approved.",
    "sell_verify_approved": "Verified Seller — Ready to list crops!",
    "sell_verify_rejected": "Aadhaar verification was rejected. Please re-upload a clear Aadhaar card photo.",
    "sell_cam_title": "1. Mandatory Live Camera Capture",
    "sell_cam_desc": "Gallery uploads are disabled to guarantee fresh harvest authenticity.",
    "btn_start_cam": "Start Camera",
    "btn_capture": "Capture Photo",
    "sell_details_title": "2. Crop Details",
    "lbl_crop_name": "Crop Name",
    "ph_crop_name": "e.g., Farm Fresh Tomato",
    "btn_mic": "Mic",
    "lbl_category": "Category",
    "lbl_harvest_date": "Harvest Date",
    "lbl_avail_qty": "Available Quantity (kg)",
    "lbl_retail_price": "Retail Price (Rs/kg)",
    "lbl_bulk_min": "Bulk Min Qty (kg)",
    "lbl_bulk_price": "Bulk Price (Rs/kg)",
    "ph_bulk_price": "Auto 10% off if blank",
    "lbl_farm_loc": "Farm Village / Town",
    "ph_farm_loc": "e.g., Chikkaballapur",
    "btn_submit_listing": "Submit for Admin Approval",
    "my_listings": "My Crop Listings",
    "incoming_orders": "Incoming Buyer Orders",
    "empty_listings": "No listings uploaded yet.",
    "chat_threads": "Conversations",
    "chat_select": "Select a Conversation",
    "ph_offer": "Offer (Rs/kg)",
    "ph_message": "Type negotiation message...",
    "btn_send": "Send",
    "empty_threads": "No active chats yet. Open any crop in Market and tap Chat.",
    "empty_msgs": "Start price & quantity negotiation below, or tap Call above to speak directly.",
    "log_title": "Shared Route Optimizer (Haversine VRP)",
    "lbl_hub": "Collection Hub",
    "lbl_veh_cap": "Vehicle Capacity (kg)",
    "lbl_hub_lat": "Hub Latitude",
    "lbl_hub_lng": "Hub Longitude",
    "lbl_rate_km": "Transport Rate (Rs/km)",
    "ph_stop_name": "Stop name",
    "btn_add_stop": "Add Stop",
    "th_stop": "Stop",
    "th_coords": "Coords",
    "th_load": "Load",
    "btn_optimize": "Optimize Shared Route",
    "log_result_title": "Optimization Result",
    "log_result_hint": "Tap Optimize Shared Route to calculate shared-load distance and cost savings.",
    "reg_transporters": "Registered Transporters",
    "tr_register_title": "Register as Transporter (Vehicle + DL Photo Required)",
    "ph_tr_name": "Driver / Agency Name",
    "ph_tr_phone": "Mobile Number",
    "ph_tr_vehicle": "Vehicle (e.g., Tata Ace)",
    "ph_tr_cap": "Capacity (kg)",
    "ph_tr_rate": "Rate (Rs/km)",
    "ph_tr_loc": "Base Town",
    "lbl_veh_photo": "Upload Vehicle Photo (Required)",
    "lbl_dl_photo": "Upload Driving Licence (DL) Photo (Required)",
    "btn_reg_tr": "Register Transporter",
    "empty_tr": "No transporters registered yet. Add one below.",
    "fc_title": "AI Crop Demand Forecast",
    "fc_7d": "7-Day Forecast",
    "fc_14d": "14-Day Forecast",
    "btn_run_fc": "Run Forecast",
    "th_day": "Day",
    "th_date": "Date",
    "th_pred": "Predicted Demand",
    "th_range": "90% Confidence Range",
    "prof_title": "My Profile & Verification",
    "prof_edit_title": "Personal Details",
    "btn_save_profile": "Save Profile",
    "prof_upgrade_title": "Want to Sell Crops on KrishiSetu?",
    "prof_upgrade_desc": "Upgrade your Buyer account to a Seller (Farmer) account with one tap. After upgrading, upload your Aadhaar card photo for Admin verification.",
    "btn_upgrade_seller": "Upgrade Account to Seller",
    "prof_aadhaar_title": "Seller Verification (Aadhaar Card Photo)",
    "prof_aadhaar_desc": "Upload a clear photo of your Aadhaar card. Admin will verify it so you can publish crop listings.",
    "lbl_aadhaar_num": "12-Digit Aadhaar Number (Optional, securely hashed)",
    "ph_aadhaar_num": "Optional 12-digit number",
    "lbl_aadhaar_pic": "Aadhaar Card Photo (Required)",
    "btn_submit_aadhaar": "Upload Aadhaar for Verification",
    "lbl_total_orders": "Total Orders",
    "lbl_total_listings": "My Crop Listings",
    "btn_prev": "Prev",
    "btn_next": "Next",
    "btn_delete": "Delete",
    "btn_remove": "Remove",
    "btn_go_profile": "Open Profile to Upload Aadhaar",
    "status_verified": "Verified Seller",
    "status_pending": "Pending Admin Approval",
    "status_rejected": "Rejected — Re-upload",
    "status_unverified": "Not Verified",
    "admin_login_title": "Dedicated Admin Sign In",
    "admin_login_desc": "Isolated moderation login for seller Aadhaar verification, crop approval, and transport checks.",
    "btn_user_login": "User Login",
    "btn_admin_signin": "Sign In to Admin Portal"
  },
  "kn": {
    "app_name": "ಕೃಷಿಸೇತು",
    "app_tagline": "ನೇರ ರೈತ-ಖರೀದಿದಾರ ಮಾರುಕಟ್ಟೆ",
    "choose_lang": "ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ",
    "nav_market": "ಮಾರುಕಟ್ಟೆ",
    "nav_sell": "ಮಾರಾಟ",
    "nav_chat": "ಚಾಟ್",
    "nav_logistics": "ಸಾರಿಗೆ",
    "nav_forecast": "ಮುನ್ಸೂಚನೆ",
    "nav_profile": "ಪ್ರೊಫೈಲ್",
    "logout": "ಲಾಗ್ ಔಟ್",
    "tab_login": "ಲಾಗಿನ್",
    "tab_signup": "ನೋಂದಣಿ",
    "tab_reset": "ಪಾಸ್‌ವರ್ಡ್",
    "lbl_mobile": "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
    "ph_mobile": "10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
    "lbl_password": "ಪಾಸ್‌ವರ್ಡ್",
    "ph_password": "ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ",
    "btn_signin": "ಸೈನ್ ಇನ್",
    "stay_logged_note": "ನೀವು ಲಾಗ್ ಔಟ್ ಒತ್ತುವವರೆಗೆ ಈ ಸಾಧನದಲ್ಲಿ ಲಾಗಿನ್ ಆಗಿಯೇ ಇರುತ್ತೀರಿ.",
    "lbl_fullname": "ಪೂರ್ಣ ಹೆಸರು",
    "ph_fullname": "ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು",
    "lbl_role": "ಖಾತೆಯ ಪ್ರಕಾರ",
    "role_farmer": "ರೈತ (ಮಾರಾಟಗಾರ)",
    "role_buyer": "ಖರೀದಿದಾರ (ಗ್ರಾಹಕ / ಬಲ್ಕ್)",
    "lbl_location": "ಗ್ರಾಮ / ಪಟ್ಟಣ / ನಗರ",
    "ph_location": "ಉದಾ: ಮಂಡ್ಯ / ಬೆಂಗಳೂರು",
    "lbl_mobile_otp": "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (SMS OTP ಅಗತ್ಯ)",
    "btn_send_otp": "OTP ಕಳುಹಿಸಿ",
    "lbl_otp": "6 ಅಂಕಿಯ SMS OTP",
    "ph_otp": "SMS ನಲ್ಲಿ ಬಂದ OTP ನಮೂದಿಸಿ",
    "lbl_create_pw": "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ರಚಿಸಿ",
    "ph_min_pw": "ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳು",
    "btn_verify_signup": "OTP ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಖಾತೆ ರಚಿಸಿ",
    "lbl_reg_mobile": "ನೋಂದಾಯಿತ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
    "lbl_new_pw": "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್",
    "btn_verify_reset": "OTP ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ",
    "btn_admin_portal": "ಪ್ರತ್ಯೇಕ ಅಡ್ಮಿನ್ ಪೋರ್ಟಲ್",
    "market_heading": "ಪರಿಶೀಲಿಸಿದ ತಾಜಾ ಬೆಳೆಗಳು",
    "ph_search": "ಬೆಳೆ ಅಥವಾ ಊರು ಹುಡುಕಿ...",
    "cat_all": "ಎಲ್ಲಾ ವರ್ಗಗಳು",
    "cat_veg": "ತರಕಾರಿಗಳು",
    "cat_fruits": "ಹಣ್ಣುಗಳು",
    "cat_grains": "ಧಾನ್ಯಗಳು",
    "cat_pulses": "ಬೇಳೆಕಾಳುಗಳು",
    "cat_spices": "ಮಸಾಲೆಗಳು",
    "btn_search": "ಹುಡುಕಿ",
    "my_orders": "ನನ್ನ ಆರ್ಡರ್‌ಗಳು",
    "th_order": "ಆರ್ಡರ್",
    "th_crop": "ಬೆಳೆ",
    "th_qty": "ಪ್ರಮಾಣ",
    "th_total": "ಒಟ್ಟು",
    "th_farmer": "ರೈತ",
    "th_buyer": "ಖರೀದಿದಾರ",
    "th_status": "ಸ್ಥಿತಿ",
    "th_contact": "ಕರೆ",
    "th_address": "ವಿಳಾಸ",
    "th_action": "ಕ್ರಿಯೆ",
    "th_stock": "ದಾಸ್ತಾನು",
    "th_price": "ಬೆಲೆ",
    "th_note": "ಅಡ್ಮಿನ್ ಟಿಪ್ಪಣಿ",
    "modal_place_order": "ಆರ್ಡರ್ ಮಾಡಿ",
    "lbl_order_mode": "ಆರ್ಡರ್ ವಿಧಾನ",
    "opt_retail": "ಚಿಲ್ಲರೆ ಆರ್ಡರ್",
    "opt_bulk": "ಬಲ್ಕ್ ಆರ್ಡರ್ (ಸಗಟು ದರ)",
    "lbl_qty_kg": "ಪ್ರಮಾಣ (ಕೆಜಿ)",
    "lbl_delivery_addr": "ವಿತರಣಾ ವಿಳಾಸ",
    "ph_delivery_addr": "ಪೂರ್ಣ ವಿಳಾಸ ಮತ್ತು ಗುರುತು",
    "btn_confirm_order": "ಆರ್ಡರ್ ದೃಢೀಕರಿಸಿ",
    "btn_cancel": "ರದ್ದುಮಾಡಿ",
    "btn_buy": "ಖರೀದಿಸಿ",
    "btn_chat": "ಚಾಟ್",
    "btn_call": "ಕರೆ",
    "btn_call_farmer": "ರೈತರಿಗೆ ಕರೆ",
    "btn_call_buyer": "ಖರೀದಿದಾರರಿಗೆ ಕರೆ",
    "btn_call_driver": "ಚಾಲಕರಿಗೆ ಕರೆ",
    "badge_live_cam": "ಲೈವ್ ಕ್ಯಾಮ್ ಪರಿಶೀಲಿತ",
    "badge_kyc": "ಆಧಾರ್ ಪರಿಶೀಲಿತ",
    "empty_market": "ಪ್ರಸ್ತುತ ಯಾವುದೇ ಅನುಮೋದಿತ ಬೆಳೆಗಳಿಲ್ಲ.",
    "empty_orders": "ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್‌ಗಳಿಲ್ಲ.",
    "sell_heading": "ರೈತರ ಮಾರಾಟ ಕೇಂದ್ರ",
    "sell_verify_needed": "ಮಾರಾಟಗಾರರ ಆಧಾರ್ ಪರಿಶೀಲನೆ ಅಗತ್ಯ: ಮಾರಾಟ ಮಾಡುವ ಮೊದಲು ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಆಧಾರ್ ಕಾರ್ಡ್ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    "sell_verify_pending": "ನಿಮ್ಮ ಆಧಾರ್ ಫೋಟೋ ಅಡ್ಮಿನ್ ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ. ಅನುಮೋದನೆ ನಂತರ ಬೆಳೆ ಪೋಸ್ಟ್ ಮಾಡಬಹುದು.",
    "sell_verify_approved": "ಪರಿಶೀಲಿಸಿದ ಮಾರಾಟಗಾರ — ಬೆಳೆ ಮಾರಾಟಕ್ಕೆ ಸಿದ್ಧ!",
    "sell_verify_rejected": "ಆಧಾರ್ ಪರಿಶೀಲನೆ ತಿರಸ್ಕೃತವಾಗಿದೆ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟ ಆಧಾರ್ ಫೋಟೋ ಮತ್ತೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    "sell_cam_title": "1. ಕಡ್ಡಾಯ ಲೈವ್ ಕ್ಯಾಮೆರಾ ಫೋಟೋ",
    "sell_cam_desc": "ತಾಜಾ ಬೆಳೆಯ ದೃಢೀಕರಣಕ್ಕಾಗಿ ಗ್ಯಾಲರಿ ಅಪ್‌ಲೋಡ್ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ.",
    "btn_start_cam": "ಕ್ಯಾಮೆರಾ ಪ್ರಾರಂಭಿಸಿ",
    "btn_capture": "ಫೋಟೋ ತೆಗೆಯಿರಿ",
    "sell_details_title": "2. ಬೆಳೆಯ ವಿವರಗಳು",
    "lbl_crop_name": "ಬೆಳೆಯ ಹೆಸರು",
    "ph_crop_name": "ಉದಾ: ತಾಜಾ ಟೊಮ್ಯಾಟೊ",
    "btn_mic": "ಮೈಕ್",
    "lbl_category": "ವರ್ಗ",
    "lbl_harvest_date": "ಕೊಯ್ಲು ದಿನಾಂಕ",
    "lbl_avail_qty": "ಲಭ್ಯವಿರುವ ಪ್ರಮಾಣ (ಕೆಜಿ)",
    "lbl_retail_price": "ಚಿಲ್ಲರೆ ಬೆಲೆ (ರೂ/ಕೆಜಿ)",
    "lbl_bulk_min": "ಕನಿಷ್ಠ ಬಲ್ಕ್ ಪ್ರಮಾಣ (ಕೆಜಿ)",
    "lbl_bulk_price": "ಬಲ್ಕ್ ಬೆಲೆ (ರೂ/ಕೆಜಿ)",
    "ph_bulk_price": "ಖಾಲಿ ಬಿಟ್ಟರೆ 10% ರಿಯಾಯಿತಿ",
    "lbl_farm_loc": "ಗ್ರಾಮ / ಪಟ್ಟಣ",
    "ph_farm_loc": "ಉದಾ: ಚಿಕ್ಕಬಳ್ಳಾಪುರ",
    "btn_submit_listing": "ಅಡ್ಮಿನ್ ಅನುಮೋದನೆಗೆ ಸಲ್ಲಿಸಿ",
    "my_listings": "ನನ್ನ ಬೆಳೆ ಪಟ್ಟಿಗಳು",
    "incoming_orders": "ಬಂದಿರುವ ಖರೀದಿ ಆರ್ಡರ್‌ಗಳು",
    "empty_listings": "ಇನ್ನೂ ಯಾವುದೇ ಬೆಳೆ ಪಟ್ಟಿಗಳಿಲ್ಲ.",
    "chat_threads": "ಸಂಭಾಷಣೆಗಳು",
    "chat_select": "ಸಂಭಾಷಣೆ ಆಯ್ಕೆಮಾಡಿ",
    "ph_offer": "ಬೆಲೆ ಆಫರ್ (ರೂ/ಕೆಜಿ)",
    "ph_message": "ಸಂದೇಶ ಬರೆಯಿರಿ...",
    "btn_send": "ಕಳುಹಿಸಿ",
    "empty_threads": "ಇನ್ನೂ ಯಾವುದೇ ಚಾಟ್ ಇಲ್ಲ. ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಬೆಳೆ ತೆರೆದು ಚಾಟ್ ಒತ್ತಿ.",
    "empty_msgs": "ಕೆಳಗೆ ಬೆಲೆ ಚರ್ಚಿಸಿ ಅಥವಾ ನೇರವಾಗಿ ಮಾತನಾಡಲು ಮೇಲೆ ಕರೆ ಒತ್ತಿ.",
    "log_title": "ಹಂಚಿಕೆ ಸಾರಿಗೆ ಮಾರ್ಗ ಯೋಜಕ (VRP)",
    "lbl_hub": "ಸಂಗ್ರಹಣಾ ಕೇಂದ್ರ",
    "lbl_veh_cap": "ವಾಹನ ಸಾಮರ್ಥ್ಯ (ಕೆಜಿ)",
    "lbl_hub_lat": "ಅಕ್ಷಾಂಶ (Lat)",
    "lbl_hub_lng": "ರೇಖಾಂಶ (Lng)",
    "lbl_rate_km": "ಸಾರಿಗೆ ದರ (ರೂ/ಕಿಮೀ)",
    "ph_stop_name": "ನಿಲ್ದಾಣದ ಹೆಸರು",
    "btn_add_stop": "ನಿಲ್ದಾಣ ಸೇರಿಸಿ",
    "th_stop": "ನಿಲ್ದಾಣ",
    "th_coords": "ಸ್ಥಳಾಂಕ",
    "th_load": "ತೂಕ",
    "btn_optimize": "ಮಾರ್ಗ ಉತ್ತಮಗೊಳಿಸಿ",
    "log_result_title": "ಮಾರ್ಗ ಫಲಿತಾಂಶ",
    "log_result_hint": "ದೂರ ಮತ್ತು ವೆಚ್ಚ ಉಳಿತಾಯ ನೋಡಲು ಮಾರ್ಗ ಉತ್ತಮಗೊಳಿಸಿ ಒತ್ತಿ.",
    "reg_transporters": "ನೋಂದಾಯಿತ ಸಾರಿಗೆದಾರರು",
    "tr_register_title": "ಸಾರಿಗೆದಾರರಾಗಿ ನೋಂದಾಯಿಸಿ (ವಾಹನ + DL ಫೋಟೋ ಅಗತ್ಯ)",
    "ph_tr_name": "ಚಾಲಕ / ಸಂಸ್ಥೆಯ ಹೆಸರು",
    "ph_tr_phone": "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
    "ph_tr_vehicle": "ವಾಹನ (ಉದಾ: ಟಾಟಾ ಏಸ್)",
    "ph_tr_cap": "ಸಾಮರ್ಥ್ಯ (ಕೆಜಿ)",
    "ph_tr_rate": "ದರ (ರೂ/ಕಿಮೀ)",
    "ph_tr_loc": "ಮುಖ್ಯ ಊರು",
    "lbl_veh_photo": "ವಾಹನದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ (ಕಡ್ಡಾಯ)",
    "lbl_dl_photo": "ಡ್ರೈವಿಂಗ್ ಲೈಸೆನ್ಸ್ (DL) ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ (ಕಡ್ಡಾಯ)",
    "btn_reg_tr": "ಸಾರಿಗೆದಾರರನ್ನು ನೋಂದಾಯಿಸಿ",
    "empty_tr": "ಇನ್ನೂ ಯಾವುದೇ ಸಾರಿಗೆದಾರರು ನೋಂದಾಯಿಸಿಲ್ಲ.",
    "fc_title": "AI ಬೆಳೆ ಬೇಡಿಕೆ ಮುನ್ಸೂಚನೆ",
    "fc_7d": "7 ದಿನಗಳ ಮುನ್ಸೂಚನೆ",
    "fc_14d": "14 ದಿನಗಳ ಮುನ್ಸೂಚನೆ",
    "btn_run_fc": "ಮುನ್ಸೂಚನೆ ನೋಡಿ",
    "th_day": "ದಿನ",
    "th_date": "ದಿನಾಂಕ",
    "th_pred": "ಅಂದಾಜು ಬೇಡಿಕೆ",
    "th_range": "90% ವ್ಯಾಪ್ತಿ",
    "prof_title": "ನನ್ನ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಪರಿಶೀಲನೆ",
    "prof_edit_title": "ವೈಯಕ್ತಿಕ ವಿವರಗಳು",
    "btn_save_profile": "ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ",
    "prof_upgrade_title": "ಕೃಷಿಸೇತುವಿನಲ್ಲಿ ಬೆಳೆ ಮಾರಾಟ ಮಾಡಲು ಬಯಸುವಿರಾ?",
    "prof_upgrade_desc": "ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಖರೀದಿದಾರ ಖಾತೆಯನ್ನು ಮಾರಾಟಗಾರ (ರೈತ) ಖಾತೆಗೆ ಬದಲಾಯಿಸಿ. ನಂತರ ಆಧಾರ್ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    "btn_upgrade_seller": "ಮಾರಾಟಗಾರರಾಗಿ ಅಪ್‌ಗ್ರೇಡ್ ಮಾಡಿ",
    "prof_aadhaar_title": "ಮಾರಾಟಗಾರರ ಪರಿಶೀಲನೆ (ಆಧಾರ್ ಕಾರ್ಡ್ ಫೋಟೋ)",
    "prof_aadhaar_desc": "ನಿಮ್ಮ ಆಧಾರ್ ಕಾರ್ಡ್‌ನ ಸ್ಪಷ್ಟ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ಅಡ್ಮಿನ್ ಪರಿಶೀಲಿಸಿದ ನಂತರ ಬೆಳೆ ಮಾರಾಟ ಮಾಡಬಹುದು.",
    "lbl_aadhaar_num": "12 ಅಂಕಿಯ ಆಧಾರ್ ಸಂಖ್ಯೆ (ಐಚ್ಛಿಕ, ಸುರಕ್ಷಿತ)",
    "ph_aadhaar_num": "ಐಚ್ಛಿಕ 12 ಅಂಕಿಯ ಸಂಖ್ಯೆ",
    "lbl_aadhaar_pic": "ಆಧಾರ್ ಕಾರ್ಡ್ ಫೋಟೋ (ಕಡ್ಡಾಯ)",
    "btn_submit_aadhaar": "ಪರಿಶೀಲನೆಗೆ ಆಧಾರ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    "lbl_total_orders": "ಒಟ್ಟು ಆರ್ಡರ್‌ಗಳು",
    "lbl_total_listings": "ನನ್ನ ಬೆಳೆ ಪಟ್ಟಿಗಳು",
    "btn_prev": "ಹಿಂದಿನ",
    "btn_next": "ಮುಂದಿನ",
    "btn_delete": "ಅಳಿಸಿ",
    "btn_remove": "ತೆಗೆಯಿರಿ",
    "btn_go_profile": "ಆಧಾರ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಪ್ರೊಫೈಲ್ ತೆರೆಯಿರಿ",
    "status_verified": "ಪರಿಶೀಲಿಸಿದ ಮಾರಾಟಗಾರ",
    "status_pending": "ಅಡ್ಮಿನ್ ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ",
    "status_rejected": "ತಿರಸ್ಕೃತ — ಮತ್ತೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    "status_unverified": "ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ",
    "admin_login_title": "ಪ್ರತ್ಯೇಕ ಅಡ್ಮಿನ್ ಲಾಗಿನ್",
    "admin_login_desc": "ಆಧಾರ್ ಪರಿಶೀಲನೆ, ಬೆಳೆ ಅನುಮೋದನೆ ಮತ್ತು ಸಾರಿಗೆ ಪರಿಶೀಲನೆಗಾಗಿ ಅಡ್ಮಿನ್ ಪೋರ್ಟಲ್.",
    "btn_user_login": "ಬಳಕೆದಾರರ ಲಾಗಿನ್",
    "btn_admin_signin": "ಅಡ್ಮಿನ್ ಪೋರ್ಟಲ್‌ಗೆ ಸೈನ್ ಇನ್"
  },
  "hi": {
    "app_name": "कृषिसेतु",
    "app_tagline": "सीधा किसान-खरीदार बाज़ार",
    "choose_lang": "भाषा चुनें",
    "nav_market": "बाज़ार",
    "nav_sell": "बेचें",
    "nav_chat": "चैट",
    "nav_logistics": "परिवहन",
    "nav_forecast": "पूर्वानुमान",
    "nav_profile": "प्रोफ़ाइल",
    "logout": "लॉगआउट",
    "tab_login": "लॉगिन",
    "tab_signup": "साइनअप",
    "tab_reset": "पासवर्ड",
    "lbl_mobile": "मोबाइल नंबर",
    "ph_mobile": "10 अंकों का मोबाइल नंबर",
    "lbl_password": "पासवर्ड",
    "ph_password": "पासवर्ड दर्ज करें",
    "btn_signin": "साइन इन करें",
    "stay_logged_note": "जब तक आप लॉगआउट नहीं करते, इस डिवाइस पर लॉगिन रहेंगे।",
    "lbl_fullname": "पूरा नाम",
    "ph_fullname": "आपका पूरा नाम",
    "lbl_role": "खाते का प्रकार",
    "role_farmer": "किसान (विक्रेता)",
    "role_buyer": "खरीदार (ग्राहक / थोक)",
    "lbl_location": "गाँव / कस्बा / शहर",
    "ph_location": "जैसे: मंड्या / बेंगलुरु",
    "lbl_mobile_otp": "मोबाइल नंबर (SMS OTP आवश्यक)",
    "btn_send_otp": "OTP भेजें",
    "lbl_otp": "6 अंकों का SMS OTP",
    "ph_otp": "SMS में मिला OTP दर्ज करें",
    "lbl_create_pw": "नया पासवर्ड बनाएं",
    "ph_min_pw": "कम से कम 6 अक्षर",
    "btn_verify_signup": "OTP सत्यापित करें और खाता बनाएं",
    "lbl_reg_mobile": "पंजीकृत मोबाइल नंबर",
    "lbl_new_pw": "नया पासवर्ड",
    "btn_verify_reset": "OTP सत्यापित करें और पासवर्ड बदलें",
    "btn_admin_portal": "अलग एडमिन पोर्टल",
    "market_heading": "सत्यापित ताज़ा फसलें",
    "ph_search": "फसल या शहर खोजें...",
    "cat_all": "सभी श्रेणियाँ",
    "cat_veg": "सब्ज़ियाँ",
    "cat_fruits": "फल",
    "cat_grains": "अनाज",
    "cat_pulses": "दालें",
    "cat_spices": "मसाले",
    "btn_search": "खोजें",
    "my_orders": "मेरे ऑर्डर",
    "th_order": "ऑर्डर",
    "th_crop": "फसल",
    "th_qty": "मात्रा",
    "th_total": "कुल",
    "th_farmer": "किसान",
    "th_buyer": "खरीदार",
    "th_status": "स्थिति",
    "th_contact": "कॉल",
    "th_address": "पता",
    "th_action": "क्रिया",
    "th_stock": "स्टॉक",
    "th_price": "कीमत",
    "th_note": "एडमिन टिप्पणी",
    "modal_place_order": "ऑर्डर करें",
    "lbl_order_mode": "ऑर्डर प्रकार",
    "opt_retail": "खुदरा ऑर्डर",
    "opt_bulk": "थोक ऑर्डर (कम दर)",
    "lbl_qty_kg": "मात्रा (किग्रा)",
    "lbl_delivery_addr": "डिलीवरी पता",
    "ph_delivery_addr": "पूरा पता और लैंडमार्क",
    "btn_confirm_order": "ऑर्डर पक्का करें",
    "btn_cancel": "रद्द करें",
    "btn_buy": "खरीदें",
    "btn_chat": "चैट",
    "btn_call": "कॉल",
    "btn_call_farmer": "किसान को कॉल",
    "btn_call_buyer": "खरीदार को कॉल",
    "btn_call_driver": "ड्राइवर को कॉल",
    "badge_live_cam": "लाइव कैम सत्यापित",
    "badge_kyc": "आधार सत्यापित",
    "empty_market": "अभी कोई स्वीकृत फसल उपलब्ध नहीं है।",
    "empty_orders": "अभी तक कोई ऑर्डर नहीं है।",
    "sell_heading": "किसान विक्रेता स्टूडियो",
    "sell_verify_needed": "विक्रेता आधार सत्यापन आवश्यक: फसल बेचने से पहले प्रोफ़ाइल में अपना आधार कार्ड फोटो अपलोड करें।",
    "sell_verify_pending": "आपका आधार फोटो एडमिन समीक्षा में है। स्वीकृति के बाद आप फसल लिस्ट कर सकते हैं।",
    "sell_verify_approved": "सत्यापित विक्रेता — फसल बेचने के लिए तैयार!",
    "sell_verify_rejected": "आधार सत्यापन अस्वीकृत हुआ। कृपया स्पष्ट आधार फोटो फिर से अपलोड करें।",
    "sell_cam_title": "1. अनिवार्य लाइव कैमरा फोटो",
    "sell_cam_desc": "ताज़ा फसल की प्रमाणिकता के लिए गैलरी अपलोड बंद है।",
    "btn_start_cam": "कैमरा शुरू करें",
    "btn_capture": "फोटो खींचें",
    "sell_details_title": "2. फसल का विवरण",
    "lbl_crop_name": "फसल का नाम",
    "ph_crop_name": "जैसे: ताज़ा टमाटर",
    "btn_mic": "माइक",
    "lbl_category": "श्रेणी",
    "lbl_harvest_date": "कटाई की तारीख",
    "lbl_avail_qty": "उपलब्ध मात्रा (किग्रा)",
    "lbl_retail_price": "खुदरा कीमत (रु/किग्रा)",
    "lbl_bulk_min": "न्यूनतम थोक मात्रा (किग्रा)",
    "lbl_bulk_price": "थोक कीमत (रु/किग्रा)",
    "ph_bulk_price": "खाली छोड़ने पर 10% छूट",
    "lbl_farm_loc": "गाँव / कस्बा",
    "ph_farm_loc": "जैसे: चिक्कबल्लापुर",
    "btn_submit_listing": "एडमिन स्वीकृति के लिए भेजें",
    "my_listings": "मेरी फसल लिस्टिंग",
    "incoming_orders": "प्राप्त खरीदार ऑर्डर",
    "empty_listings": "अभी कोई लिस्टिंग नहीं है।",
    "chat_threads": "बातचीत",
    "chat_select": "बातचीत चुनें",
    "ph_offer": "कीमत ऑफ़र (रु/किग्रा)",
    "ph_message": "संदेश लिखें...",
    "btn_send": "भेजें",
    "empty_threads": "अभी कोई चैट नहीं है। बाज़ार में किसी फसल पर चैट दबाएं।",
    "empty_msgs": "नीचे मोलभाव शुरू करें, या सीधे बात करने के लिए ऊपर कॉल दबाएं।",
    "log_title": "साझा परिवहन मार्ग अनुकूलक (VRP)",
    "lbl_hub": "संग्रह केंद्र",
    "lbl_veh_cap": "वाहन क्षमता (किग्रा)",
    "lbl_hub_lat": "अक्षांश (Lat)",
    "lbl_hub_lng": "देशांतर (Lng)",
    "lbl_rate_km": "किराया दर (रु/किमी)",
    "ph_stop_name": "स्टॉप का नाम",
    "btn_add_stop": "स्टॉप जोड़ें",
    "th_stop": "स्टॉप",
    "th_coords": "निर्देशांक",
    "th_load": "वज़न",
    "btn_optimize": "साझा मार्ग अनुकूलित करें",
    "log_result_title": "अनुकूलन परिणाम",
    "log_result_hint": "दूरी और किराया बचत देखने के लिए साझा मार्ग अनुकूलित करें दबाएं।",
    "reg_transporters": "पंजीकृत ट्रांसपोर्टर",
    "tr_register_title": "ट्रांसपोर्टर पंजीकरण (वाहन + DL फोटो अनिवार्य)",
    "ph_tr_name": "ड्राइवर / एजेंसी का नाम",
    "ph_tr_phone": "मोबाइल नंबर",
    "ph_tr_vehicle": "वाहन (जैसे: टाटा ऐस)",
    "ph_tr_cap": "क्षमता (किग्रा)",
    "ph_tr_rate": "दर (रु/किमी)",
    "ph_tr_loc": "मुख्य शहर",
    "lbl_veh_photo": "वाहन का फोटो अपलोड करें (अनिवार्य)",
    "lbl_dl_photo": "ड्राइविंग लाइसेंस (DL) फोटो अपलोड करें (अनिवार्य)",
    "btn_reg_tr": "ट्रांसपोर्टर पंजीकृत करें",
    "empty_tr": "अभी कोई ट्रांसपोर्टर पंजीकृत नहीं है।",
    "fc_title": "AI फसल मांग पूर्वानुमान",
    "fc_7d": "7 दिन का पूर्वानुमान",
    "fc_14d": "14 दिन का पूर्वानुमान",
    "btn_run_fc": "पूर्वानुमान देखें",
    "th_day": "दिन",
    "th_date": "तारीख",
    "th_pred": "अनुमानित मांग",
    "th_range": "90% सीमा",
    "prof_title": "मेरी प्रोफ़ाइल और सत्यापन",
    "prof_edit_title": "व्यक्तिगत विवरण",
    "btn_save_profile": "प्रोफ़ाइल सहेजें",
    "prof_upgrade_title": "क्या आप कृषिसेतु पर फसल बेचना चाहते हैं?",
    "prof_upgrade_desc": "एक टैप में अपने खरीदार खाते को विक्रेता (किसान) में बदलें। इसके बाद आधार कार्ड फोटो अपलोड करें।",
    "btn_upgrade_seller": "विक्रेता खाते में अपग्रेड करें",
    "prof_aadhaar_title": "विक्रेता सत्यापन (आधार कार्ड फोटो)",
    "prof_aadhaar_desc": "अपने आधार कार्ड का स्पष्ट फोटो अपलोड करें। एडमिन सत्यापन के बाद आप फसल बेच सकेंगे।",
    "lbl_aadhaar_num": "12 अंकों का आधार नंबर (वैकल्पिक, सुरक्षित)",
    "ph_aadhaar_num": "वैकल्पिक 12 अंकों का नंबर",
    "lbl_aadhaar_pic": "आधार कार्ड फोटो (अनिवार्य)",
    "btn_submit_aadhaar": "सत्यापन के लिए आधार अपलोड करें",
    "lbl_total_orders": "कुल ऑर्डर",
    "lbl_total_listings": "मेरी फसल लिस्टिंग",
    "btn_prev": "पिछला",
    "btn_next": "अगला",
    "btn_delete": "हटाएं",
    "btn_remove": "निकालें",
    "btn_go_profile": "आधार अपलोड करने के लिए प्रोफ़ाइल खोलें",
    "status_verified": "सत्यापित विक्रेता",
    "status_pending": "एडमिन समीक्षा में",
    "status_rejected": "अस्वीकृत — फिर अपलोड करें",
    "status_unverified": "सत्यापित नहीं",
    "admin_login_title": "अलग एडमिन लॉगिन",
    "admin_login_desc": "आधार सत्यापन, फसल स्वीकृति और परिवहन जांच के लिए सुरक्षित एडमिन पोर्टल।",
    "btn_user_login": "यूज़र लॉगिन",
    "btn_admin_signin": "एडमिन पोर्टल में साइन इन करें"
  }
};

const EYE_OPEN_SVG = '<svg class="cicon" viewBox="0 0 24 24" fill="none"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.7"/><circle cx="12" cy="12" r="3" fill="#1B5E36"/></svg>';
const EYE_OFF_SVG = '<svg class="cicon" viewBox="0 0 24 24" fill="none"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" stroke="#64748B" stroke-width="1.8" stroke-linecap="round"/><line x1="2" y1="2" x2="22" y2="22" stroke="#E74C3C" stroke-width="2" stroke-linecap="round"/></svg>';
const PHONE_ICON_SVG = '<svg class="cicon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#10B981"/><path d="M16.4 14.3l-1.9-.9a1 1 0 0 0-1.1.2l-.7.8a8.2 8.2 0 0 1-3.8-3.8l.8-.7a1 1 0 0 0 .2-1.1l-.9-1.9a1 1 0 0 0-1.1-.5l-1.5.4a1 1 0 0 0-.7 1.1 11.4 11.4 0 0 0 10.2 10.2 1 1 0 0 0 1.1-.7l.4-1.5a1 1 0 0 0-.4-1.6z" fill="#FFFFFF"/></svg>';

function getCurrentLang() {
  const saved = localStorage.getItem("krishisetu_lang") || "en";
  return TRANSLATIONS[saved] ? saved : "en";
}

function t(key, fallback = "") {
  const lang = getCurrentLang();
  return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || (TRANSLATIONS.en && TRANSLATIONS.en[key]) || fallback || key;
}

function applyLanguage(lang, notify = true) {
  const chosen = TRANSLATIONS[lang] ? lang : "en";
  localStorage.setItem("krishisetu_lang", chosen);
  document.documentElement.lang = chosen;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const val = t(key);
    if (val) el.textContent = val;
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    const val = t(key);
    if (val) el.setAttribute("placeholder", val);
  });

  const sel = document.getElementById("langSelect");
  if (sel && sel.value !== chosen) sel.value = chosen;

  document.querySelectorAll(".lang-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-lang") === chosen);
  });

  if (notify) {
    window.dispatchEvent(new CustomEvent("krishisetu:langchange", { detail: { lang: chosen } }));
  }
}

function initLanguageSelector() {
  const saved = getCurrentLang();
  const sel = document.getElementById("langSelect");
  if (sel) {
    sel.value = saved;
    sel.addEventListener("change", () => applyLanguage(sel.value, true));
  }
  document.querySelectorAll(".lang-pill").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.getAttribute("data-lang"), true));
  });
  applyLanguage(saved, false);
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const showing = input.type === "text";
  input.type = showing ? "password" : "text";
  if (btn) {
    btn.innerHTML = showing ? EYE_OPEN_SVG : EYE_OFF_SVG;
    btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  }
}

function sanitizeTel(phone) {
  return String(phone || "").replace(/[^+\d]/g, "");
}

function buildCallButton(phone, labelKeyOrText = "btn_call", extraClass = "") {
  const clean = sanitizeTel(phone);
  if (!clean) return "";
  const label = TRANSLATIONS.en[labelKeyOrText] ? t(labelKeyOrText) : labelKeyOrText;
  return `<a class="btn btn-call ${extraClass}" href="tel:${clean}" title="Call ${clean}">${PHONE_ICON_SVG}<span>${label}</span></a>`;
}

// Compress uploaded images (Aadhaar / Vehicle / DL) client-side so mobile uploads are fast & reliable
function readAndCompressImage(file, maxWidth = 960, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("No image selected."));
    if (!file.type || !file.type.startsWith("image/")) {
      return reject(new Error("Please choose a valid image file (JPG/PNG)."));
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function startVoiceInput(targetInputId) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    alert("Voice input is not supported on this device browser.");
    return;
  }
  const rec = new SpeechRec();
  const lang = getCurrentLang();
  rec.lang = lang === "kn" ? "kn-IN" : lang === "hi" ? "hi-IN" : "en-IN";
  rec.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    const input = document.getElementById(targetInputId);
    if (input) input.value = transcript;
  };
  rec.start();
}

document.addEventListener("DOMContentLoaded", initLanguageSelector);
