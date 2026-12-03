/*
 * GPS Tracker IoT - Configuration
 * 
 * Hardware: ESP32 DevKit V1
 * GPS: NEO-6M
 * Modem: SIM800L V2
 * 
 * Mode: SIMULATION_MODE untuk Wokwi, HARDWARE_MODE untuk deployment
 */

#ifndef CONFIG_H
#define CONFIG_H

// ============================================================
// MODE SELECTION
// ============================================================
// Uncomment one GPS mode only:
// #define SIMULATION_MODE
#define HARDWARE_MODE

// Uncomment one network transport only:
#define USE_WIFI_TRANSPORT
// #define USE_SIM800L_TRANSPORT

// ============================================================
// GPIO PIN CONFIGURATION
// ============================================================
// GPS Module (NEO-6M)
#define GPS_RX_PIN 16
#define GPS_TX_PIN 17

// SIM800L Module (HARDWARE_MODE only)
#define MODEM_RX_PIN 26
#define MODEM_TX_PIN 27

// Buzzer (pin D18 / GPIO 18)
#define BUZZER_PIN 18
// Set false untuk Active Buzzer (pakai digitalWrite HIGH/LOW), true untuk Passive Buzzer (pakai tone)
#define PASSIVE_BUZZER false

// LED Indicator (pin D4 / GPIO 4)
#define LED_PIN 4

// SOS Button (INPUT_PULLUP, active LOW di D19 / GPIO 19 — D2 tidak bisa dipakai karena LED internal menarik ke LOW)
#define SOS_BUTTON_PIN 19

// GPS Accuracy Filter (mencegah koordinat meleset 50-100m)
#define GPS_MIN_SATS 4
#define GPS_MAX_HDOP 4.0

// ============================================================
// TIMING CONFIGURATION
// ============================================================
#define GPS_READ_INTERVAL 1000        // 1 second
#define LOCATION_RECORD_INTERVAL 5000 // 5 seconds
#define SEND_INTERVAL_INSIDE 120000   // 2 menit saat aman di dalam area (hemat data & tetap online)
#define SEND_INTERVAL_OUTSIDE 10000   // 10 detik saat keluar area / SOS (pelacakan rapat)
#define SEND_INTERVAL_UNKNOWN 30000   // 30 detik saat mencari sinyal GPS
#define SEND_INTERVAL SEND_INTERVAL_UNKNOWN // Fallback compatibility
#define BUZZER_PATTERN_ON 400         // 400ms ON (Geofence OUTSIDE)
#define BUZZER_PATTERN_OFF 400        // 400ms OFF (Geofence OUTSIDE)
#define BUZZER_SOS_ON 150             // 150ms ON (SOS cepat)
#define BUZZER_SOS_OFF 150            // 150ms OFF (SOS cepat)
#define RETRY_INTERVAL 10000          // 10 seconds retry
#define SOS_DEBOUNCE_MS 200           // 200ms debounce

// ============================================================
// DEVICE CREDENTIALS
// ============================================================
#define DEVICE_ID "GPS001"
#define DEVICE_TOKEN "SECRET_TOKEN_GPS001"

// ============================================================
// API CONFIGURATION
// ============================================================
#define API_ENDPOINT "https://kommas-app.vercel.app/api/locations"
#define GEOFENCE_API_ENDPOINT "https://kommas-app.vercel.app/api/geofences"
#define GEOFENCE_SYNC_INTERVAL 60000  // Sync geofence polygon from web every 60 seconds

#ifdef USE_WIFI_TRANSPORT
  #define USE_WIFI true

  // Untuk Wokwi gunakan "Wokwi-GUEST" dan password ""
  // Untuk Hardware asli, ganti dengan nama & password WiFi / Hotspot HP Anda
  #define WIFI_SSID "Tsubaki"
  #define WIFI_PASSWORD "12345678"
#else
  #define USE_WIFI false

  // APN Configuration for SIM800L GPRS (Indosat: "indosatgprs", Telkomsel/XL: "internet")
  #define APN_NAME "indosatgprs"
  #define APN_USER ""
  #define APN_PASS ""
#endif

// ============================================================
// GEOFENCE CONFIGURATION
// ============================================================
// Polygon geofence - RPSLU Budhi Dharma (Yogyakarta) [default fallback]
#define GEOFENCE_POINTS 5
#define MAX_GEOFENCE_POINTS 20

struct GeoPoint {
  double lat;
  double lon;
};

const GeoPoint geofencePolygon[GEOFENCE_POINTS] = {
  {-7.827600, 110.391100},
  {-7.827450, 110.391950},
  {-7.827950, 110.392400},
  {-7.828580, 110.392350},
  {-7.828550, 110.391150}
};

// ============================================================
// OFFLINE QUEUE CONFIGURATION (HARDWARE_MODE only)
// ============================================================
#ifdef HARDWARE_MODE
  #define USE_OFFLINE_QUEUE true
  #define MAX_QUEUE_SIZE 100
  #define QUEUE_FILE "/queue.json"
#else
  #define USE_OFFLINE_QUEUE false
#endif

// ============================================================
// SIMULATION CONFIGURATION
// ============================================================
#ifdef SIMULATION_MODE
  // Simulated GPS coordinates for testing
  // Will cycle through these positions
  #define SIM_GPS_POINTS 5
  
  const GeoPoint simulatedPath[SIM_GPS_POINTS] = {
    {-7.828094, 110.391509},  // Inside (RPSLU Budhi Dharma)
    {-7.827800, 110.391600},  // Inside (Kompleks dalam)
    {-7.828800, 110.391500},  // Outside (Keluar ke Jl. Panti Wreda)
    {-7.829000, 110.391800},  // Outside (Di luar area aman)
    {-7.828094, 110.391509}   // Inside (Kembali ke area aman)
  };
  
  // Simulation speed (ms between position updates)
  #define SIM_POSITION_INTERVAL 10000  // 10 seconds
#endif

// ============================================================
// DEBUG CONFIGURATION
// ============================================================
#define SERIAL_BAUD_RATE 115200
#define DEBUG_ENABLED true

#if DEBUG_ENABLED
  #define DEBUG_PRINT(...) Serial.print(__VA_ARGS__)
  #define DEBUG_PRINTLN(...) Serial.println(__VA_ARGS__)
#else
  #define DEBUG_PRINT(...)
  #define DEBUG_PRINTLN(...)
#endif

// ============================================================
// STATUS ENUMS
// ============================================================
enum GeofenceStatus {
  INSIDE,
  OUTSIDE,
  UNKNOWN
};

enum ConnectionStatus {
  DISCONNECTED,
  CONNECTING,
  CONNECTED,
  FAILED
};

#endif // CONFIG_H
