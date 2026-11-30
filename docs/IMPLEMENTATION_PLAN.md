# GPS Tracker IoT - Implementation Plan

> Updated: 29 November 2026  
> Stack: Next.js + TypeScript + PostgreSQL + Prisma + ESP32 + Wokwi

---

## Overview

Implementasi GPS Tracker IoT dibagi menjadi 7 fase dengan verification di setiap tahap. Dokumentasi utama ada di `Dokumen_Proyek_GPS_Tracker_IoT.md`.

---

## Phase 1 — Analysis & Documentation ✅

**Status**: Completed

- [x] Baca README lengkap
- [x] Analisis requirements hardware, firmware, API, database, website
- [x] Verifikasi stack sudah menggunakan Next.js + PostgreSQL (bukan PHP/MySQL)
- [x] Identifikasi keterbatasan Wokwi (SIM800L tidak bisa disimulasikan)
- [x] Strategi konektivitas: WiFi untuk simulasi, SIM800L untuk hardware
- [x] Buat architecture plan
- [x] Buat implementation plan

**Kesimpulan**:
- Dokumen sudah konsisten dengan stack modern
- Requirement jelas dan lengkap
- Strategi: Abstraksi transport layer untuk dual-mode (simulation/hardware)

---

## Phase 2 — Project Setup

### 2.1 Next.js Project

- [ ] Init Next.js 15+ dengan App Router
- [ ] Setup TypeScript dengan strict mode
- [ ] Install dependencies:
  - Tailwind CSS
  - shadcn/ui (optional components)
  - Leaflet & React Leaflet
  - Recharts (optional)
  - Zod
  - Prisma
  - bcryptjs (untuk hash token)
- [ ] Setup environment variables structure
- [ ] Create `.env.example`
- [ ] Setup folder structure:
  ```
  gps-tracker/
  ├── app/
  │   ├── (dashboard)/
  │   ├── api/
  │   ├── layout.tsx
  │   └── page.tsx
  ├── components/
  ├── lib/
  ├── prisma/
  ├── firmware/
  └── wokwi/
  ```

### 2.2 PostgreSQL & Prisma

- [ ] Install PostgreSQL locally atau setup Docker container
- [ ] Init Prisma
- [ ] Configure database connection
- [ ] Test connection

### 2.3 UI Foundation

- [ ] Setup Tailwind config
- [ ] Create base layout dengan sidebar navigation
- [ ] Setup color scheme (minimalis, dashboard-oriented)
- [ ] Create reusable UI components:
  - Card
  - Button
  - Badge
  - Loading states
  - Empty states
  - Error states

**Verification**:
- [ ] `npm run dev` berjalan tanpa error
- [ ] TypeScript compilation success
- [ ] Tailwind CSS working
- [ ] Database connection established

---

## Phase 3 — API & Database

### 3.1 Prisma Schema

- [ ] Define Device model:
  - id (auto-increment)
  - deviceId (unique string)
  - tokenHash (string)
  - deviceName (string)
  - createdAt, updatedAt
- [ ] Define Location model:
  - id (auto-increment)
  - recordUuid (unique string)
  - deviceId (relation)
  - latitude (Decimal)
  - longitude (Decimal)
  - geofenceStatus (enum: INSIDE/OUTSIDE/UNKNOWN)
  - sos (boolean)
  - recordedAt (DateTime, waktu dari GPS)
  - receivedAt (DateTime, waktu server terima)
- [ ] Define Geofence model:
  - id
  - name
  - deviceId (relation, nullable jika geofence shared)
  - polygon (JSON dengan validasi)
  - isActive
  - createdAt, updatedAt
- [ ] Add indexes:
  - Location: (deviceId, recordedAt)
  - Location: (recordUuid) unique
  - Device: (deviceId) unique
- [ ] Create migration
- [ ] Run migration

### 3.2 Zod Validation Schemas

- [ ] Create validation schema untuk POST location:
  - record_uuid (string, min length)
  - device_id (string)
  - device_token (string)
  - latitude (number, -90 to 90)
  - longitude (number, -180 to 180)
  - geofence_status (enum)
  - sos (boolean)
  - recorded_at (datetime string ISO 8601)
- [ ] Create validation untuk query params (pagination, filters)

### 3.3 Device Authentication

