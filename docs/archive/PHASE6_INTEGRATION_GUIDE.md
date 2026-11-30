# Phase 6 — Integration & Testing Guide

**Status**: 🔄 IN PROGRESS  
**Started**: 29 November 2026, 17:00 WIB

---

## Overview

Phase 6 mengintegrasikan semua komponen yang telah dibangun:
- Backend API
- Frontend Website
- ESP32 Firmware (Wokwi Simulation)
- Database

Tujuan: Verifikasi end-to-end flow dari device → API → database → website.

---

## Prerequisites Checklist

Before starting integration testing:

### System Requirements
- [ ] PostgreSQL 14+ installed
- [ ] Node.js 18+ installed
- [ ] Wokwi account (free)
- [ ] Modern web browser
- [ ] Terminal access

### Project Setup
- [ ] All files in `gps-tracker/` folder
- [ ] Dependencies installed (`npm install` done)
- [ ] `.env` file configured
- [ ] Documentation reviewed

---

## Step 1: Database Setup (5 minutes)

### 1.1 Start PostgreSQL

```bash
# Check if PostgreSQL is running
pg_isready

# If not running, start it
sudo service postgresql start

# Verify
pg_isready
# Expected: /var/run/postgresql:5432 - accepting connections
```

### 1.2 Create Database

```bash
# Create database
psql -U postgres -c "CREATE DATABASE gps_tracker;"

# Verify
psql -U postgres -c "\l" | grep gps_tracker
```

### 1.3 Run Migrations

```bash
cd gps-tracker

# Run migrations
npx prisma migrate dev --name init

# Expected output:
# ✔ Applied migration(s):
#   └─ 20261129_init
```

### 1.4 Seed Test Data

```bash
# Load seed data
psql -U postgres -d gps_tracker -f prisma/seed.sql

# Expected output:
# INSERT 0 1
# INSERT 0 1
```

### 1.5 Verify Database

```bash
# Open Prisma Studio
npx prisma studio

# In browser, check:
# - devices table: 1 record (GPS001)
# - geofences table: 1 record (Area Aman Yogyakarta)
# - locations table: 0 records (initially empty)
```

**✅ Database Setup Complete!**

---

## Step 2: Backend API Testing (30 minutes)

### 2.1 Start Development Server

```bash
# Terminal 1: Backend
cd gps-tracker
npm run dev

# Wait for:
# ▲ Next.js 16.4.6 (Turbopack)
# - Local:    http://localhost:3000
# ✓ Ready in XXXms
```

### 2.2 Test API Endpoints

**Test 1: Health Check (GET /api/devices)**

```bash
curl http://localhost:3000/api/devices
```

Expected: JSON array dengan 1 device (GPS001)

**Test 2: Dashboard Data (GET /api/dashboard)**

```bash
curl http://localhost:3000/api/dashboard
```

Expected: 
```json
{
  "data": {
    "summary": {
      "totalDevices": 1,
      "onlineDevices": 0,
      "sosActiveCount": 0,
      "outsideGeofenceCount": 0
    },
    "recentLocations": []
  }
}
```

**Test 3: Send Location (POST /api/locations)**

```bash
curl -X POST http://localhost:3000/api/locations \
  -H "Content-Type: application/json" \
  -d '{
    "record_uuid": "GPS001-1732896000-1",
    "device_id": "GPS001",
    "device_token": "SECRET_TOKEN_GPS001",
    "latitude": -7.797075,
    "longitude": 110.370550,
    "geofence_status": "INSIDE",
    "sos": false,
    "recorded_at": "2026-11-29T10:00:00Z"
  }'
```

Expected:
```json
{
  "message": "Location recorded successfully",
  "id": 1
}
```

**Test 4: Verify Data Stored**

```bash
curl http://localhost:3000/api/locations
```

Expected: Array dengan 1 location record

**Test 5: Test Idempotency**

Send same request again (Test 3), should get:
```json
{
  "message": "Location already recorded",
  "id": 1
}
```

**Test 6: Get Latest Location**

```bash
curl "http://localhost:3000/api/locations/latest?deviceId=GPS001"
```

Expected: Location record yang baru dikirim

