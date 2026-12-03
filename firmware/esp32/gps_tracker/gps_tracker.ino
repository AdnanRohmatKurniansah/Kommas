/*
 * GPS Tracker IoT - Main Firmware
 * 
 * ESP32-based GPS tracker with geofencing, SOS, and offline queue
 * Supports both simulati on (Wokwi) and hardware modes
 */

#include "config.h"
#include "gps_handler.h"
#include "geofence.h"
#include "transport.h"

// ============================================================
// GLOBAL OBJECTS
// ============================================================
GPSHandler gpsHandler;
Geofence geofence;

#ifdef USE_WIFI_TRANSPORT
  WiFiTransport* transport;
#endif

#ifdef USE_SIM800L_TRANSPORT
  SIM800LTransport* transport;
#endif

// ============================================================
// STATE VARIABLES
// ============================================================
bool sosActive = false;
bool lastSosButtonState = HIGH;
unsigned long lastSosDebounce = 0;

unsigned long lastLocationRecord = 0;
unsigned long lastSendTime = 0;
unsigned long lastGeofenceSync = 0;
unsigned long lastBuzzerToggle = 0;
bool buzzerState = false;

uint32_t recordCounter = 0;

// ============================================================
// FUNCTION DECLARATIONS
// ============================================================
void setupPins();
void updateSOS();
void updateBuzzer();
void updateLED();
String buildJSONPayload(GPSData gpsData, GeofenceStatus status, bool sos);
void sendLocationData();
void syncGeofenceFromServer();

// ============================================================
// SETUP
// ============================================================
void setup() {
  Serial.begin(SERIAL_BAUD_RATE);
  delay(1000);
  
  DEBUG_PRINTLN("========================================");
  DEBUG_PRINTLN("GPS Tracker IoT - Starting...");
  DEBUG_PRINTLN("========================================");
  
  #ifdef SIMULATION_MODE
    DEBUG_PRINTLN("[MODE] SIMULATION_MODE");
  #endif
  
  #ifdef HARDWARE_MODE
    DEBUG_PRINTLN("[MODE] HARDWARE_MODE");
  #endif
  
  // Setup GPIO pins
  setupPins();
  
  // Initialize GPS handler
  DEBUG_PRINTLN("[INIT] GPS Handler...");
  gpsHandler.begin();
  
  // Initialize geofence
  DEBUG_PRINTLN("[INIT] Geofence...");
  geofence.begin();
  
  // Initialize transport
  DEBUG_PRINTLN("[INIT] Transport...");
  #ifdef USE_WIFI_TRANSPORT
    transport = new WiFiTransport();
  #endif
  
  #ifdef USE_SIM800L_TRANSPORT
    transport = new SIM800LTransport();
  #endif
  
  if (transport->begin()) {
    DEBUG_PRINTLN("[INIT] Transport initialized successfully");
    syncGeofenceFromServer();
  } else {
    DEBUG_PRINTLN("[INIT] Transport initialization failed - will retry");
  }
  
  // Initial LED blink to show system is ready
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(200);
    digitalWrite(LED_PIN, LOW);
    delay(200);
  }
  
  DEBUG_PRINTLN("========================================");
  DEBUG_PRINTLN("System Ready!");
  DEBUG_PRINTLN("========================================");
}

