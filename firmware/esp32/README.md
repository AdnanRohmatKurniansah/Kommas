# GPS Tracker Firmware - ESP32

## Overview

Firmware ESP32 untuk GPS Tracker IoT dengan dukungan dua mode operasi:
- **SIMULATION_MODE**: Untuk testing di Wokwi dengan WiFi
- **HARDWARE_MODE**: Untuk deployment dengan GPS NEO-6M dan SIM800L

## Features

- ✅ Dual-mode operation (simulation/hardware)
- ✅ GPS data reading dan parsing
- ✅ Point-in-polygon geofence detection
- ✅ Buzzer alarm (400ms pattern)
- ✅ LED status indicators
- ✅ SOS button dengan debouncing
- ✅ Transport abstraction (WiFi/SIM800L)
- ✅ JSON payload generation
- ✅ Automatic retry mechanism
- ✅ Unique record UUID generation

## File Structure

```
firmware/esp32/
├── gps_tracker.ino       # Main firmware
├── config.h              # Configuration
├── gps_handler.h/cpp     # GPS interface
├── geofence.h/cpp        # Geofence algorithm
├── transport.h/cpp       # Network transport
└── README.md             # This file
```

## Configuration

Edit `config.h` untuk mengatur:

### Mode Selection
```cpp
#define SIMULATION_MODE   // For Wokwi
// #define HARDWARE_MODE  // For real hardware
```

### Device Credentials
```cpp
#define DEVICE_ID "GPS001"
#define DEVICE_TOKEN "SECRET_TOKEN_GPS001"
```

### API Endpoint
```cpp
// Update with your actual API URL
#define API_ENDPOINT "http://your-api-endpoint.com/api/locations"
```

### WiFi Credentials (Simulation Mode)
```cpp
#define WIFI_SSID "Wokwi-GUEST"
#define WIFI_PASSWORD ""
```

### Geofence Polygon
```cpp
const GeoPoint geofencePolygon[GEOFENCE_POINTS] = {
  {-7.796850, 110.370250},
  {-7.796850, 110.370850},
  {-7.797300, 110.370850},
  {-7.797300, 110.370250}
};
```

## GPIO Pin Mapping

| Component | GPIO | Description |
|-----------|------|-------------|
| GPS RX | 16 | UART receive from GPS |
| GPS TX | 17 | UART transmit to GPS |
| Modem RX | 26 | UART receive from SIM800L |
| Modem TX | 27 | UART transmit to SIM800L |
| Buzzer | 25 | Active buzzer output |
| LED | 2 | Status indicator |
| SOS Button | 4 | Button input (INPUT_PULLUP) |

## How It Works

### Main Loop Flow

1. **GPS Update**: Read GPS data setiap 1 detik
2. **SOS Check**: Check tombol SOS dengan debouncing
3. **Geofence Check**: Validasi posisi terhadap polygon
4. **Buzzer Control**: Alarm jika OUTSIDE geofence
5. **LED Update**: Status indicator
6. **Data Send**: Kirim data setiap 30 detik
7. **SOS Trigger**: Send immediate saat SOS pressed

### Geofence Algorithm

Menggunakan **Ray Casting Algorithm**:
- Cast ray dari point ke infinity (horizontal ke kanan)
- Hitung berapa kali ray memotong boundary polygon
- Odd crossings = INSIDE
- Even crossings = OUTSIDE

### Buzzer Pattern

Ketika device OUTSIDE geofence:
- 400ms ON
- 400ms OFF
- Repeat

### LED Patterns

- **Solid ON**: GPS fix valid
- **Slow blink (1s)**: GPS searching
- **Fast blink (100ms)**: Sending data
- **3 quick blinks**: Send successful
- **Long blink (1s)**: Send failed

## Compilation

### For Arduino IDE

1. Install ESP32 board support:
   - Add URL: `https://dl.espressif.com/dl/package_esp32_index.json`
   - Install "ESP32 by Espressif Systems"

2. Install libraries (Hardware Mode only):
   - TinyGPSPlus

3. Select board: "ESP32 Dev Module"

4. Set mode in `config.h`:
   ```cpp
   #define SIMULATION_MODE  // or HARDWARE_MODE
   ```

5. Update configuration (endpoint, credentials, geofence)

6. Compile and upload

### For PlatformIO

```ini
[env:esp32dev]
platform = espressif32
board = esp32dev
framework = arduino
lib_deps = 
    mikalhart/TinyGPSPlus@^1.0.3
```

## Testing in Wokwi

### Setup

1. Upload firmware files ke Wokwi project
2. Use `diagram.json` configuration
3. Ensure `SIMULATION_MODE` is defined
4. Update `API_ENDPOINT` dengan public URL atau ngrok

### Simulated GPS Path

