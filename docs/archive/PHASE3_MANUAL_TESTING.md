# Phase 3 Testing Guide — Manual Steps Required

## Status: Waiting for Database Setup

Development server sudah berjalan di `http://localhost:3000`, tetapi PostgreSQL belum running.

---

## Required Actions

### 1. Start PostgreSQL

```bash
sudo service postgresql start
# atau
sudo systemctl start postgresql
```

Verify PostgreSQL running:
```bash
pg_isready
# Expected: /var/run/postgresql:5432 - accepting connections
```

### 2. Create Database

```bash
# Login ke PostgreSQL
psql -U postgres

# Di psql prompt:
CREATE DATABASE gps_tracker;

# Keluar
\q
```

### 3. Run Migrations

```bash
cd gps-tracker
npx prisma migrate dev --name init
```

Expected output:
```
✔ Applied migration(s):
  └─ 20261129_init
```

### 4. Seed Database

```bash
psql -U postgres -d gps_tracker -f prisma/seed.sql
```

Expected output:
```
INSERT 0 1
INSERT 0 1
```

Verify data:
```bash
npx prisma studio
```

Browser akan terbuka, check:
- Tabel `devices` ada 1 row (GPS001)
- Tabel `geofences` ada 1 row (Area Aman Yogyakarta)

---

## API Testing Commands

### Test 1: POST Location (Success)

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

**Expected**: `{"message":"Location recorded successfully","id":1}`

---

### Test 2: POST Location (Idempotency)

Send the same request again:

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

**Expected**: `{"message":"Location already recorded","id":1}` (status 200, same ID)

---

### Test 3: POST Location (Invalid Token)

```bash
curl -X POST http://localhost:3000/api/locations \
  -H "Content-Type: application/json" \
  -d '{
    "record_uuid": "GPS001-1732896000-2",
    "device_id": "GPS001",
    "device_token": "WRONG_TOKEN",
    "latitude": -7.797075,
    "longitude": 110.370550,
    "geofence_status": "INSIDE",
    "sos": false,
    "recorded_at": "2026-11-29T10:01:00Z"
  }'
```

**Expected**: `{"error":"Invalid device credentials"}` (status 401)

---

### Test 4: POST Location (Invalid Latitude)

```bash
curl -X POST http://localhost:3000/api/locations \
  -H "Content-Type: application/json" \
  -d '{
    "record_uuid": "GPS001-1732896000-3",
    "device_id": "GPS001",
    "device_token": "SECRET_TOKEN_GPS001",
    "latitude": 95.0,
    "longitude": 110.370550,
    "geofence_status": "INSIDE",
    "sos": false,
    "recorded_at": "2026-11-29T10:02:00Z"
  }'
```

**Expected**: `{"error":"Validation failed","details":[...]}` (status 400)

---

### Test 5: POST Multiple Locations

Send beberapa lokasi untuk testing history:

```bash
# Location 2 - INSIDE
curl -X POST http://localhost:3000/api/locations \
  -H "Content-Type: application/json" \
  -d '{
    "record_uuid": "GPS001-1732896030-1",
    "device_id": "GPS001",
    "device_token": "SECRET_TOKEN_GPS001",
    "latitude": -7.796900,
    "longitude": 110.370500,
    "geofence_status": "INSIDE",
    "sos": false,
    "recorded_at": "2026-11-29T10:00:30Z"
  }'

# Location 3 - OUTSIDE
curl -X POST http://localhost:3000/api/locations \
  -H "Content-Type: application/json" \
  -d '{
    "record_uuid": "GPS001-1732896060-1",
    "device_id": "GPS001",
    "device_token": "SECRET_TOKEN_GPS001",
    "latitude": -7.798000,
    "longitude": 110.371000,
    "geofence_status": "OUTSIDE",
    "sos": false,
    "recorded_at": "2026-11-29T10:01:00Z"
  }'

# Location 4 - OUTSIDE with SOS
curl -X POST http://localhost:3000/api/locations \
  -H "Content-Type: application/json" \
  -d '{
    "record_uuid": "GPS001-1732896090-1",
    "device_id": "GPS001",
    "device_token": "SECRET_TOKEN_GPS001",
    "latitude": -7.798500,
    "longitude": 110.371500,
    "geofence_status": "OUTSIDE",
    "sos": true,
    "recorded_at": "2026-11-29T10:01:30Z"
  }'
```

---

### Test 6: GET Locations (All)

```bash
curl http://localhost:3000/api/locations
```

**Expected**: JSON dengan pagination dan array locations

---

### Test 7: GET Locations (Filtered by Device)

```bash
curl "http://localhost:3000/api/locations?deviceId=GPS001"
```

**Expected**: Filtered locations untuk GPS001

---

### Test 8: GET Locations (Pagination)

```bash
curl "http://localhost:3000/api/locations?page=1&limit=2"
```