// ============================================================
// MAIN LOOP
// ============================================================
void loop() {
  unsigned long now = millis();
  
  // 1. Update GPS data
  gpsHandler.update();

  // 1b. Periodically sync active geofence polygon from web server
  if (now - lastGeofenceSync >= GEOFENCE_SYNC_INTERVAL) {
    lastGeofenceSync = now;
    syncGeofenceFromServer();
  }
  
  // 2. Check SOS button
  updateSOS();
  
  // 3. Get current GPS data
  GPSData gpsData = gpsHandler.getData();
  
  // 4. Check geofence status
  GeofenceStatus geofenceStatus = UNKNOWN;
  if (gpsData.isValid) {
    geofenceStatus = geofence.checkPosition(gpsData.latitude, gpsData.longitude);
  }
  
  // 5. Update buzzer (alarm when OUTSIDE)
  updateBuzzer();
  
  // 6. Update LED indicator
  updateLED();
  
  // 7. Send location data periodically
  if (now - lastSendTime >= SEND_INTERVAL) {
    lastSendTime = now;
    sendLocationData();
  }
  
  // 8. Send immediate update when SOS is activated
  static bool lastSosActive = false;
  if (sosActive && !lastSosActive) {
    DEBUG_PRINTLN("[SOS] Triggered! Sending immediate update...");
    sendLocationData();
  }
  lastSosActive = sosActive;
  
  // Small delay to prevent CPU hogging
  delay(10);
}

// ============================================================
// PIN SETUP
// ============================================================
void setupPins() {
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  pinMode(SOS_BUTTON_PIN, INPUT_PULLUP);
  
  digitalWrite(BUZZER_PIN, LOW);
  digitalWrite(LED_PIN, LOW);
  
  DEBUG_PRINTLN("[GPIO] Pins configured");
}

// ============================================================
// SOS BUTTON HANDLER
// ============================================================
void updateSOS() {
  unsigned long now = millis();
  bool buttonState = digitalRead(SOS_BUTTON_PIN);
  
  // Button is active LOW (pressed = LOW)
  if (buttonState != lastSosButtonState) {
    lastSosDebounce = now;
  }
  
  if ((now - lastSosDebounce) > SOS_DEBOUNCE_MS) {
    if (buttonState == LOW && lastSosButtonState == HIGH) {
      // Button pressed
      sosActive = !sosActive;
      
      DEBUG_PRINT("[SOS] Button pressed - Status: ");
      DEBUG_PRINTLN(sosActive ? "ACTIVE" : "INACTIVE");
      
      // Visual feedback
      for (int i = 0; i < 2; i++) {
        digitalWrite(LED_PIN, HIGH);
        delay(100);
        digitalWrite(LED_PIN, LOW);
        delay(100);
      }
    }
  }
  
  lastSosButtonState = buttonState;
}

// ============================================================
// BUZZER CONTROL
// ============================================================
void updateBuzzer() {
  unsigned long now = millis();
  GeofenceStatus status = geofence.getStatus();
  
  if (status == OUTSIDE) {
    // Buzzer pattern: ON/OFF
    if (now - lastBuzzerToggle >= (buzzerState ? BUZZER_PATTERN_ON : BUZZER_PATTERN_OFF)) {
      buzzerState = !buzzerState;
      digitalWrite(BUZZER_PIN, buzzerState ? HIGH : LOW);
      lastBuzzerToggle = now;
    }
  } else {
    // Turn off buzzer when inside or unknown
    digitalWrite(BUZZER_PIN, LOW);
    buzzerState = false;
  }
}

// ============================================================
// LED INDICATOR
// ============================================================
void updateLED() {
  GPSData gpsData = gpsHandler.getData();
  
  // LED patterns:
  // - Solid ON: GPS has valid fix
  // - Slow blink: GPS searching
  // - Fast blink: Sending data
  
  static unsigned long lastLEDBlink = 0;
  static bool ledBlinkState = false;
  unsigned long now = millis();
  
  if (gpsData.isValid) {
    // Solid on when GPS fix is valid
    digitalWrite(LED_PIN, HIGH);
  } else {
    // Slow blink when searching for GPS
    if (now - lastLEDBlink >= 1000) {
      ledBlinkState = !ledBlinkState;
      digitalWrite(LED_PIN, ledBlinkState ? HIGH : LOW);
      lastLEDBlink = now;
    }
  }
}