Firmware akan cycle melalui 5 posisi:
1. Inside (-7.797000, 110.370400)
2. Inside (-7.797100, 110.370600)
3. Outside (-7.797500, 110.370700) → Buzzer active
4. Outside (-7.797600, 110.371000) → Buzzer active
5. Inside (-7.796900, 110.370300) → Buzzer off

Interval: 10 detik per posisi

### Testing Checklist

- [ ] LED blinks saat startup (3x)
- [ ] WiFi connects successfully
- [ ] GPS simulation starts
- [ ] Position updates every 10 seconds
- [ ] Buzzer activates saat OUTSIDE
- [ ] LED solid saat GPS valid
- [ ] SOS button toggle works
- [ ] Data sends every 30 seconds
- [ ] JSON payload correct format
- [ ] API receives data

### Expected Serial Output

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
[WiFi] Connected! IP: 192.168.1.100
[INIT] Transport initialized successfully
========================================
System Ready!
========================================
[GPS] Simulated position updated: -7.797000, 110.370400
[Geofence] Status changed to: INSIDE
[SEND] Preparing to send location data...
[SEND] Position: -7.797000, 110.370400
[SEND] Geofence: INSIDE
[SEND] SOS: INACTIVE
[SEND] Payload: {"record_uuid":"GPS001-...","device_id":"GPS001",...}
[HTTP] Sending POST request...
[HTTP] Response code: 201
[SEND] ✓ Data sent successfully
```

## Hardware Deployment

### Requirements

- ESP32 DevKit V1
- GPS NEO-6M module
- SIM800L V2 module
- Active buzzer (5V)
- LED + 220Ω resistor
- Push button
- Power supply (5V 3A)
- SIM card (Indosat dengan GPRS aktif)

### Wiring

Follow GPIO pin mapping table above.

**Important**: 
- SIM800L memerlukan power supply terpisah (tidak dari ESP32)
- Pasang kapasitor 1000-2200µF di SIM800L power supply
- Ground harus common untuk semua module

### Configuration

1. Set mode ke `HARDWARE_MODE` di `config.h`
2. Update `API_ENDPOINT` dengan public URL
3. Verify APN settings untuk Indosat
4. Test GPS outdoor untuk fix
5. Test SIM800L connection
6. Upload firmware

### Troubleshooting Hardware

**GPS tidak dapat fix**:
- Pastikan outdoor dengan clear sky view
- Check wiring GPS TX/RX
- Monitor serial output untuk NMEA sentences

**SIM800L tidak connect**:
- Check power supply (4.0V, capable 2A burst)
- Verify SIM card terdaftar dan GPRS aktif
- Check signal quality: `AT+CSQ`
- Verify APN configuration

**Buzzer tidak bunyi**:
- Check wiring buzzer
- Verify buzzer type (active buzzer)
- Test dengan digitalWrite langsung

## API Integration

### Endpoint

```
POST /api/locations
Content-Type: application/json
```

### Payload Format

```json
{
  "record_uuid": "GPS001-1732896000-1",
  "device_id": "GPS001",
  "device_token": "SECRET_TOKEN_GPS001",
  "latitude": -7.797075,
  "longitude": 110.370550,
  "geofence_status": "INSIDE",
  "sos": false,
  "recorded_at": "2026-11-29T10:00:00Z"
}
```

### Expected Response

Success (201):
```json
{
  "message": "Location recorded successfully",
  "id": 1
}
```

Duplicate (200):
```json
{
  "message": "Location already recorded",
  "id": 1
}
```

Error (401):
```json
{
  "error": "Invalid device credentials"
}
```

## Advanced Features

### Offline Queue (Hardware Mode)

**Status**: Not implemented yet (placeholder in code)

Future implementation akan menggunakan LittleFS:
- Store failed records saat offline
- Retry saat connection restored
- FIFO queue dengan max 100 records
- Automatic cleanup setelah successful send

### Configuration via API

**Status**: Not implemented yet

Future feature untuk remote configuration:
- Update geofence polygon
- Change send interval
- Update API endpoint
- OTA firmware updates

## Performance

### Memory Usage

- Flash: ~300KB (dengan WiFi stack)
- RAM: ~50KB (peak)
- Stack: ~8KB per task

### Power Consumption

- Active (GPS + WiFi): ~200mA
- Active (GPS + SIM800L): ~150mA + burst 2A
- Sleep mode: Not implemented

### Timing

- GPS read: 1 second interval
- Position record: 5 seconds
- Send interval: 30 seconds (configurable)
- Retry interval: 10 seconds

## Security Notes

- Device token dikirim plain text dalam JSON
- Consider TLS/HTTPS untuk production
- Token sebaiknya encrypted di storage
- Implement rate limiting di device
- Add signature/checksum untuk data integrity

## License

Part of GPS Tracker IoT project.

## Support

Lihat dokumentasi utama: `../Dokumen_Proyek_GPS_Tracker_IoT.md`
