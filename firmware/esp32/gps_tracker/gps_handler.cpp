/*
 * GPS Handler - Implementation
 */

#include "gps_handler.h"

GPSHandler::GPSHandler() 
  : lastReadTime(0)
  #ifdef SIMULATION_MODE
    , currentSimPosition(0)
    , lastSimUpdate(0)
  #endif
  #ifdef HARDWARE_MODE
    , gpsSerial(1) // Hardware serial 1
  #endif
{
  currentData.isValid = false;
  currentData.latitude = 0.0;
  currentData.longitude = 0.0;
  currentData.timestamp = 0;
  currentData.satellites = 0;
  currentData.hdop = 0.0;
}

void GPSHandler::begin() {
  #ifdef HARDWARE_MODE
    gpsSerial.begin(9600, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);
    DEBUG_PRINTLN("[GPS] Hardware mode initialized");
  #endif
  
  #ifdef SIMULATION_MODE
    DEBUG_PRINTLN("[GPS] Simulation mode initialized");
    // Start with first simulated position
    currentData.latitude = simulatedPath[0].lat;
    currentData.longitude = simulatedPath[0].lon;
    currentData.isValid = true;
    currentData.satellites = 8;
    currentData.hdop = 1.2;
    currentData.timestamp = getCurrentTimestamp();
  #endif
}

void GPSHandler::update() {
  unsigned long now = millis();
  
  if (now - lastReadTime < GPS_READ_INTERVAL) {
    return;
  }
  
  lastReadTime = now;
  
  #ifdef SIMULATION_MODE
    updateSimulation();
  #endif
  
  #ifdef HARDWARE_MODE
    updateHardware();
  #endif
}

#ifdef SIMULATION_MODE
void GPSHandler::updateSimulation() {
  unsigned long now = millis();
  
  // Update position based on simulation interval
  if (now - lastSimUpdate >= SIM_POSITION_INTERVAL) {
    lastSimUpdate = now;
    
    // Move to next position in path
    currentSimPosition = (currentSimPosition + 1) % SIM_GPS_POINTS;
    
    currentData.latitude = simulatedPath[currentSimPosition].lat;
    currentData.longitude = simulatedPath[currentSimPosition].lon;
    currentData.isValid = true;
    currentData.satellites = 8;
    currentData.hdop = 1.2;
    currentData.timestamp = getCurrentTimestamp();
    
    DEBUG_PRINT("[GPS] Simulated position updated: ");
    DEBUG_PRINT(currentData.latitude, 6);
    DEBUG_PRINT(", ");
    DEBUG_PRINTLN(currentData.longitude, 6);
  }
}
#endif

#ifdef HARDWARE_MODE
void GPSHandler::updateHardware() {
  // Read data from GPS module
  while (gpsSerial.available() > 0) {
    char c = gpsSerial.read();
    gps.encode(c);
  }
  
  // Update current data if GPS has valid location and good accuracy
  if (gps.location.isValid() && gps.location.isUpdated()) {
    uint8_t sats = gps.satellites.isValid() ? gps.satellites.value() : 0;
    double hdop = gps.hdop.isValid() ? gps.hdop.hdop() : 99.9;

    // Filter out poor 2D/high-HDOP fixes that cause 50-150m drift
    if (sats < GPS_MIN_SATS || hdop > GPS_MAX_HDOP) {
      static unsigned long lastFilterPrint = 0;
      if (millis() - lastFilterPrint >= 5000) {
        lastFilterPrint = millis();
        DEBUG_PRINT("[GPS] Low accuracy fix ignored | Sats: ");
        DEBUG_PRINT(sats);
        DEBUG_PRINT(" (min ");
        DEBUG_PRINT(GPS_MIN_SATS);
        DEBUG_PRINT(") | HDOP: ");
        DEBUG_PRINT(hdop, 1);
        DEBUG_PRINT(" (max ");
        DEBUG_PRINT(GPS_MAX_HDOP, 1);
        DEBUG_PRINTLN(")");
      }
      return;
    }

    // 5-sample moving average smoothing to reduce jitter
    static double latBuf[5] = {0};
    static double lonBuf[5] = {0};
    static int bufCount = 0;
    static int bufIdx = 0;

    latBuf[bufIdx] = gps.location.lat();
    lonBuf[bufIdx] = gps.location.lng();
    bufIdx = (bufIdx + 1) % 5;
    if (bufCount < 5) bufCount++;

    double sumLat = 0, sumLon = 0;
    for (int i = 0; i < bufCount; i++) {
      sumLat += latBuf[i];
      sumLon += lonBuf[i];
    }

    currentData.latitude = sumLat / bufCount;
    currentData.longitude = sumLon / bufCount;
    currentData.isValid = true;
    currentData.satellites = sats;
    currentData.hdop = hdop;
    
    // Get timestamp from GPS if available
    if (gps.date.isValid() && gps.time.isValid()) {
      // Calculate Unix timestamp from GPS date/time
      // This is a simplified version
      currentData.timestamp = getCurrentTimestamp();
    } else {
      currentData.timestamp = getCurrentTimestamp();
    }
    
    DEBUG_PRINT("[GPS] Position updated: ");
    DEBUG_PRINT(currentData.latitude, 6);
    DEBUG_PRINT(", ");
    DEBUG_PRINT(currentData.longitude, 6);
    DEBUG_PRINT(" | Sats: ");
    DEBUG_PRINT(currentData.satellites);
    DEBUG_PRINT(" | HDOP: ");
    DEBUG_PRINTLN(currentData.hdop, 1);
  } else if (gps.charsProcessed() < 10) {
    // No GPS data received
    DEBUG_PRINTLN("[GPS] No data from GPS module (check TX/RX & VCC/GND)");
  } else {
    static unsigned long lastWaitPrint = 0;
    if (millis() - lastWaitPrint >= 5000) {
      lastWaitPrint = millis();
      DEBUG_PRINT("[GPS] Searching satellites... Chars: ");
      DEBUG_PRINT(gps.charsProcessed());
      DEBUG_PRINT(" | Sats: ");
      DEBUG_PRINTLN(gps.satellites.value());
    }
  }
}
#endif

GPSData GPSHandler::getData() {
  return currentData;
}

bool GPSHandler::hasValidFix() {
  return currentData.isValid;
}

uint32_t GPSHandler::getCurrentTimestamp() {
  // Return Unix timestamp
  // For simulation, use millis-based timestamp
  // For hardware, should use RTC or NTP time
  return millis() / 1000 + 1732896000; // Base timestamp (2026-11-29)
}

String GPSHandler::getFormattedTime() {
  // Format: YYYY-MM-DDTHH:MM:SSZ
  #ifdef HARDWARE_MODE
    if (gps.date.isValid() && gps.time.isValid() && gps.date.year() >= 2024) {
      char buffer[25];
      sprintf(buffer, "%04d-%02d-%02dT%02d:%02d:%02dZ",
              gps.date.year(),
              gps.date.month(),
              gps.date.day(),
              gps.time.hour(),
              gps.time.minute(),
              gps.time.second());
      return String(buffer);
    }
  #endif

  uint32_t ts = currentData.timestamp;
  
  // Fallback timestamp components
  int year = 2026;
  int month = 12;
  int day = 2;
  int hour = (ts / 3600) % 24;
  int minute = (ts / 60) % 60;
  int second = ts % 60;
  
  char buffer[25];
  sprintf(buffer, "%04d-%02d-%02dT%02d:%02d:%02dZ", 
          year, month, day, hour, minute, second);
  
  return String(buffer);
}
