# GPS Tracker IoT Berbasis ESP32, GPS NEO-6M, dan SIM800L

> Dokumen rancangan proyek — versi 1.1  
> Tanggal: 29 November 2026  
> Target biaya: maksimal Rp400.000  
> Platform monitoring: Next.js + PostgreSQL  
> Koneksi perangkat: GSM/GPRS 2G menggunakan SIM Indosat/IM3

---

## 1. Ringkasan Proyek

GPS Tracker IoT ini dirancang untuk memantau posisi sebuah perangkat atau barang secara berkala. Perangkat membaca koordinat dari modul GPS NEO-6M, memproses lokasi menggunakan ESP32, lalu mengirimkan data ke server melalui modul SIM800L dengan jaringan GPRS 2G.

Sistem dilengkapi fitur geofencing berbentuk poligon. Jika perangkat keluar dari area yang telah ditentukan, ESP32 mengaktifkan buzzer dengan pola bunyi putus-putus. Perangkat juga menyediakan tombol SOS untuk mengirimkan tanda darurat.

Website monitoring dikembangkan menggunakan Next.js, TypeScript, PostgreSQL, Prisma ORM, Tailwind CSS, dan Leaflet. Website menampilkan posisi perangkat pada peta, status geofence, status SOS, status perangkat, serta riwayat koordinat.

### Tujuan

1. Membuat perangkat pelacak lokasi berbasis GPS.
2. Mengirim koordinat ke server melalui jaringan seluler.
3. Mendeteksi apakah perangkat berada di dalam atau di luar area aman.
4. Memberikan peringatan lokal menggunakan buzzer.
5. Menyediakan tombol SOS.
6. Menyimpan data sementara ketika jaringan terputus dan mengirimkannya kembali setelah koneksi pulih.
7. Menampilkan lokasi dan riwayat perjalanan melalui website monitoring.

### Catatan penggunaan dan privasi

Perangkat ini sebaiknya digunakan untuk melacak barang milik sendiri atau dengan persetujuan jelas dari orang yang membawa perangkat. Jangan memasang atau menggunakan tracker untuk memantau seseorang secara diam-diam. Lindungi akses website, token perangkat, dan riwayat lokasi karena data lokasi termasuk data pribadi yang sensitif.

---

## 2. Ruang Lingkup dan Fitur

| Fitur | Keterangan |
|---|---|
| Pembacaan GPS | Membaca latitude, longitude, tanggal, dan waktu dari NEO-6M |
| Pengiriman data | Mengirim data ke server melalui SIM800L dan GPRS |
| Geofencing | Memeriksa posisi terhadap area aman berbentuk poligon |
| Alarm | Buzzer berbunyi putus-putus saat berada di luar area |
| SOS | Tombol untuk mengirimkan status darurat |
| Penyimpanan offline | Menyimpan data sementara di LittleFS saat koneksi gagal |
| Retry | Mengirim ulang data yang belum terkirim |
| Website monitoring | Menampilkan posisi, status, dan riwayat lokasi |
| Simulasi Wokwi | Menguji logika GPS/geofence/buzzer dengan komponen simulasi dan mode komunikasi simulasi |

### Batasan versi pertama

- Modul SIM800L hanya mendukung GSM/GPRS 2G, bukan 3G/4G.
- Ketersediaan jaringan 2G Indosat harus diuji di lokasi penggunaan. Jangan menganggap jaringan akan selalu tersedia atau tetap dipertahankan dalam jangka panjang.
- Pengiriman data tidak dijamin real-time. Kualitasnya dipengaruhi sinyal, kepadatan jaringan, kondisi antena, dan server.
- Versi anggaran awal menggunakan adaptor 5V sebagai sumber daya saat pengujian. Baterai internal/portable belum termasuk.
- SIM800L tidak dapat mengakses `localhost` atau IP LAN laptop secara langsung melalui jaringan seluler. Untuk akses dari perangkat seluler ke server, endpoint harus dapat dijangkau melalui internet.
- Wokwi tidak menyediakan simulasi radio SIM800L dan jaringan Indosat secara nyata. Gunakan mode simulasi terpisah untuk pengujian.
- Simulasi Wokwi dan akses endpoint web perlu mengikuti kemampuan konektivitas simulator yang tersedia. Jangan mengasumsikan simulator dapat mengakses server lokal tanpa konfigurasi atau mekanisme yang mendukungnya.