**✅ API Testing Complete!**

Results:
- [ ] All endpoints responding correctly
- [ ] Authentication working
- [ ] Validation working
- [ ] Idempotency working
- [ ] Data persisting to database

---

## Step 3: Frontend Testing (15 minutes)

### 3.1 Open Dashboard

```
URL: http://localhost:3000
```

**Check:**
- [ ] Redirects to `/dashboard`
- [ ] Sidebar navigation visible
- [ ] 4 stat cards showing
- [ ] Total Devices: 1
- [ ] Recent activity showing (if data exists)
- [ ] No console errors

### 3.2 Test Map Page

```
URL: http://localhost:3000/map
```

**Check:**
- [ ] Map loads (Leaflet + OSM)
- [ ] Marker appears (if data exists)
- [ ] Geofence polygon visible
- [ ] Stats summary cards
- [ ] Device list showing
- [ ] No console errors

### 3.3 Test History Page

```
URL: http://localhost:3000/history
```

**Check:**
- [ ] Filter controls visible
- [ ] Device dropdown working
- [ ] Date pickers working
- [ ] Table showing data (if exists)
- [ ] Pagination controls
- [ ] Apply/Reset buttons working

### 3.4 Test Devices Page

```
URL: http://localhost:3000/devices
```

**Check:**
- [ ] Device cards showing
- [ ] GPS001 card visible
- [ ] Online/offline status correct
- [ ] Latest location showing (if data exists)
- [ ] Can click to detail page

### 3.5 Test Device Detail

```
URL: http://localhost:3000/devices/GPS001
```

**Check:**
- [ ] Device info displayed
- [ ] Statistics cards showing
- [ ] Latest position card
- [ ] Recent locations table (if data exists)
- [ ] Back link works

### 3.6 Test Geofence Page

```
URL: http://localhost:3000/geofence
```

**Check:**
- [ ] JSON editor visible
- [ ] Default polygon loaded
- [ ] Validation working
- [ ] Preview showing coordinates
- [ ] Format button works
- [ ] Save button works (UI only)

**✅ Frontend Testing Complete!**

Results:
- [ ] All pages rendering
- [ ] Navigation working
- [ ] Data displaying correctly
- [ ] Interactions responsive
- [ ] No errors in console

---

## Step 4: Wokwi Simulation Setup (15 minutes)

### 4.1 Prepare API Endpoint

**Option A: Use ngrok (Recommended for testing)**

```bash
# Terminal 2: ngrok
ngrok http 3000

# Copy HTTPS URL, example:
# https://xxxx-xx-xx-xx-xx.ngrok-free.app
```

**Option B: Deploy to Vercel**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd gps-tracker
vercel

# Follow prompts, copy production URL
```

**Option C: Use localtunnel**

```bash
npx localtunnel --port 3000

# Copy URL provided
```

### 4.2 Update Firmware Configuration

Edit `firmware/esp32/config.h`:

```cpp
// Update this line with your ngrok/vercel URL
#define API_ENDPOINT "https://your-ngrok-url.ngrok-free.app/api/locations"

