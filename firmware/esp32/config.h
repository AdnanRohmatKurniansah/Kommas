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
// Uncomment one mode only:
#define SIMULATION_MODE
// #define HARDWARE_MODE

// ============================================================
// GPIO PIN CONFIGURATION
// ============================================================
// GPS Module (NEO-6M)
#define GPS_RX_PIN 16
#define GPS_TX_PIN 17

// SIM800L Module (HARDWARE_MODE only)
#define MODEM_RX_PIN 26
#define MODEM_TX_PIN 27

// Buzzer (Active Buzzer)
#define BUZZER_PIN 25

// LED Indicator
#define LED_PIN 2

// SOS Button (INPUT_PULLUP, active LOW)
#define SOS_BUTTON_PIN 4

// ============================================================
// TIMING CONFIGURATION
// ============================================================
#define GPS_READ_INTERVAL 1000        // 1 second
#define LOCATION_RECORD_INTERVAL 5000 // 5 seconds
#define SEND_INTERVAL 30000           // 30 seconds
#define BUZZER_PATTERN_ON 400         // 400ms ON
#define BUZZER_PATTERN_OFF 400        // 400ms OFF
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
#ifdef SIMULATION_MODE
  // For Wokwi simulation - use public endpoint or ngrok
  // Update this with your actual API endpoint
  #define API_ENDPOINT "http://your-api-endpoint.com/api/locations"
  #define USE_WIFI true
  
  // WiFi credentials for simulation
  #define WIFI_SSID "Wokwi-GUEST"
  #define WIFI_PASSWORD ""
#else
  // For hardware mode - SIM800L GPRS
  #define API_ENDPOINT "http://your-api-endpoint.com/api/locations"
  #define USE_WIFI false
  
  // APN Configuration for Indosat
  #define APN_NAME "indosatgprs"
  #define APN_USER ""
  #define APN_PASS ""
#endif

// ============================================================
// GEOFENCE CONFIGURATION
// ============================================================
// Polygon geofence - RPSLU Budhi Dharma (Yogyakarta)
#define GEOFENCE_POINTS 5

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
  #define DEBUG_PRINT(x) Serial.print(x)
  #define DEBUG_PRINTLN(x) Serial.println(x)
#else
  #define DEBUG_PRINT(x)
  #define DEBUG_PRINTLN(x)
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