---

## 3. Arsitektur Sistem

```text
                 SATELIT GPS
                      |
                      v
                GPS NEO-6M
                      |
                 UART GPS
                      |
                      v
+---------------------------------------+
|                 ESP32                 |
|                                       |
| - Membaca koordinat GPS               |
| - Memeriksa geofence                  |
| - Mengendalikan buzzer dan LED        |
| - Membaca tombol SOS                  |
| - Menyimpan antrean offline           |
+---------------------------------------+
                      |
                  UART Modem
                      |
                      v
              SIM800L + SIM IM3
                      |
                 GPRS / 2G
                      |
                      v
            Endpoint HTTP / API
                      |
                      v
             Next.js REST API
                      |
                      v
              PostgreSQL Database
                      |
                      v
             Website Monitoring
          Next.js + React + Leaflet
```

### Alur data

1. NEO-6M menerima sinyal satelit dan menghasilkan koordinat.
2. ESP32 membaca data GPS melalui UART.
3. ESP32 memeriksa apakah koordinat berada di dalam poligon geofence.
4. Jika di luar area, buzzer berbunyi putus-putus.
5. ESP32 mencatat koordinat dan status perangkat.
6. Pada interval pengiriman, ESP32 mencoba mengirim data melalui SIM800L.
7. Server memvalidasi identitas perangkat dan token.
8. Server menyimpan data ke PostgreSQL.
9. Website membaca data dari database dan memperbarui tampilan peta.
10. Jika pengiriman gagal, data disimpan ke LittleFS untuk dicoba kembali.

---

## 4. Daftar Komponen dan Anggaran

Anggaran berikut merupakan **target pengadaan**, bukan harga toko yang dijamin. Periksa harga, tipe board, dan spesifikasi sebelum membeli.

| No. | Komponen | Jumlah | Anggaran |
|---|---|---:|---:|
| 1 | ESP32 DevKit V1 | 1 | Rp82.000 |
| 2 | GPS NEO-6M / GY-NEO6MV2 | 1 | Rp60.000 |
| 3 | SIM800L V2 + antena GSM | 1 | Rp110.000 |
| 4 | DC-DC buck converter untuk catu modem | 1 | Rp20.000 |
| 5 | Kapasitor low-ESR 1.000–2.200 µF | 1 | Rp5.000 |
| 6 | Active buzzer | 1 | Rp2.000 |
| 7 | Push button, LED, dan resistor | 1 set | Rp5.000 |
| 8 | Breadboard | 1 | Rp15.000 |
| 9 | Kabel jumper | 1 set | Rp17.000 |
| 10 | Kabel USB | 1 | Rp10.000 |
| 11 | Casing sederhana | 1 | Rp15.000 |
| 12 | Adaptor 5V 3A | 1 | Rp36.000 |
| | **Subtotal komponen** | | **Rp377.000** |
| | **Sisa dari batas Rp400.000** | | **Rp23.000** |

**Total target: Rp377.000.**

### Asumsi anggaran

- Harga adalah alokasi perkiraan dan dapat berubah.
- Belum termasuk ongkir jika ongkir melebihi alokasi yang tersedia.
- Belum termasuk baterai internal, charger baterai, PCB custom, hosting, dan domain.
- Gunakan adaptor 5V 3A yang berkualitas untuk pengujian meja.
- Jika sudah memiliki adaptor yang sesuai, dana Rp36.000 dapat menjadi cadangan.
- Jika harga SIM800L V2 jauh di atas alokasi, jangan mengorbankan kualitas rangkaian daya. Tunda pembelian dan cari penjual lain.

### Komponen yang ditunda

| Komponen | Alasan |
|---|---|
| Baterai 18650 dan holder | Belum masuk anggaran; versi pertama diuji dengan adaptor |
| Modul charger baterai | Dibutuhkan setelah rancangan baterai ditentukan |
| MicroSD | Penyimpanan awal menggunakan LittleFS internal ESP32 |
| Hosting/domain | Website dikembangkan secara lokal terlebih dahulu |
| Modem 4G A7670G | Tidak sesuai batas anggaran versi pertama |

---

## 5. Wiring ESP32