// Or if using localtunnel
#define API_ENDPOINT "https://your-subdomain.loca.lt/api/locations"
```

### 4.3 Prepare Firmware Files for Wokwi

Files to upload:
1. `gps_tracker.ino`
2. `config.h`
3. `gps_handler.h`
4. `gps_handler.cpp`
5. `geofence.h`
6. `geofence.cpp`
7. `transport.h`
8. `transport.cpp`

### 4.4 Upload to Wokwi

**Method 1: Web Interface**

1. Go to https://wokwi.com
2. Create new project: "Arduino ESP32"
3. Delete default code
4. Upload/paste all 8 firmware files
5. Load `diagram.json` (paste content)
6. Save project

**Method 2: Wokwi CLI** (if installed)

```bash
cd gps-tracker/wokwi
wokwi-cli upload
```

**✅ Wokwi Setup Complete!**

---

## Step 5: Run Wokwi Simulation (20 minutes)

### 5.1 Start Simulation

1. Click green "Start Simulation" button in Wokwi
2. Open Serial Monitor
3. Wait for initialization

### 5.2 Expected Serial Output

```
========================================
GPS Tracker IoT - Starting...
========================================
[MODE] SIMULATION_MODE
[GPIO] Pins configured
[INIT] GPS Handler...
[GPS] Simulation mode initialized
[INIT] Geofence...
[Geofence] Initialized
[Geofence] Polygon points: 4
[INIT] Transport...
[WiFi] Initializing...
[WiFi] Connecting to: Wokwi-GUEST
..........
[WiFi] Connected! IP: 192.168.1.xxx
[INIT] Transport initialized successfully
========================================
System Ready!
========================================
```

### 5.3 Watch First Data Send

Wait ~30 seconds for first automatic send:

```
[GPS] Simulated position updated: -7.797000, 110.370400
[Geofence] Status changed to: INSIDE
[SEND] Preparing to send location data...
[SEND] Position: -7.797000, 110.370400
[SEND] Geofence: INSIDE
[SEND] SOS: INACTIVE
[SEND] Payload: {"record_uuid":"GPS001-...","device_id":"GPS001",...}
[HTTP] Sending POST request...
[HTTP] URL: https://your-ngrok-url.ngrok-free.app/api/locations
[HTTP] Response code: 201
[HTTP] Response: {"message":"Location recorded successfully","id":2}
[SEND] ✓ Data sent successfully
```

**✅ If you see "Data sent successfully" - Integration working!**

### 5.4 Test SOS Button

1. Click red SOS button in Wokwi
2. Watch serial output:
   ```
   [SOS] Button pressed - Status: ACTIVE
   [SOS] Triggered! Sending immediate update...
   ```
3. Verify LED blinks 2x
4. Check API receives SOS data

### 5.5 Watch Position Changes

Simulation will cycle through 5 positions every 10 seconds:

**Position 1-2 (INSIDE)**: No buzzer
**Position 3-4 (OUTSIDE)**: Buzzer active (you'll hear it in Wokwi)
**Position 5 (INSIDE)**: Buzzer off

Watch for:
```
[GPS] Simulated position updated: -7.797500, 110.370700
[Geofence] Status changed to: OUTSIDE
```

Listen for buzzer sound (400ms on/off pattern).

**✅ Simulation Testing Complete!**

Results:
- [ ] WiFi connected
- [ ] GPS simulation working
- [ ] Geofence detection working
- [ ] Buzzer activates when OUTSIDE
- [ ] LED indicators working
- [ ] SOS button functional
- [ ] Data sending every 30s
- [ ] API receiving data

---

## Step 6: End-to-End Verification (20 minutes)

### 6.1 Watch Data Flow

**Terminal 1**: Backend logs (npm run dev)
**Terminal 2**: ngrok/tunnel (if using)
**Browser Tab 1**: Wokwi simulation
**Browser Tab 2**: Dashboard (http://localhost:3000/dashboard)
**Browser Tab 3**: Map (http://localhost:3000/map)

### 6.2 Verify Dashboard Updates

Refresh dashboard page, check:
- [ ] Total Devices: 1
- [ ] Online Devices: 1 (after first send)
- [ ] Recent activity shows new locations
- [ ] Timestamps are recent

### 6.3 Verify Map Updates

Refresh map page, check:
- [ ] Marker appears at current GPS position
- [ ] Marker color correct (green=INSIDE, yellow=OUTSIDE)
- [ ] Click marker shows popup with data
- [ ] Geofence polygon visible
- [ ] Device list shows GPS001

### 6.4 Verify History

Go to history page, check:
- [ ] All sent locations appear in table
- [ ] Coordinates correct
- [ ] Geofence status correct
- [ ] Timestamps correct
- [ ] Can filter by device
- [ ] Pagination works (if >20 records)

### 6.5 Watch Position Cycle

Let simulation run for 2 minutes (complete 1 cycle):

**Expected sequence**:
1. Position 1 (INSIDE) → Green marker
2. Position 2 (INSIDE) → Green marker
3. Position 3 (OUTSIDE) → Yellow marker, buzzer sounds
4. Position 4 (OUTSIDE) → Yellow marker, buzzer sounds
5. Position 5 (INSIDE) → Green marker, buzzer stops

**Verify on map**: Marker moves to new positions

### 6.6 Test SOS Flow

1. Click SOS in Wokwi
2. Wait for immediate send
3. Check dashboard: SOS Active count = 1
4. Check map: Marker shows SOS indicator (red icon)
5. Check history: Latest record has SOS = true

**✅ End-to-End Verification Complete!**

---

## Step 7: Performance Testing (10 minutes)

### 7.1 Database Performance

```bash
# Check record count
psql -U postgres -d gps_tracker -c "SELECT COUNT(*) FROM locations;"