// ============================================================
// JSON PAYLOAD BUILDER
// ============================================================
String buildJSONPayload(GPSData gpsData, GeofenceStatus status, bool sos) {
  // Generate unique record UUID
  recordCounter++;
  String recordUUID = String(DEVICE_ID) + "-" + String(gpsData.timestamp) + "-" + String(recordCounter);
  
  // Get formatted timestamp
  String timestamp = gpsHandler.getFormattedTime();
  
  // Build JSON manually (ArduinoJson library not included for simplicity)
  String json = "{";
  json += "\"record_uuid\":\"" + recordUUID + "\",";
  json += "\"device_id\":\"" + String(DEVICE_ID) + "\",";
  json += "\"device_token\":\"" + String(DEVICE_TOKEN) + "\",";
  json += "\"latitude\":" + String(gpsData.latitude, 6) + ",";
  json += "\"longitude\":" + String(gpsData.longitude, 6) + ",";
  json += "\"geofence_status\":\"" + geofence.getStatusString() + "\",";
  json += "\"sos\":" + String(sos ? "true" : "false") + ",";
  json += "\"recorded_at\":\"" + timestamp + "\"";
  json += "}";
  
  return json;
}

// ============================================================
// SEND LOCATION DATA
// ============================================================
void sendLocationData() {
  GPSData gpsData = gpsHandler.getData();
  
  if (!gpsData.isValid) {
    DEBUG_PRINTLN("[SEND] GPS data not valid, skipping send");
    return;
  }
  
  GeofenceStatus geofenceStatus = geofence.getStatus();
  
  DEBUG_PRINTLN("[SEND] Preparing to send location data...");
  DEBUG_PRINT("[SEND] Position: ");
  DEBUG_PRINT(gpsData.latitude, 6);
  DEBUG_PRINT(", ");
  DEBUG_PRINTLN(gpsData.longitude, 6);
  DEBUG_PRINT("[SEND] Geofence: ");
  DEBUG_PRINTLN(geofence.getStatusString());
  DEBUG_PRINT("[SEND] SOS: ");
  DEBUG_PRINTLN(sosActive ? "ACTIVE" : "INACTIVE");
  
  // Build JSON payload
  String jsonPayload = buildJSONPayload(gpsData, geofenceStatus, sosActive);
  
  DEBUG_PRINT("[SEND] Payload: ");
  DEBUG_PRINTLN(jsonPayload);
  
  // Blink LED during send
  digitalWrite(LED_PIN, HIGH);
  
  // Send data
  bool success = transport->sendData(jsonPayload);
  
  if (success) {
    DEBUG_PRINTLN("[SEND] ✓ Data sent successfully");
    
    // Reset SOS after successful send
    if (sosActive) {
      sosActive = false;
      DEBUG_PRINTLN("[SOS] Reset after successful send");
    }
    
    // Success feedback (3 quick blinks)
    for (int i = 0; i < 3; i++) {
      digitalWrite(LED_PIN, LOW);
      delay(50);
      digitalWrite(LED_PIN, HIGH);
      delay(50);
    }
  } else {
    DEBUG_PRINTLN("[SEND] ✗ Failed to send data");
    
    #ifdef HARDWARE_MODE
      // In hardware mode, queue for offline retry
      // TODO: Implement offline queue with LittleFS
      DEBUG_PRINTLN("[QUEUE] Would queue for retry (not implemented yet)");
    #endif
    
    // Failure feedback (long blink)
    digitalWrite(LED_PIN, LOW);
    delay(1000);
  }
  
  digitalWrite(LED_PIN, LOW);
}

// ============================================================
// SYNC GEOFENCE POLYGON FROM WEB SERVER
// ============================================================
void syncGeofenceFromServer() {
  #ifdef USE_WIFI_TRANSPORT
    GeoPoint points[MAX_GEOFENCE_POINTS];
    int count = 0;
    if (transport->fetchActiveGeofence(points, count, MAX_GEOFENCE_POINTS)) {
      geofence.updatePolygon(points, count);
    }
  #endif
}