### 5.1 GPS NEO-6M

| Pin NEO-6M | Sambungan |
|---|---|
| VCC | 5V/VIN sesuai spesifikasi breakout |
| GND | GND ESP32 |
| TX | GPIO16 ESP32 (RX GPS) |
| RX | GPIO17 ESP32 (TX GPS) |

Catatan: Periksa dokumentasi board GPS yang dibeli. Tegangan input dan toleransi pin UART dapat berbeda antar-breakout.

### 5.2 SIM800L

| Pin SIM800L | Sambungan |
|---|---|
| TXD | GPIO26 ESP32 (RX modem) |
| RXD | GPIO27 ESP32 (TX modem), melalui penyesuai level jika diperlukan |
| GND | Ground bersama |
| VCC | Catu daya sesuai spesifikasi breakout |

**Peringatan daya SIM800L:**

- SIM800L mentah umumnya membutuhkan sekitar 3,4–4,4 V; nilai kerja yang lazim sekitar 4,0 V.
- Modul dapat menarik lonjakan arus hingga sekitar 2 A ketika transmit.
- Jangan memberi daya SIM800L dari pin 3,3V ESP32.
- Jangan menghubungkan modul SIM800L mentah langsung ke 5V.
- Breakout SIM800L V2 dapat memiliki regulator dan rentang input yang berbeda. Periksa label serta datasheet board yang dibeli.
- Pasang kapasitor low-ESR dekat pin catu modem untuk membantu menahan lonjakan arus.
- Ground catu modem dan ESP32 harus tersambung bersama.
- Gunakan level shifter atau rangkaian pembagi tegangan yang sesuai untuk jalur UART jika level logika board mengharuskannya. Jangan menganggap semua breakout memiliki level UART yang sama.

### 5.3 Buzzer, LED, dan SOS

| Komponen | Sambungan |
|---|---|
| Buzzer (+) | GPIO25 (gunakan transistor driver jika arus buzzer melebihi kemampuan pin) |
| Buzzer (-) | GND |
| LED | GPIO2 melalui resistor pembatas arus |
| Tombol SOS | GPIO4 dan GND |
| Mode tombol | `INPUT_PULLUP` |

### 5.4 Ringkasan pin

| Fungsi | GPIO ESP32 |
|---|---:|
| GPS RX | 16 |
| GPS TX | 17 |
| SIM800L RX | 26 |
| SIM800L TX | 27 |
| Buzzer | 25 |
| LED | 2 |
| Tombol SOS | 4 |

---

## 6. Konfigurasi SIM Indosat

Gunakan kartu SIM yang aktif, sudah terdaftar, dan memiliki layanan data/GPRS yang sesuai.

### Konfigurasi APN awal

| Parameter | Nilai |
|---|---|
| Operator | Indosat / IM3 |
| APN | `Indosatgprs` |
| Username | Kosong |
| Password | Kosong |
| Teknologi | GSM/GPRS 2G |

APN dan ketersediaan GPRS dapat berubah berdasarkan kebijakan operator dan jenis kartu. Jika koneksi gagal, periksa informasi APN terbaru dari Indosat.

### Perintah AT untuk pemeriksaan

| Perintah | Fungsi |
|---|---|
| `AT` | Menguji komunikasi modem |
| `ATE0` | Mematikan echo |
| `AT+CPIN?` | Memeriksa status SIM |
| `AT+CSQ` | Membaca kualitas sinyal |
| `AT+CREG?` | Memeriksa registrasi jaringan GSM |
| `AT+CGATT?` | Memeriksa status attach GPRS |
| `AT+SAPBR=2,1` | Memeriksa bearer GPRS |

Jangan hanya mengandalkan indikator sinyal. Pastikan modem benar-benar terdaftar pada jaringan dan dapat membuka koneksi data.

---

## 7. Logika Geofencing

Geofence versi pertama berbentuk poligon. Pengguna menentukan beberapa titik koordinat yang membentuk batas area aman.

Contoh poligon awal (koordinat contoh di sekitar Yogyakarta; ganti sebelum pengujian lapangan):

```cpp
struct Point {
  double lat;
  double lon;
};

Point safeZone[] = {
  {-7.796850, 110.370250},
  {-7.796850, 110.370850},
  {-7.797300, 110.370850},
  {-7.797300, 110.370250}
};
```