- [ ] Create utility function untuk hash token (bcryptjs)
- [ ] Create middleware/helper untuk verify device token
- [ ] Token harus di request body, bukan query string
- [ ] Implement rate limiting basic (optional untuk phase ini)

### 3.4 API Endpoints

Implementasi REST API dengan Route Handlers:

#### POST /api/locations
- [ ] Validate request body dengan Zod
- [ ] Verify device_id exists
- [ ] Verify device_token hash
- [ ] Check recordUuid uniqueness (idempotency)
- [ ] Insert to database dengan Prisma
- [ ] Return 201 Created atau 200 OK jika duplicate (idempotent)
- [ ] Error handling konsisten

#### GET /api/locations
- [ ] Query params: deviceId, startDate, endDate, page, limit
- [ ] Validate query params
- [ ] Pagination support
- [ ] Return locations dengan device info
- [ ] Sort by recordedAt desc

#### GET /api/locations/latest
- [ ] Query params: deviceId (optional)
- [ ] Return latest location per device atau untuk specific device
- [ ] Include device info

#### GET /api/devices
- [ ] List all devices
- [ ] Include latest location info
- [ ] Include online/offline status (based on last communication)

#### GET /api/devices/[id]
- [ ] Get device by deviceId
- [ ] Include latest location
- [ ] Include statistics (total locations, last seen, etc)

#### GET /api/devices/[id]/latest
- [ ] Latest location untuk specific device
- [ ] 404 if device not found

#### GET /api/dashboard
- [ ] Summary data:
  - Total devices
  - Online devices (updated < 5 minutes ago)
  - Devices with SOS active
  - Devices OUTSIDE geofence
  - Recent locations (last 10)

**Verification**:
- [ ] Run migration successfully
- [ ] Prisma Studio dapat membuka database
- [ ] Test setiap endpoint dengan curl/Postman
- [ ] Test idempotency (send same record_uuid twice)
- [ ] Test authentication (wrong token = 401)
- [ ] Test validation (invalid lat/lon = 400)

---

## Phase 4 — Monitoring Website

### 4.1 Dashboard Page

Route: `/dashboard`

- [ ] Create dashboard layout
- [ ] Stats cards:
  - Total devices
  - Online devices
  - SOS active count
  - Devices outside geofence
- [ ] Recent activity list (latest 10 locations)
- [ ] Status indicators dengan color coding:
  - Online/Offline
  - INSIDE/OUTSIDE/UNKNOWN
  - SOS active/inactive
- [ ] Auto-refresh setiap 10 detik (optional)

### 4.2 Map Monitoring Page

Route: `/map`

- [ ] Setup Leaflet dengan OpenStreetMap tiles
- [ ] Display latest device positions sebagai markers
- [ ] Marker customization berdasarkan status:
  - Warna berbeda untuk INSIDE/OUTSIDE
  - Icon berbeda untuk SOS active
- [ ] Popup pada marker click:
  - Device name
  - Lat/Lon
  - Geofence status
  - SOS status
  - Timestamp
- [ ] Display geofence polygon (jika ada)
- [ ] Map controls: zoom, center, layer control
- [ ] Auto-update markers setiap 15 detik

### 4.3 Location History Page

Route: `/history`

- [ ] Device filter dropdown
- [ ] Date range picker (startDate, endDate)
- [ ] Location list table:
  - Timestamp
  - Device name
  - Lat/Lon
  - Geofence status
  - SOS status
- [ ] Pagination controls
- [ ] Export to CSV (optional untuk phase ini)
- [ ] Show route/polyline on map untuk selected device

### 4.4 Device Detail Page

Route: `/devices/[id]`

- [ ] Device info card:
  - Device ID
  - Device name
  - Created date
  - Last seen timestamp
  - Current status
- [ ] Latest position card dengan mini map
- [ ] Recent locations list (last 20)
- [ ] Statistics:
  - Total records
  - Time inside/outside
  - SOS triggered count

### 4.5 Geofence Management Page

Route: `/geofence`

- [ ] List existing geofences
- [ ] Display geofence polygon on map
- [ ] Show vertices/coordinates
- [ ] Form untuk create/edit geofence:
  - Name
  - Device assignment
  - Polygon coordinates (JSON format awal)
- [ ] Validation polygon format
- [ ] Save to database

**Note**: Drawing polygon dari map (interactive) adalah fitur lanjutan. Phase ini fokus pada display dan input JSON manual.

### 4.6 UI/UX Improvements