**Expected**: First 2 locations dengan pagination metadata

---

### Test 9: GET Latest Location

```bash
curl http://localhost:3000/api/locations/latest
```

**Expected**: Latest location untuk semua devices

```bash
curl "http://localhost:3000/api/locations/latest?deviceId=GPS001"
```

**Expected**: Latest location untuk GPS001

---

### Test 10: GET Devices

```bash
curl http://localhost:3000/api/devices
```

**Expected**: Array devices dengan latest location dan online status

---

### Test 11: GET Device Detail

```bash
curl http://localhost:3000/api/devices/GPS001
```

**Expected**: Device detail dengan statistics (totalLocations, sosCount, etc)

---

### Test 12: GET Device Latest Location

```bash
curl http://localhost:3000/api/devices/GPS001/latest
```

**Expected**: Latest location untuk GPS001

---

### Test 13: GET Dashboard

```bash
curl http://localhost:3000/api/dashboard
```

**Expected**: 
```json
{
  "data": {
    "summary": {
      "totalDevices": 1,
      "onlineDevices": 1,
      "sosActiveCount": 1,
      "outsideGeofenceCount": 1
    },
    "recentLocations": [...]
  }
}
```

---

## Web UI Testing

### Test 14: Dashboard Page

1. Buka browser: http://localhost:3000
2. Redirect ke http://localhost:3000/dashboard
3. Verify: Page loads tanpa error
4. Verify: Sidebar navigation visible

### Test 15: Navigation

Test semua links di sidebar:
- Dashboard → `/dashboard` ✓
- Peta Monitoring → `/map` ✓
- Riwayat Lokasi → `/history` ✓
- Perangkat → `/devices` ✓
- Geofence → `/geofence` ✓

### Test 16: Browser Console

Open Developer Tools (F12):
- Check Console: No errors
- Check Network: All requests successful

---

## Verification Checklist

Setelah menjalankan semua tests di atas, update checklist ini:

### Database
- [ ] PostgreSQL running
- [ ] Database `gps_tracker` created
- [ ] Migrations applied successfully
- [ ] Seed data loaded (1 device, 1 geofence)
- [ ] Prisma Studio accessible

### API Endpoints
- [ ] POST /api/locations - Success (201)
- [ ] POST /api/locations - Idempotency (200)
- [ ] POST /api/locations - Invalid token (401)
- [ ] POST /api/locations - Validation error (400)
- [ ] GET /api/locations - Success with pagination
- [ ] GET /api/locations - Filter by deviceId
- [ ] GET /api/locations - Pagination working
- [ ] GET /api/locations/latest - Success
- [ ] GET /api/devices - Success with status
- [ ] GET /api/devices/[id] - Success with statistics
- [ ] GET /api/devices/[id]/latest - Success
- [ ] GET /api/dashboard - Success with counts

### Web UI
- [ ] Homepage redirects to dashboard
- [ ] Dashboard page loads
- [ ] All navigation links working
- [ ] No console errors
- [ ] Responsive layout working

### Data Integrity
- [ ] No duplicate records in database
- [ ] record_uuid unique constraint working
- [ ] Foreign key constraints working
- [ ] Timestamps stored correctly
- [ ] Decimal precision maintained (lat/lon)

---

## Expected Results Summary

After all tests:

**Database**:
- 1 device (GPS001)
- 4 locations (1 INSIDE, 2 OUTSIDE, 1 with SOS)
- 1 geofence

**API**:
- All endpoints returning correct status codes
- Validation working
- Authentication working
- Idempotency working

**Web**:
- All pages loading
- Navigation working
- No errors

---

## Next Steps

After completing Phase 3 testing:

1. Update `PHASE3_TESTING.md` dengan hasil testing
2. Screenshot API responses untuk dokumentasi
3. Screenshot web pages
4. Commit semua perubahan
5. Proceed to **Phase 4 — Monitoring Website Implementation**

---

## Troubleshooting

### PostgreSQL Connection Error

```
Error: Can't reach database server at `localhost:5432`
```

**Fix**:
```bash
sudo service postgresql start
pg_isready  # Verify running
```

### Migration Error

```
Error: P3009 Failed to validate migration
```

**Fix**:
```bash
npx prisma migrate reset
npx prisma migrate dev --name init
```

### Token Hash Mismatch

If authentication fails dengan correct token:

```bash
# Regenerate hash
node scripts/generate-token.js SECRET_TOKEN_GPS001

# Update di database
psql -U postgres -d gps_tracker
UPDATE devices SET "tokenHash" = '<new_hash>' WHERE "deviceId" = 'GPS001';
```

---

## Notes

- Dev server running di http://localhost:3000
- PostgreSQL default port: 5432
- Default credentials: postgres/postgres (adjust di .env if needed)
- Seed token: SECRET_TOKEN_GPS001