### Aturan status

- `INSIDE`: posisi berada di dalam area.
- `OUTSIDE`: posisi berada di luar area.
- `UNKNOWN`: GPS belum mendapatkan fix yang valid.

### Aturan alarm

1. ESP32 hanya memeriksa geofence jika koordinat GPS valid dan masih baru.
2. Jika posisi di luar area, status berubah menjadi `OUTSIDE`.
3. Buzzer berbunyi putus-putus.
4. Jika posisi kembali masuk, buzzer dimatikan dan status menjadi `INSIDE`.
5. Terapkan validasi beberapa pembacaan berturut-turut atau margin/histeresis sebelum mengubah status untuk mengurangi alarm palsu akibat noise GPS di dekat batas poligon.

Contoh pola buzzer: 400 ms menyala, 400 ms mati.

---

## 8. Format Data JSON

Data yang dikirim ke API:

```json
{
  "record_uuid": "GPS001-123456-1",
  "device_id": "GPS001",
  "device_token": "TOKEN_RAHASIA",
  "latitude": -7.7968500,
  "longitude": 110.3702500,
  "geofence_status": "INSIDE",
  "sos": false,
  "recorded_at": "2026-11-27 06:15:30"
}
```

`recorded_at` pada contoh berasal dari waktu GPS (UTC). Website dapat mengonversinya ke WIB untuk tampilan. Simpan waktu dalam format yang konsisten, idealnya UTC di database.

### Interval awal

| Aktivitas | Interval |
|---|---|
| Membaca GPS | Berjalan terus |
| Mencatat posisi lokal | 5 detik |
| Mengirim data | 30 detik |
| Pola buzzer | 400 ms |
| Retry antrean | Saat koneksi tersedia, dengan jeda retry |

Interval ini adalah konfigurasi awal. Sesuaikan setelah menguji kualitas jaringan dan penggunaan daya.

---

## 9. Penyimpanan Offline

ESP32 menggunakan LittleFS untuk menyimpan data ketika GPRS tidak tersedia.

### Alur

1. Perangkat membuat record lokasi.
2. Perangkat mencoba mengirim record.
3. Jika server tidak memberi respons sukses, record dimasukkan ke antrean LittleFS.
4. Ketika koneksi pulih, perangkat mengirim record tertua terlebih dahulu.
5. Record baru dihapus dari antrean hanya setelah server mengonfirmasi penyimpanan.

### Hal yang wajib diperbaiki sebelum penggunaan jangka panjang

- Batasi ukuran antrean agar LittleFS tidak penuh.
- Gunakan `record_uuid` unik dan aturan idempotensi di server agar pengiriman ulang tidak membuat duplikasi.
- Jangan menghapus data antrean hanya karena modem menerima respons HTTP; pastikan server memberi status sukses yang valid.
- Gunakan mekanisme retry dengan jeda bertahap (backoff).
- Hindari terlalu sering menulis flash karena ada batas siklus tulis.
- Pertimbangkan file antrean berbasis record/rotasi untuk mengurangi risiko kehilangan seluruh antrean jika listrik mati ketika file sedang ditulis.
- Firmware awal yang melakukan HTTP secara blocking dapat menunda pembacaan GPS. Untuk versi lebih stabil, pisahkan pembacaan GPS dan pengiriman modem dengan state machine atau task terpisah.

---

## 10. Rancangan Website Monitoring Lokal

### Teknologi

| Teknologi | Fungsi |
|---|---|
| Next.js (App Router) | Framework web, frontend dan backend API |
| React | UI dan komponen interaktif |
| TypeScript | Type safety |
| Tailwind CSS | Styling dan layout responsif |
| shadcn/ui | Komponen UI jika diperlukan |
| PostgreSQL | Penyimpanan perangkat dan lokasi |
| Prisma ORM | Database access dan migration |
| Zod | Validasi data request |
| Leaflet / React Leaflet | Peta dan marker lokasi |
| OpenStreetMap | Tile peta |
| Recharts (opsional) | Visualisasi data/diagram |

Website, API, dan database dikembangkan dalam satu project Next.js. Hindari memisahkan frontend dan backend menjadi project berbeda kecuali terdapat kebutuhan teknis yang jelas.

### Halaman yang direncanakan

