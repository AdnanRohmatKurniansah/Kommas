# GPS Tracker IoT — Sistem Monitoring Real-Time

> Sistem pelacakan GPS berbasis ESP32, GPS NEO-6M, dan SIM800L dengan antarmuka web monitoring lengkap.

[![Next.js](https://img.shields.io/badge/Next.js-15+-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-336791)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.0-2D3748)](https://www.prisma.io/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-latest-black)](https://ui.shadcn.com/)

---

## 📋 Overview

GPS Tracker IoT memungkinkan monitoring lokasi perangkat secara real-time dengan fitur geofencing, alarm buzzer, dan tombol SOS. Data dari perangkat dikirim via HTTP ke backend Next.js, lalu divisualisasikan di web dashboard.

Sistem mendukung **dua mode operasi**:

| Mode | Deskripsi |
|------|-----------|
| **Simulation Mode** | Testing menggunakan Wokwi simulator — tidak butuh hardware fisik |
| **Hardware Mode** | Deployment dengan ESP32, GPS NEO-6M, dan SIM800L (GPRS 2G) |

---

## ✨ Fitur Utama

- 📍 **Real-time GPS Tracking** — monitor posisi perangkat secara langsung
- 🗺️ **Peta Interaktif** — visualisasi posisi di peta Leaflet + OpenStreetMap, auto-refresh 15 detik
- 🔷 **Geofencing Polygon** — deteksi perangkat keluar dari area aman
- 🚨 **SOS Alert** — tombol darurat untuk mengirim sinyal SOS segera
- 📊 **Dashboard** — ringkasan status perangkat, geofence, dan SOS
- 📜 **Riwayat Lokasi** — histori data dengan filter dan pagination
- 💾 **Offline Queue** — antrian data sementara saat jaringan putus (hardware mode)
- 🔒 **Autentikasi Perangkat** — token perangkat di-hash dengan bcrypt
- 🔄 **Idempotency** — pencegahan duplikasi data via `record_uuid`

---

## 🏗️ Arsitektur Sistem

```
┌─────────────────────┐         ┌─────────────────────┐
│   ESP32 Hardware    │         │   Wokwi Simulator   │
│  ─────────────────  │         │  ─────────────────  │
│  GPS NEO-6M         │         │  GPS Simulasi       │
│  SIM800L (GPRS 2G)  │         │  WiFi Transport     │
│  Buzzer / LED / SOS │         │  Buzzer / LED / SOS │
└──────────┬──────────┘         └──────────┬──────────┘
           │                               │
           │       HTTP POST (JSON)        │
           └───────────────┬───────────────┘
                           │
               ┌───────────▼───────────┐
               │    Next.js Backend    │
               │  ┌─────────────────┐  │
               │  │   REST API      │  │
               │  │  - Validasi Zod │  │
               │  │  - Autentikasi  │  │
               │  │  - Idempotency  │  │
               │  └────────┬────────┘  │
               │           │            │
               │  ┌────────▼────────┐  │
               │  │   Prisma ORM    │  │
               │  └────────┬────────┘  │
               │           │            │
               │  ┌────────▼────────┐  │
               │  │   PostgreSQL    │  │
               │  └─────────────────┘  │
               │                        │
               │  ┌─────────────────┐  │
               │  │    Web UI       │  │
               │  │  - Dashboard    │  │
               │  │  - Map          │  │
               │  │  - History      │  │
               │  │  - Devices      │  │
               │  │  - Geofence     │  │
               │  └─────────────────┘  │
               └────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ dan npm
- **PostgreSQL** 14+
- (Opsional) Akun Wokwi untuk simulasi

### 1. Clone & Install

```bash
git clone <repository-url>
cd gps-tracker
npm install
```

### 2. Setup Database

```bash
# Buat database
createdb gps_tracker

# Jalankan migrations
npx prisma migrate dev

# Seed data device awal
psql -U postgres -d gps_tracker -f prisma/seed.sql
```

### 3. Konfigurasi Environment

```bash
cp .env.example .env
# Edit .env sesuai konfigurasi lokal (lihat bagian Environment Variables)
```

### 4. Jalankan Dev Server

```bash
npm run dev
```

### 5. Buka Browser

```
http://localhost:3000
```

📖 Setup lebih detail ada di [SETUP.md](./SETUP.md)

---

## 🖥️ Penggunaan Web Monitoring

### `/dashboard` — Ringkasan Status

Halaman utama yang menampilkan:
- Jumlah perangkat aktif
- Status geofence (berapa yang INSIDE / OUTSIDE)
- Peringatan SOS aktif
- Aktivitas terbaru

### `/map` — Peta Real-Time

- Menampilkan posisi semua perangkat di peta interaktif
- **Auto-refresh setiap 15 detik** — tidak perlu reload manual
- Marker berbeda untuk status INSIDE (hijau), OUTSIDE (merah), SOS (oranye)
- Klik marker untuk melihat detail perangkat dan koordinat

### `/history` — Riwayat Lokasi

- Daftar semua rekaman lokasi dengan timestamp
- Filter berdasarkan perangkat dan rentang tanggal
- Pagination untuk navigasi data besar
- Kolom: Device ID, Koordinat, Status Geofence, SOS, Waktu

### `/devices` — Daftar Perangkat

- List semua perangkat terdaftar di sistem
- Status koneksi terakhir tiap perangkat
- Link ke detail dan riwayat masing-masing perangkat

### `/geofence` — Konfigurasi Area Aman

- Lihat geofence polygon yang terdaftar
- Tambah / edit / hapus area geofence
- Assign geofence ke perangkat tertentu

---

## 📡 API Endpoints

### Tabel Endpoint

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `POST` | `/api/locations` | Terima data lokasi dari perangkat |
| `GET` | `/api/locations` | Riwayat lokasi (pagination) |
| `GET` | `/api/locations/latest` | Posisi terbaru semua perangkat |
| `GET` | `/api/devices` | Daftar semua perangkat |
| `GET` | `/api/devices/[id]` | Detail perangkat tertentu |
| `GET` | `/api/devices/[id]/latest` | Posisi terbaru perangkat tertentu |
| `GET` | `/api/dashboard` | Data ringkasan untuk dashboard |

### Contoh: Kirim Data Lokasi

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

**Response sukses (201):**
```json
{
  "message": "Location recorded successfully",
  "id": 42
}
```

### Contoh: Ambil Posisi Terbaru

```bash
curl http://localhost:3000/api/locations/latest
```

### Contoh: Riwayat dengan Filter

```bash
curl "http://localhost:3000/api/locations?device_id=GPS001&limit=20&page=1"
```

---

## 🔬 Setup Wokwi (Simulasi)

Wokwi memungkinkan simulasi firmware ESP32 tanpa hardware fisik.

### Langkah-langkah

**1. Jalankan backend lokal**
```bash
cd gps-tracker
npm run dev
```

**2. Expose localhost ke internet dengan ngrok**
```bash
ngrok http 3000
# Catat HTTPS URL yang diberikan, contoh: https://abc123.ngrok-free.app
```

**3. Edit `firmware/esp32/config.h`**

Pastikan `SIMULATION_MODE` aktif dan update `API_ENDPOINT`:
```cpp
#define SIMULATION_MODE
// #define HARDWARE_MODE

#define API_ENDPOINT "https://abc123.ngrok-free.app/api/locations"
#define WIFI_SSID "Wokwi-GUEST"
#define WIFI_PASSWORD ""
```

**4. Buka https://wokwi.com**
- Buat project ESP32 baru
- Upload file-file berikut dari folder `wokwi/` dan `firmware/esp32/`:
  - `diagram.json` — salin ke circuit diagram Wokwi
  - `gps_tracker.ino`
  - `config.h`
  - `gps_handler.h` & `gps_handler.cpp`
  - `geofence.h` & `geofence.cpp`
  - `transport.h` & `transport.cpp`

**5. Jalankan simulasi**
- Klik tombol **"Start Simulation"** (hijau)
- Buka **Serial Monitor** untuk melihat log
- Simulasi akan mengirim data ke API setiap 30 detik

**6. Pantau dashboard**
- Buka `http://localhost:3000/dashboard`
- Data perangkat muncul setelah pengiriman pertama berhasil
- Peta di `/map` auto-refresh setiap 15 detik

### Jalur GPS Simulasi

Firmware bersiklus melalui 5 titik koordinat:

| Step | Latitude | Longitude | Status |
|------|----------|-----------|--------|
| 1 | -7.797000 | 110.370400 | INSIDE |
| 2 | -7.797100 | 110.370600 | INSIDE |
| 3 | -7.797500 | 110.370700 | **OUTSIDE** ⚠️ |
| 4 | -7.797600 | 110.371000 | **OUTSIDE** ⚠️ |
| 5 | -7.796900 | 110.370300 | INSIDE |

Buzzer berbunyi saat step 3 dan 4 (OUTSIDE geofence).

---

## 🔧 Setup Hardware IoT (Real Device)

Untuk deployment dengan hardware ESP32 fisik.

### Komponen yang Dibutuhkan

| Komponen | Keterangan |
|----------|------------|
| ESP32 DevKit V1 | Microcontroller utama |
| GPS NEO-6M | Modul GPS |
| SIM800L V2 | Modem GSM/GPRS 2G |
| Active Buzzer | Alarm geofence |
| LED (hijau) + Resistor 220Ω | Indikator status |
| Push Button | Tombol SOS |

### Koneksi Pin

| Komponen | Pin ESP32 |
|----------|-----------|
| GPS RX | GPIO 16 |
| GPS TX | GPIO 17 |
| SIM800L RX | GPIO 26 |
| SIM800L TX | GPIO 27 |
| Buzzer | GPIO 25 |
| LED | GPIO 2 |
| SOS Button | GPIO 4 |

### Konfigurasi Firmware untuk Hardware Mode

Edit `firmware/esp32/config.h`:

```cpp
// Aktifkan hardware mode (comment out SIMULATION_MODE)
// #define SIMULATION_MODE
#define HARDWARE_MODE

// API endpoint server publik (Vercel / Railway / VPS)
#define API_ENDPOINT "https://your-app.vercel.app/api/locations"

// APN SIM800L — sesuaikan dengan provider SIM card
#define APN_NAME "indosatgprs"   // Indosat
// #define APN_NAME "internet"   // Telkomsel
// #define APN_NAME "myXL"       // XL
#define APN_USER ""
#define APN_PASS ""
```

### Flash Firmware ke ESP32

```bash
# Gunakan Arduino IDE atau PlatformIO
# 1. Buka firmware/esp32/gps_tracker.ino di Arduino IDE
# 2. Pilih board: ESP32 Dev Module
# 3. Pilih port COM yang sesuai
# 4. Upload
```

### Deploy Web ke Server Publik

Hardware mode butuh API endpoint yang bisa diakses dari internet:

```bash
# Opsi A: Vercel (gratis, mudah)
npm install -g vercel
vercel deploy

# Opsi B: Railway
# Push ke GitHub, connect repo di railway.app

# Opsi C: VPS sendiri
npm run build
npm start  # port 3000
```

---

## ⚙️ Environment Variables

Salin `.env.example` ke `.env` lalu isi:

```env
# Database PostgreSQL
DATABASE_URL="postgresql://user:password@localhost:5432/gps_tracker?schema=public"

# URL API (untuk Next.js client-side fetch)
NEXT_PUBLIC_API_URL="http://localhost:3000"

# Pusat peta default (koordinat Yogyakarta)
NEXT_PUBLIC_MAP_DEFAULT_CENTER_LAT="-7.797075"
NEXT_PUBLIC_MAP_DEFAULT_CENTER_LON="110.370550"
NEXT_PUBLIC_MAP_DEFAULT_ZOOM="15"

# Opsional: Rate limiting (implementasi mendatang)
# API_RATE_LIMIT_MAX=100
# API_RATE_LIMIT_WINDOW=60000
```

---

## 🔧 Tech Stack

### Backend
| Teknologi | Versi | Fungsi |
|-----------|-------|--------|
| Next.js | 15+ | Framework, App Router, REST API |
| TypeScript | 5.0 | Type-safe development |
| PostgreSQL | 14+ | Relational database |
| Prisma | 5.0 | ORM & migrations |
| Zod | latest | Runtime validation |
| bcryptjs | latest | Token hashing |

### Frontend
| Teknologi | Fungsi |
|-----------|--------|
| React 19 | UI library |
| Tailwind CSS | Styling |
| shadcn/ui | Komponen UI |
| Leaflet + React Leaflet | Peta interaktif |
| OpenStreetMap | Map tiles (gratis) |

### Hardware
| Komponen | Fungsi |
|----------|--------|
| ESP32 DevKit V1 | Microcontroller |
| GPS NEO-6M | Modul GPS |
| SIM800L V2 | GPRS 2G (hardware mode) |
| Buzzer | Alarm geofence |
| LED | Indikator status |
| Push Button | Tombol SOS |

---

## 🗄️ Database Schema

### Tabel `Device`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | Int | Primary key |
| `deviceId` | String | ID unik perangkat |
| `tokenHash` | String | Hash bcrypt dari token |
| `deviceName` | String | Nama perangkat |
| `createdAt` | DateTime | Waktu dibuat |
| `updatedAt` | DateTime | Waktu diupdate |

### Tabel `Location`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | Int | Primary key |
| `recordUuid` | String | UUID unik per record (idempotency) |
| `deviceId` | String | FK ke Device |
| `latitude` | Float | Koordinat lintang |
| `longitude` | Float | Koordinat bujur |
| `geofenceStatus` | Enum | `INSIDE` / `OUTSIDE` / `UNKNOWN` |
| `sos` | Boolean | Flag SOS |
| `recordedAt` | DateTime | Waktu dari GPS |
| `receivedAt` | DateTime | Waktu terima server |

### Tabel `Geofence`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| `id` | Int | Primary key |
| `name` | String | Nama geofence |
| `deviceId` | String? | Perangkat yang di-assign (opsional) |
| `polygon` | Json | Array koordinat polygon |
| `isActive` | Boolean | Status aktif |
| `createdAt` | DateTime | Waktu dibuat |
| `updatedAt` | DateTime | Waktu diupdate |

---

## 🛠️ Development Commands

```bash
# Dev server
npm run dev              # Jalankan server development (port 3000)
npm run build            # Build production
npm start                # Jalankan production server

# Database
npx prisma migrate dev   # Buat dan terapkan migration baru
npx prisma migrate reset # Reset database (hapus semua data)
npx prisma studio        # GUI Prisma Studio untuk lihat data
npx prisma generate      # Regenerate Prisma client

# Utilities
npm run lint             # Jalankan ESLint
npx tsc --noEmit         # Type check tanpa build

# Token perangkat
node scripts/generate-token.js <token>  # Generate hash untuk token baru

# Testing API manual
bash test-api.sh         # Kirim test request ke API
```

---

## ⚠️ Known Limitations

### Simulation Mode (Wokwi)
- Tidak ada GPS nyata — koordinat disimulasikan dalam firmware
- SIM800L tidak bisa disimulasikan — WiFi dipakai sebagai gantinya
- LittleFS offline queue tidak tersedia di simulation
- Timing mungkin lebih lambat dari hardware nyata

### Hardware Mode
- Jaringan 2G (SIM800L) makin langka di beberapa area
- SIM800L butuh power supply stabil (arus puncak ~2A)
- GPS fix butuh kondisi outdoor / langit terbuka
- Latency GPRS tidak dijamin konsisten

### Software
- Update peta berbasis polling (tidak ada WebSocket real-time)
- Autentikasi web UI belum ada
- Offline queue terbatas 100 record
- Tidak ada background job processor

---

## 🔐 Catatan Keamanan

| Status | Item |
|--------|------|
| ✅ | Token perangkat di-hash dengan bcrypt |
| ✅ | Token tidak dikirim via query string |
| ✅ | Input validasi dengan Zod |
| ✅ | SQL injection protection via Prisma ORM |
| ⚠️ | Rate limiting belum diimplementasi |
| ⚠️ | HTTPS enforcement belum ada |
| ⚠️ | Web UI belum ada user authentication |

**Untuk production, tambahkan:**
- Rate limiting per device (cegah abuse)
- HTTPS enforcement (wajib)
- User authentication untuk web UI
- Enkripsi data sensitif di database
- Logging dan monitoring

> **Privasi**: Sistem ini sebaiknya digunakan untuk melacak barang milik sendiri atau dengan persetujuan jelas dari pemilik. Jangan gunakan untuk memantau seseorang tanpa izin. Lindungi akses website dan data lokasi karena termasuk data pribadi sensitif.

---

## 📂 Dokumentasi

| File | Keterangan |
|------|------------|
| [SETUP.md](./SETUP.md) | Setup dan instalasi detail |
| [docs/Dokumen_Proyek_GPS_Tracker_IoT.md](./docs/Dokumen_Proyek_GPS_Tracker_IoT.md) | Spesifikasi proyek |
| [docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md) | Rencana implementasi |
| [docs/archive/](./docs/archive/) | Laporan fase development |
| [wokwi/README.md](./wokwi/README.md) | Panduan detail simulasi Wokwi |

---

## 📄 Lisensi

MIT License
