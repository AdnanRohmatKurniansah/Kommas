# GPS Tracker IoT - Setup Guide

## Prerequisites

- Node.js 18+ dan npm
- PostgreSQL 14+
- Wokwi account (untuk simulasi)

## Installation Steps

### 1. Clone Repository

```bash
git clone <repository-url>
cd gps-tracker
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup PostgreSQL

Buat database baru:

```bash
# Login ke PostgreSQL
psql -U postgres

# Buat database
CREATE DATABASE gps_tracker;

# Exit
\q
```

### 4. Configure Environment Variables

Copy `.env.example` ke `.env` dan sesuaikan:

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/gps_tracker?schema=public"
NEXT_PUBLIC_API_URL="http://localhost:3000"
NEXT_PUBLIC_MAP_DEFAULT_CENTER_LAT="-7.797075"
NEXT_PUBLIC_MAP_DEFAULT_CENTER_LON="110.370550"
NEXT_PUBLIC_MAP_DEFAULT_ZOOM="15"
```

### 5. Run Database Migrations

```bash
npx prisma migrate dev --name init
```

### 6. Generate Prisma Client

```bash
npx prisma generate
```

### 7. Seed Database

Seed database dengan device test dan geofence:

```bash
psql -U postgres -d gps_tracker -f prisma/seed.sql
```

Atau seed manual dengan Prisma Studio:

```bash
npx prisma studio
```

Tambahkan device dengan:
- Device ID: `GPS001`
- Device Name: `Test Device 1`
- Token Hash: (generate menggunakan script di bawah)

### 8. Generate Device Token Hash

Buat file `scripts/generate-token.js`:

```javascript
const bcrypt = require('bcryptjs');

const token = 'SECRET_TOKEN_GPS001'; // Ganti dengan token yang diinginkan
bcrypt.hash(token, 10).then(hash => {
  console.log('Token:', token);
  console.log('Hash:', hash);
  console.log('\nGunakan hash ini di database untuk field tokenHash');
});
```

Jalankan:

```bash
node scripts/generate-token.js
```

### 9. Start Development Server

```bash
npm run dev
```

Buka browser: http://localhost:3000

## Device Credentials

Untuk testing, gunakan credentials berikut di firmware:

```cpp
#define DEVICE_ID "GPS001"
#define DEVICE_TOKEN "SECRET_TOKEN_GPS001"
```

## Verifikasi Setup

1. **Database Connection**
   ```bash
   npx prisma studio
   ```
   Pastikan tabel `devices`, `locations`, dan `geofences` muncul.

2. **API Test**
   
   Test POST location:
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

   Expected response:
   ```json
   {
     "message": "Location recorded successfully",
     "id": 1
   }
   ```

3. **Web UI Test**
   - Buka http://localhost:3000/dashboard
   - Navigasi ke halaman lain (Map, History, Devices, Geofence)
   - Pastikan tidak ada error di console

## Wokwi Setup (untuk simulasi)

1. Buka Wokwi project: https://wokwi.com
2. Upload firmware dari `firmware/esp32/`
3. Configure WiFi credentials di firmware
4. Update `API_ENDPOINT` dengan URL yang dapat diakses dari Wokwi

**Opsi untuk konektivitas Wokwi:**

- **Option A**: Deploy Next.js ke Vercel dan gunakan public URL
- **Option B**: Gunakan ngrok untuk expose localhost:
  ```bash
  ngrok http 3000
  ```
  Copy HTTPS URL ke firmware

## Troubleshooting

### Database Connection Error

```
Error: Can't reach database server
```

**Solution:**
- Pastikan PostgreSQL running: `sudo service postgresql status`
- Cek credentials di `.env`
- Cek firewall/port 5432

### Prisma Migration Error

```
Error: P3009 Failed to validate migration
```

**Solution:**
```bash
npx prisma migrate reset
npx prisma migrate dev --name init
```

### API 401 Unauthorized

**Solution:**
- Pastikan device_token di request sama dengan yang di database (dalam bentuk hash)
- Regenerate token hash jika perlu

### TypeScript Errors

**Solution:**
```bash
npm run build
```

Perbaiki error yang muncul.

## Next Steps

Setelah setup berhasil, lanjutkan ke:
- Phase 4: Implementasi UI monitoring lengkap
- Phase 5: Implementasi firmware ESP32
- Phase 6: Integrasi Wokwi dengan API

## Development Commands

```bash
# Start dev server
npm run dev

# Build production
npm run build

# Start production server
npm start

# Type check
npx tsc --noEmit

# Lint
npm run lint

# Prisma Studio (database GUI)
npx prisma studio

# Generate Prisma Client
npx prisma generate

# Create migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset
```

## Production Deployment

Lihat `DEPLOYMENT.md` untuk panduan deployment ke production.