1. **Dashboard**
   - Jumlah perangkat.
   - Status perangkat terakhir.
   - Status geofence.
   - Peringatan SOS.
   - Waktu update terakhir.
   - Ringkasan lokasi atau aktivitas terbaru.

2. **Peta Monitoring**
   - Marker posisi terbaru.
   - Informasi latitude dan longitude.
   - Poligon area aman.
   - Status `INSIDE` atau `OUTSIDE`.
   - Status SOS.
   - Waktu data diterima.
   - Pembaruan posisi secara berkala.

3. **Riwayat Lokasi**
   - Daftar koordinat berdasarkan waktu.
   - Filter perangkat dan rentang tanggal.
   - Pagination.
   - Tampilan perjalanan pada peta (polyline) jika tersedia.

4. **Detail Perangkat**
   - Device ID.
   - Nama perangkat.
   - Status terakhir.
   - Koordinat terakhir.
   - Status GPS.
   - Status geofence dan SOS.
   - Waktu komunikasi terakhir.
   - Riwayat perangkat.

5. **Pengaturan Geofence**
   - Menampilkan titik poligon.
   - Menentukan titik poligon melalui peta jika memungkinkan.
   - Menyimpan batas area.
   - Mempersiapkan pengiriman konfigurasi ke perangkat pada fitur lanjutan.

### Struktur project yang disarankan

```text
gps-tracker/
├── app/
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   ├── map/
│   │   ├── devices/
│   │   ├── history/
│   │   └── geofence/
│   ├── api/
│   │   ├── locations/
│   │   │   ├── route.ts
│   │   │   └── latest/route.ts
│   │   ├── devices/
│   │   │   ├── route.ts
│   │   │   └── [id]/route.ts
│   │   └── dashboard/route.ts
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/
│   ├── maps/
│   ├── dashboard/
│   └── shared/
├── lib/
│   ├── prisma.ts
│   ├── validations/
│   ├── services/
│   └── utils/
├── prisma/
│   └── schema.prisma
├── firmware/
│   └── esp32/
├── wokwi/
│   └── diagram.json
├── public/
├── .env.example
├── package.json
└── README.md
```

Struktur di atas adalah usulan awal dan dapat disesuaikan selama implementasi. Jangan membuat struktur terlalu kompleks tanpa kebutuhan.

### Skema database awal

#### Tabel `Device`

| Kolom | Tipe/konsep | Keterangan |
|---|---|---|
| id | Primary key | ID internal |
| deviceId | String, unique | ID perangkat ESP32 |
| tokenHash | String | Hash token perangkat |
| deviceName | String | Nama perangkat |
| createdAt | DateTime | Waktu pendaftaran |
| updatedAt | DateTime | Waktu pembaruan |

#### Tabel `Location`

| Kolom | Tipe/konsep | Keterangan |
|---|---|---|
| id | Primary key | ID internal |
| recordUuid | String, unique | ID record unik |
| deviceId | Relasi | Relasi ke Device |
| latitude | Decimal | Lintang |
| longitude | Decimal | Bujur |
| geofenceStatus | Enum/String | INSIDE/OUTSIDE/UNKNOWN |
| sos | Boolean | Status SOS |
| recordedAt | DateTime | Waktu data dicatat |
| receivedAt | DateTime | Waktu diterima server |

#### Tabel `Geofence`

Rancangan awal dapat menyimpan nama geofence, perangkat terkait (jika geofence per perangkat), koordinat polygon, dan timestamp perubahan. Pilih representasi polygon yang konsisten dan validasi data sebelum disimpan. Jika menggunakan JSON untuk titik polygon, pastikan validasi bentuk dan rentang koordinat dilakukan di server.

Gunakan Prisma schema dan migration untuk membuat struktur database. Buat unique index pada `recordUuid` untuk mencegah duplikasi saat perangkat mengirim ulang data offline. Tambahkan index yang relevan untuk query riwayat berdasarkan perangkat dan waktu.

### Endpoint API yang direncanakan