- [ ] Responsive layout (mobile, tablet, desktop)
- [ ] Dark mode support (optional)
- [ ] Loading skeletons
- [ ] Empty states untuk no data
- [ ] Error boundaries
- [ ] Toast notifications untuk actions
- [ ] Proper visual hierarchy
- [ ] Consistent spacing dan typography

**Verification**:
- [ ] Semua halaman render tanpa error
- [ ] Navigation antar halaman working
- [ ] Data dari API ditampilkan correctly
- [ ] Responsive di mobile dan desktop
- [ ] No console errors
- [ ] TypeScript type checking pass

---

## Phase 5 — Wokwi Firmware

### 5.1 Project Structure

```
firmware/
├── esp32/
│   ├── gps_tracker.ino          (main firmware)
│   ├── config.h                 (constants, pins, modes)
│   ├── gps_handler.cpp/h        (GPS reading logic)
│   ├── geofence.cpp/h           (polygon check)
│   ├── transport.cpp/h          (abstraction layer)
│   ├── offline_queue.cpp/h      (LittleFS queue)
│   └── README.md
wokwi/
├── diagram.json                 (Wokwi project file)
├── wokwi.toml                   (configuration)
└── README.md
```

### 5.2 Configuration & Constants

File: `config.h`

- [ ] Define GPIO pins:
  - GPS_RX_PIN 16
  - GPS_TX_PIN 17
  - MODEM_RX_PIN 26
  - MODEM_TX_PIN 27
  - BUZZER_PIN 25
  - LED_PIN 2
  - SOS_BUTTON_PIN 4
- [ ] Define modes:
  - SIMULATION_MODE
  - HARDWARE_MODE
- [ ] Define intervals:
  - GPS_READ_INTERVAL
  - SEND_INTERVAL
  - BUZZER_PATTERN
- [ ] API endpoint URL
- [ ] Device credentials (ID, token)
- [ ] Geofence polygon coordinates

### 5.3 GPS Handler

- [ ] SIMULATION_MODE:
  - Generate atau hardcode GPS coordinates
  - Simulate movement (optional)
  - Provide valid timestamps
- [ ] HARDWARE_MODE:
  - Use TinyGPSPlus library
  - Read dari Serial GPS
  - Validate fix status
  - Parse lat/lon/timestamp
- [ ] Shared interface untuk kedua mode
- [ ] GPS data structure:
  ```cpp
  struct GPSData {
    double latitude;
    double longitude;
    bool isValid;
    uint32_t timestamp; // Unix epoch atau ISO string
  };
  ```

### 5.4 Geofence Logic

- [ ] Point-in-polygon algorithm (ray casting)
- [ ] Input: lat, lon, polygon array
- [ ] Output: INSIDE, OUTSIDE, UNKNOWN
- [ ] Handle edge cases (exactly on boundary)
- [ ] Test dengan koordinat known inside/outside

### 5.5 Buzzer & LED Control

- [ ] Function: `buzzerAlarm(bool active)`
- [ ] Pattern: 400ms ON, 400ms OFF saat OUTSIDE
- [ ] LED indicator:
  - Blink saat sending data
  - Solid saat GPS fix
  - Off saat no GPS
- [ ] Non-blocking timing (millis(), no delay())

### 5.6 SOS Button

- [ ] Read button state (INPUT_PULLUP, active LOW)
- [ ] Debounce handling
- [ ] Set `sos` flag to true when pressed
- [ ] Send immediate location update ketika SOS triggered
- [ ] Visual feedback (LED blink pattern)

### 5.7 Transport Layer Abstraction

- [ ] Interface:
  ```cpp
  class Transport {
    public:
      virtual bool send(const char* json) = 0;
      virtual bool isConnected() = 0;
  };
  ```
- [ ] WiFiTransport (simulation):
  - Connect to WiFi
  - HTTP POST ke API endpoint
  - Parse response
- [ ] SIM800Transport (hardware):
  - AT commands untuk GPRS
  - HTTP POST via SIM800L
  - Parse response
- [ ] Factory function berdasarkan mode

### 5.8 JSON Payload Builder

- [ ] Generate record_uuid:
  - Format: `{DEVICE_ID}-{timestamp}-{counter}`
  - Ensure uniqueness