# Check response time
time curl http://localhost:3000/api/locations
```

### 7.2 Frontend Performance

Open browser DevTools (F12):
- Network tab: Check API response times
- Performance tab: Check rendering time
- Console: Check for warnings/errors

### 7.3 Simulation Stability

Let Wokwi run for 10 minutes:
- [ ] No crashes
- [ ] Consistent timing
- [ ] No memory issues
- [ ] Regular sends every 30s

---

## Troubleshooting

### Issue: PostgreSQL not starting

```bash
# Check status
sudo service postgresql status

# Check logs
sudo tail -f /var/log/postgresql/postgresql-*.log

# Restart
sudo service postgresql restart
```

### Issue: Migration fails

```bash
# Reset and retry
npx prisma migrate reset
npx prisma migrate dev --name init
```

### Issue: API returns 401

Check:
- Device token in firmware matches database
- Token hash generated correctly
- Device ID correct

Regenerate token:
```bash
node scripts/generate-token.js SECRET_TOKEN_GPS001
# Update database with new hash
```

### Issue: Wokwi can't connect to API

Check:
- ngrok/tunnel still running
- API_ENDPOINT URL correct in firmware
- HTTPS URL (not HTTP)
- Backend server running

Test endpoint:
```bash
curl https://your-ngrok-url/api/locations \
  -H "Content-Type: application/json" \
  -d '{"device_id":"GPS001",...}'
```

### Issue: Map not loading

Check:
- Leaflet CSS imported in globals.css
- No console errors
- Internet connection (for OSM tiles)

### Issue: No data on map

Check:
- Locations exist in database
- API returns data: `curl http://localhost:3000/api/locations/latest`
- No JavaScript errors in console

---

## Success Criteria

Integration is successful when:

- [x] Database setup and migrations successful
- [x] All API endpoints responding correctly
- [x] Frontend pages loading without errors
- [x] Wokwi simulation starts successfully
- [x] First data send successful (HTTP 201)
- [x] Data appears in database
- [x] Dashboard shows updated statistics
- [x] Map displays marker at correct position
- [x] History table shows all records
- [x] Geofence detection working (buzzer activates)
- [x] SOS button triggering immediate send
- [x] End-to-end data flow verified

---

## Expected Results

After completing Phase 6:

**Database**:
- 1 device (GPS001)
- 1 geofence (Area Aman Yogyakarta)
- 10+ location records (after 5-minute run)

**API**:
- All endpoints tested and working
- Authentication verified
- Validation verified
- Idempotency verified

**Frontend**:
- All pages functional
- Real-time data display
- Interactive map working
- Filters and pagination working

**Firmware**:
- Simulation running in Wokwi
- GPS cycling through positions
- Geofence detection working
- Buzzer/LED working
- SOS functional
- Data sending every 30s

**Integration**:
- Complete data flow: Device → API → DB → UI
- Real-time updates visible
- No critical errors
- Performance acceptable

---

## Documentation

After testing, document:

1. **Test Results**: Which tests passed/failed
2. **Screenshots**: Dashboard, map, history, Wokwi
3. **Performance Metrics**: API response times, frontend load times
4. **Issues Found**: Any bugs or unexpected behavior
5. **Workarounds**: Solutions to problems encountered

Create: `PHASE6_TEST_RESULTS.md`

---

## Next Steps

After Phase 6 completion:
- Proceed to Phase 7: Final verification & documentation
- Or: Deploy to production
- Or: Start hardware assembly

---

**Start Integration Testing Now!** 🚀