| Endpoint | Method | Fungsi |
|---|---|---|
| `/api/locations` | POST | Menerima record lokasi dari perangkat |
| `/api/locations` | GET | Riwayat lokasi dengan filter/pagination |
| `/api/locations/latest` | GET | Posisi terbaru, dapat mendukung filter perangkat |
| `/api/devices` | GET | Daftar perangkat |
| `/api/devices/[id]` | GET | Detail perangkat |
| `/api/devices/[id]/latest` | GET | Posisi terbaru perangkat |
| `/api/dashboard` | GET | Data ringkasan dashboard |
| Endpoint geofence | Sesuai kebutuhan | Membaca/mengelola konfigurasi geofence |

Endpoint dapat disesuaikan selama implementasi, tetapi perubahan harus didokumentasikan.

### Validasi API

Server perlu:

1. Membaca JSON dari request body.
2. Memvalidasi `device_id` dan token perangkat.
3. Memvalidasi latitude antara -90 dan 90.
4. Memvalidasi longitude antara -180 dan 180.
5. Memvalidasi nilai status dan format waktu.
6. Memvalidasi payload menggunakan Zod.
7. Menyimpan data menggunakan Prisma.
8. Mencegah duplikasi berdasarkan `record_uuid`.
9. Mengembalikan HTTP `200` atau `201` hanya jika data benar-benar tersimpan.
10. Tidak mengembalikan token rahasia kepada frontend.
11. Menangani error secara konsisten.

Token perangkat sebaiknya disimpan dalam bentuk hash dan tidak dikirim melalui query string. Untuk autentikasi perangkat, gunakan mekanisme yang sesuai dengan kemampuan firmware dan transport yang dipilih.

### Catatan jaringan

Website dapat berjalan di laptop untuk pengembangan. Namun, SIM800L di jaringan seluler tidak dapat menghubungi `localhost` laptop. Untuk uji end-to-end melalui GPRS, sediakan endpoint yang dapat dijangkau dari internet, misalnya server hosting atau tunnel HTTPS yang aman.

Jika pengujian sepenuhnya lokal, gunakan metode komunikasi yang didukung oleh simulasi atau jaringan lokal. Jangan mengasumsikan Wokwi dapat mengakses localhost laptop tanpa konfigurasi atau gateway yang sesuai.

---

## 11. Rencana Simulasi Wokwi

Wokwi digunakan untuk menguji logika sistem, bukan untuk membuktikan jaringan 2G Indosat.

### Bagian yang dapat disimulasikan

- ESP32.
- GPS melalui sumber data/simulasi serial yang sesuai.
- Buzzer.
- LED.
- Tombol SOS.
- Logika geofence.
- Format JSON.
- Alur komunikasi simulasi ke API melalui metode konektivitas yang tersedia.

### Bagian yang tidak dapat diuji secara nyata di Wokwi

- Registrasi SIM Indosat.
- Sinyal GSM/2G.
- Kinerja radio SIM800L.
- Kualitas antena dan jaringan GPRS.
- Konsumsi daya nyata modem.

Buat dua mode firmware:

- `SIMULATION_MODE`: data GPS dan transport dibuat atau disimulasikan untuk pengujian.
- `HARDWARE_MODE`: menggunakan NEO-6M dan SIM800L sungguhan.

Pertahankan format JSON yang sama agar backend website dapat digunakan oleh kedua mode.

### Integrasi simulasi dengan website

1. Siapkan website dan API Next.js.
2. Jalankan PostgreSQL.
3. Pastikan API dapat dijangkau oleh simulator menggunakan mekanisme konektivitas yang tersedia.
4. Jalankan simulasi ESP32 pada Wokwi.
5. Kirim payload simulasi ke endpoint API.
6. Verifikasi record tersimpan pada PostgreSQL.
7. Verifikasi posisi dan status tampil di website.
8. Uji perubahan lokasi, geofence, SOS, dan riwayat.

Jika endpoint lokal tidak dapat dijangkau simulator, gunakan gateway/tunnel atau mekanisme lain yang didukung, dan dokumentasikan konfigurasi serta batasan keamanan.

---

## 12. Tahapan Implementasi

### Tahap 1 — Persiapan

- [ ] Siapkan Arduino IDE atau lingkungan firmware yang sesuai.
- [ ] Instal board ESP32.
- [ ] Instal library TinyGPSPlus.
- [ ] Buat project Wokwi.
- [ ] Siapkan repository.
- [ ] Setup project Next.js dan TypeScript.
- [ ] Siapkan PostgreSQL.

### Tahap 2 — GPS