- [ ] Build JSON string:
  ```json
  {
    "record_uuid": "...",
    "device_id": "...",
    "device_token": "...",
    "latitude": -7.796850,
    "longitude": 110.370250,
    "geofence_status": "INSIDE",
    "sos": false,
    "recorded_at": "2026-11-29T10:15:30Z"
  }
  ```
- [ ] Use ArduinoJson library atau manual string building
- [ ] Validate JSON format

### 5.9 Offline Queue (LittleFS)

**HARDWARE_MODE only** (LittleFS tidak stabil di Wokwi simulation)

- [ ] Init LittleFS
- [ ] Queue file format: JSON array atau line-delimited JSON
- [ ] Functions:
  - `enqueue(json)` - append to queue file
  - `dequeue()` - read and remove oldest
  - `isEmpty()` - check queue status
  - `getCount()` - queue size
- [ ] Limit queue size (max 100 records atau 50KB)
- [ ] Retry logic dengan backoff
- [ ] Remove from queue only after server confirms (HTTP 200/201)

### 5.10 Main Loop

```cpp
void loop() {
  // 1. Read GPS
  GPSData gps = readGPS();
  
  // 2. Update geofence status
  if (gps.isValid) {
    geofenceStatus = checkGeofence(gps.latitude, gps.longitude);
  }
  
  // 3. Control buzzer
  buzzerAlarm(geofenceStatus == OUTSIDE);
  
  // 4. Read SOS button
  if (sosButtonPressed()) {
    sosFlag = true;
    // Trigger immediate send
  }
  
  // 5. Send data (interval based)
  if (shouldSend()) {
    String json = buildPayload(gps, geofenceStatus, sosFlag);
    bool success = transport->send(json.c_str());
    
    if (!success && HARDWARE_MODE) {
      offlineQueue.enqueue(json);
    }
    
    sosFlag = false; // Reset after send
  }
  
  // 6. Process offline queue (if connected)
  if (HARDWARE_MODE && transport->isConnected()) {
    processOfflineQueue();
  }
  
  // 7. Update LED
  updateLED();
}
```

**Verification**:
- [ ] Compile firmware tanpa error untuk ESP32
- [ ] Upload ke Wokwi simulator
- [ ] GPS simulation memberikan koordinat valid
- [ ] Geofence logic mendeteksi INSIDE/OUTSIDE correctly
- [ ] Buzzer berbunyi saat OUTSIDE (check serial output di Wokwi)
- [ ] SOS button toggle flag
- [ ] JSON payload terbentuk dengan format benar
- [ ] Serial monitor menampilkan log yang jelas

---

## Phase 6 — Integration

### 6.1 Wokwi Project Setup

- [ ] Create `diagram.json` dengan components:
  - ESP32
  - Buzzer (active atau passive, sesuai availability)
  - LED + resistor
  - Pushbutton (SOS)
- [ ] Configure wiring sesuai GPIO pins
- [ ] Upload firmware ke Wokwi
- [ ] Test simulation tanpa network dulu

### 6.2 Network Configuration

**Untuk SIMULATION_MODE**:

- [ ] Configure WiFi credentials di firmware
- [ ] Options untuk endpoint:
  - **Option A**: Deploy Next.js ke Vercel/hosting dan gunakan public URL
  - **Option B**: Use ngrok/localtunnel untuk expose localhost
  - **Option C**: Use Wokwi Gateway (if available)
- [ ] Update API_ENDPOINT di config.h
- [ ] Test koneksi dari Wokwi ke endpoint

### 6.3 Seed Database

- [ ] Create seed script atau manual insert device:
  ```sql
  INSERT INTO "Device" (deviceId, tokenHash, deviceName)
  VALUES ('GPS001', '<bcrypt_hash>', 'Test Device 1');
  ```
- [ ] Generate token hash:
  ```typescript
  import bcrypt from 'bcryptjs';
  const hash = await bcrypt.hash('TOKEN_RAHASIA', 10);
  ```
- [ ] Update firmware dengan device_id dan device_token yang sesuai

### 6.4 End-to-End Test

Test scenario:

1. **Startup Test**
   - [ ] Jalankan PostgreSQL
   - [ ] Jalankan Next.js (`npm run dev`)
   - [ ] Buka website di browser
   - [ ] Jalankan Wokwi simulation
   - [ ] Check firmware serial output: WiFi connected

2. **Location Sending Test**
   - [ ] Firmware mengirim payload setiap 30 detik
   - [ ] Check API logs: request diterima
   - [ ] Check database: record tersimpan
   - [ ] Check website dashboard: device muncul