- [ ] Hubungkan ESP32 dengan NEO-6M.
- [ ] Tampilkan latitude dan longitude di Serial Monitor.
- [ ] Uji GPS di area terbuka.
- [ ] Pastikan waktu dan status fix valid.

### Tahap 3 — Geofencing dan alarm

- [ ] Masukkan koordinat poligon.
- [ ] Uji titik di dalam area.
- [ ] Uji titik di luar area.
- [ ] Hubungkan buzzer.
- [ ] Uji pola bunyi putus-putus.
- [ ] Uji tombol SOS.

### Tahap 4 — Modem 2G

- [ ] Periksa catu daya SIM800L.
- [ ] Uji komunikasi `AT`.
- [ ] Periksa status SIM.
- [ ] Periksa registrasi jaringan.
- [ ] Periksa kualitas sinyal.
- [ ] Konfigurasi APN Indosat.
- [ ] Uji koneksi GPRS.

### Tahap 5 — Backend dan database

- [ ] Setup PostgreSQL.
- [ ] Setup Prisma.
- [ ] Buat schema perangkat.
- [ ] Buat schema lokasi.
- [ ] Buat schema geofence sesuai kebutuhan.
- [ ] Jalankan migration.
- [ ] Buat endpoint penerima JSON.
- [ ] Terapkan autentikasi token.
- [ ] Terapkan validasi request.
- [ ] Uji endpoint menggunakan data contoh.
- [ ] Uji penyimpanan record dan pencegahan duplikasi.

### Tahap 6 — Integrasi website

- [ ] Buat dashboard.
- [ ] Buat peta Leaflet.
- [ ] Tampilkan marker posisi terbaru.
- [ ] Tampilkan status geofence.
- [ ] Tampilkan status SOS.
- [ ] Buat halaman riwayat lokasi.
- [ ] Buat detail perangkat.
- [ ] Buat visualisasi geofence.

### Tahap 7 — Integrasi Wokwi

- [ ] Buat firmware simulasi ESP32.
- [ ] Uji GPS simulation.
- [ ] Uji geofence.
- [ ] Uji buzzer, LED, dan SOS.
- [ ] Uji payload JSON.
- [ ] Hubungkan simulator ke API menggunakan metode yang didukung.
- [ ] Pastikan record tersimpan.
- [ ] Pastikan marker tampil pada website.

### Tahap 8 — Offline dan pengujian akhir

- [ ] Putuskan koneksi GPRS pada pengujian hardware.
- [ ] Pastikan data tersimpan di LittleFS.
- [ ] Pulihkan koneksi.
- [ ] Pastikan data tertunda terkirim.
- [ ] Pastikan tidak ada duplikasi record.
- [ ] Uji perangkat selama beberapa jam.
- [ ] Catat kestabilan daya dan kualitas sinyal.
- [ ] Dokumentasikan hasil simulasi dan hardware secara terpisah.

---

## 13. Checklist Pengujian

| No. | Pengujian | Kriteria berhasil |
|---:|---|---|
| 1 | ESP32 menyala | Serial Monitor menampilkan pesan awal |
| 2 | GPS fix | Latitude dan longitude valid |
| 3 | Geofence inside | Status INSIDE |
| 4 | Geofence outside | Status OUTSIDE |
| 5 | Buzzer | Berbunyi putus-putus saat OUTSIDE |
| 6 | SOS | Record SOS diterima server |
| 7 | Modem | Perintah AT menghasilkan OK |
| 8 | Registrasi jaringan | SIM terdaftar pada jaringan |
| 9 | GPRS | Koneksi data berhasil |
| 10 | API | Server memvalidasi dan menyimpan data |
| 11 | Database | Record tersimpan dan tidak terduplikasi |
| 12 | Website | Marker tampil pada posisi yang benar |
| 13 | Riwayat | Data dapat difilter dan ditampilkan |
| 14 | Offline queue | Data tertunda terkirim setelah koneksi pulih |
| 15 | Wokwi integration | Payload simulasi berhasil masuk ke API melalui metode konektivitas yang digunakan |

---

## 14. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Jaringan 2G tidak tersedia | Perangkat tidak dapat mengirim data | Uji jaringan di lokasi; pertimbangkan modem 4G pada revisi berikutnya |
| Sinyal lemah | Pengiriman tertunda/gagal | Tempatkan antena dengan baik; simpan data offline |
| Tegangan modem turun | Modem restart atau gagal transmit | Catu khusus yang stabil dan kapasitor dekat modem |
| GPS tidak mendapat fix | Lokasi tidak tersedia | Uji di ruang terbuka; jangan menganggap koordinat lama sebagai posisi terbaru |
| Server tidak dapat dijangkau | Data gagal masuk | Simpan antrean dan retry; verifikasi endpoint dan konektivitas |
| Data terkirim berulang | Riwayat duplikat | Gunakan `record_uuid` unik dan unique constraint |
| Website terbuka untuk umum | Data lokasi bocor | Autentikasi, token kuat, HTTPS, pembatasan akses, dan perlindungan data |
| Flash penuh | Data offline gagal disimpan | Batas antrean dan kebijakan retensi |
| Penggunaan daya tinggi | Perangkat cepat kehabisan daya | Optimasi interval, modem sleep, dan rancangan baterai pada tahap lanjutan |
| Endpoint simulator tidak dapat dijangkau | Integrasi Wokwi gagal | Gunakan konektivitas/gateway/tunnel yang didukung; dokumentasikan konfigurasi |
| Database/API tidak tersedia | Data tidak masuk monitoring | Retry di perangkat, idempotensi, logging, dan observability dasar |

---

## 15. Pengembangan Selanjutnya

Setelah prototype berhasil, fitur berikut dapat dikembangkan:

1. Migrasi dari SIM800L 2G ke modem LTE yang masih didukung operator.
2. Penggunaan baterai rechargeable dengan proteksi dan charger yang sesuai.
3. Dashboard multi-perangkat.
4. Pengaturan geofence dari website.
5. Notifikasi ketika perangkat keluar area.
6. Riwayat perjalanan dengan garis rute.
7. Indikator kualitas sinyal dan status baterai.
8. Mode hemat daya.
9. Enkripsi komunikasi dan autentikasi perangkat yang lebih kuat.
10. Deteksi perangkat offline berdasarkan waktu komunikasi terakhir.
11. Pengaturan interval pelaporan perangkat.
12. Pengelolaan retensi data lokasi.

---

## 16. Kesimpulan

Proyek ini dirancang sebagai prototype GPS Tracker IoT dengan ESP32, GPS NEO-6M, dan SIM800L. Sistem dapat membaca lokasi, memeriksa geofence, mengaktifkan alarm, mengirim status SOS, dan menyimpan data ketika jaringan terputus.

Target pengadaan komponen adalah **Rp377.000**, dengan batas anggaran **Rp400.000**. Website monitoring dikembangkan secara lokal menggunakan Next.js, React, TypeScript, PostgreSQL, dan Prisma. Untuk pengiriman melalui GPRS ke website, server harus memiliki endpoint yang dapat dijangkau dari internet; server `localhost` saja tidak cukup.

Versi pertama difokuskan pada pembuktian fungsi inti. Keterbatasan jaringan 2G, kestabilan daya modem, keamanan data lokasi, konektivitas simulasi, dan rancangan baterai harus diperhatikan sebelum perangkat digunakan secara berkelanjutan.

---

## Referensi teknis untuk diperiksa

- Dokumentasi ESP32: https://docs.espressif.com/projects/arduino-esp32/
- TinyGPSPlus: https://github.com/mikalhart/TinyGPSPlus
- Wokwi: https://docs.wokwi.com/
- SIMCom (datasheet dan AT Command Manual SIM800 Series): https://www.simcom.com/
- Leaflet: https://leafletjs.com/
- React Leaflet: https://react-leaflet.js.org/
- OpenStreetMap tile usage policy: https://operations.osmfoundation.org/policies/tiles/
- Next.js: https://nextjs.org/docs
- PostgreSQL: https://www.postgresql.org/docs/
- Prisma: https://www.prisma.io/docs
- Zod: https://zod.dev/
- Tailwind CSS: https://tailwindcss.com/docs

> **Catatan akhir:** Periksa kembali datasheet varian board SIM800L yang dibeli. Tegangan input, regulator, level UART, dan pinout breakout tidak selalu sama. Lakukan pengujian catu daya sebelum memasang seluruh rangkaian.