3. **Geofence Test**
   - [ ] Modify GPS coordinates di simulation (edit firmware temporarily)
   - [ ] Set koordinat INSIDE polygon
   - [ ] Upload, check serial: status INSIDE
   - [ ] Check website: marker shows INSIDE
   - [ ] Set koordinat OUTSIDE polygon
   - [ ] Upload, check serial: status OUTSIDE, buzzer active
   - [ ] Check website: marker shows OUTSIDE

4. **SOS Test**
   - [ ] Click SOS button di Wokwi
   - [ ] Check serial: sos=true
   - [ ] Check API: record dengan sos=true diterima
   - [ ] Check website: SOS indicator muncul di dashboard dan map

5. **History Test**
   - [ ] Biarkan simulation berjalan beberapa menit
   - [ ] Buka halaman history
   - [ ] Verify semua records muncul
   - [ ] Test filter by date
   - [ ] Test pagination

6. **Idempotency Test**
   - [ ] Modify firmware untuk send record yang sama 2x
   - [ ] Verify database hanya punya 1 record (berdasarkan record_uuid)
   - [ ] API return 200 OK untuk duplicate

7. **Map Visualization Test**
   - [ ] Open map page
   - [ ] Verify marker di posisi correct
   - [ ] Click marker, verify popup shows correct info
   - [ ] Verify geofence polygon displayed (if configured)

**Verification**:
- [ ] All 7 test scenarios pass
- [ ] No errors di console (browser dan server)
- [ ] No errors di serial monitor (Wokwi)
- [ ] Data flow: Firmware → API → Database → Website working

---

## Phase 7 — Verification & Documentation

### 7.1 Code Quality

- [ ] Run TypeScript type check: `npm run type-check` atau `tsc --noEmit`
- [ ] Run linter: `npm run lint`
- [ ] Fix all errors dan warnings
- [ ] Check firmware compilation warnings
- [ ] Remove commented code dan debug logs

### 7.2 Build Test

- [ ] Run production build: `npm run build`
- [ ] Verify build success tanpa errors
- [ ] Test production mode: `npm start`
- [ ] Verify website working di production mode

### 7.3 Database Verification

- [ ] Open Prisma Studio: `npx prisma studio`
- [ ] Check data integrity
- [ ] Verify indexes exist
- [ ] Verify relationships working
- [ ] Check no duplicate record_uuid

### 7.4 Testing Documentation

Create: `TESTING_RESULTS.md`

Document hasil testing:
- [ ] Environment setup (OS, Node version, PostgreSQL version)
- [ ] Test date dan waktu
- [ ] Checklist dari Dokumen_Proyek_GPS_Tracker_IoT.md § 13
- [ ] Screenshot dashboard
- [ ] Screenshot map dengan marker
- [ ] Screenshot history page
- [ ] Screenshot Wokwi simulation
- [ ] Serial monitor output sample
- [ ] API request/response examples
- [ ] Issues found dan resolutions
- [ ] Known limitations

### 7.5 Setup Documentation

Create: `SETUP.md`

- [ ] Prerequisites (Node.js, PostgreSQL, Wokwi account)
- [ ] Step-by-step installation:
  1. Clone repository
  2. Install dependencies
  3. Setup PostgreSQL
  4. Configure environment variables
  5. Run migrations
  6. Seed initial data
  7. Start development server
  8. Setup Wokwi simulation
- [ ] Configuration guide:
  - Device registration
  - Token generation
  - Geofence setup
  - API endpoint untuk Wokwi
- [ ] Troubleshooting common issues

### 7.6 Deployment Guide (Optional)

Create: `DEPLOYMENT.md`

- [ ] Hosting options (Vercel, Railway, etc)
- [ ] Database hosting (Supabase, Neon, etc)
- [ ] Environment variables for production
- [ ] SSL/TLS requirements
- [ ] Security checklist
- [ ] Monitoring setup

### 7.7 Hardware Setup Guide

Update: `Dokumen_Proyek_GPS_Tracker_IoT.md` atau create `HARDWARE_SETUP.md`

- [ ] Component wiring diagram (reference existing § 5)
- [ ] SIM800L power supply critical notes
- [ ] GPS antenna placement tips
- [ ] Troubleshooting GPS fix issues
- [ ] Troubleshooting GPRS connection
- [ ] APN configuration steps
- [ ] AT commands reference
- [ ] Transition from simulation to hardware:
  - Change mode flag
  - Configure GPRS endpoint
  - Setup offline queue
  - Test procedures

### 7.8 Known Limitations Documentation

Document di README atau LIMITATIONS.md:

- [ ] Wokwi limitations:
  - SIM800L tidak disimulasikan
  - LittleFS tidak stabil di simulation
  - WiFi simulation vs real GPRS behavior
- [ ] Hardware limitations:
  - 2G network availability
  - SIM800L power requirements
  - GPS outdoor fix requirements
  - GPRS latency dan reliability
- [ ] Software limitations:
  - No real-time push notifications (polling based)
  - Basic authentication (consider OAuth untuk production)
  - No encryption untuk location data at rest
  - Limited offline queue size
  - No background job processing untuk alerts
- [ ] Security considerations:
  - Device token in plain JSON (consider encryption)
  - No HTTPS enforcement check
  - No rate limiting implemented
  - Website tidak ada authentication (add untuk production)

### 7.9 Future Improvements Checklist

Document di README:

- [ ] Migration path dari 2G ke 4G modem
- [ ] Battery power management
- [ ] Interactive geofence drawing
- [ ] Push notifications untuk alerts
- [ ] Multi-user support dengan authentication
- [ ] Role-based access control
- [ ] Advanced analytics dan reports
- [ ] Mobile app untuk monitoring
- [ ] Firmware OTA updates
- [ ] Real-time WebSocket updates
- [ ] Data export features
- [ ] Geofence alerts via email/SMS

**Final Verification Checklist**:
- [ ] All code committed to git
- [ ] README.md comprehensive
- [ ] SETUP.md complete
- [ ] TESTING_RESULTS.md documented
- [ ] No sensitive data (tokens, passwords) in code
- [ ] .env.example provided
- [ ] License file added
- [ ] Screenshots di repository
- [ ] Wokwi project link di README

---

## Success Criteria

Project dianggap selesai jika:

✅ **Firmware**:
- Compile tanpa error untuk ESP32
- Simulation mode berjalan di Wokwi
- GPS simulation memberikan data valid
- Geofence detection working
- Buzzer active saat OUTSIDE
- SOS button functional
- JSON payload correct format
- Hardware mode support (ready untuk hardware)

✅ **Backend**:
- PostgreSQL schema implemented
- All API endpoints working
- Authentication implemented
- Validation working (Zod)
- Idempotency working (record_uuid)
- Error handling consistent

✅ **Frontend**:
- Dashboard showing device status
- Map displaying markers correctly
- Geofence polygon displayed
- History page dengan pagination
- Device detail page
- Responsive design
- No console errors

✅ **Integration**:
- Wokwi simulator dapat send data ke API
- Data tersimpan di PostgreSQL
- Website menampilkan data real-time
- Geofence status reflected di UI
- SOS alerts visible
- History accessible

✅ **Documentation**:
- README comprehensive
- Setup guide clear
- Testing results documented
- Known limitations documented
- Code commented properly

---

## Timeline Estimate

| Phase | Estimated Time | Priority |
|-------|----------------|----------|
| Phase 1 | 2 hours | ✅ Done |
| Phase 2 | 3-4 hours | High |
| Phase 3 | 4-6 hours | High |
| Phase 4 | 6-8 hours | High |
| Phase 5 | 6-8 hours | High |
| Phase 6 | 3-4 hours | High |
| Phase 7 | 2-3 hours | Medium |
| **Total** | **26-35 hours** | |

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Wokwi tidak bisa akses localhost | Use ngrok/tunnel atau deploy ke public hosting |
| LittleFS tidak stabil di Wokwi | Skip offline queue untuk simulation mode |
| GPS simulation kompleks | Use hardcoded coordinates dengan flag untuk testing |
| Geofence polygon rendering complex | Start dengan simple polygon display, refine later |
| Performance issues dengan banyak data | Implement pagination, indexing, dan data retention policy |

---

## Notes

- Implementasi dilakukan secara incremental dengan verification di setiap phase
- Jangan skip verification step
- Commit code setelah setiap phase success
- Document issues dan solutions encountered
- Keep scope manageable, avoid overengineering
- Prioritize working end-to-end flow over perfect features

---

**Next Step**: Proceed to Phase 2 — Project Setup
