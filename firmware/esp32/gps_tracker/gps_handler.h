/*
 * GPS Handler - GPS NEO-6M Interface
 * 
 * Handles GPS data reading and parsing for both simulation and hardware modes
 */

#ifndef GPS_HANDLER_H
#define GPS_HANDLER_H

#include <Arduino.h>
#include "config.h"

#ifdef HARDWARE_MODE
  #include <TinyGPSPlus.h>
#endif

struct GPSData {
  double latitude;
  double longitude;
  bool isValid;
  uint32_t timestamp;  // Unix timestamp
  uint8_t satellites;
  double hdop;
};

class GPSHandler {
private:
  #ifdef HARDWARE_MODE
    TinyGPSPlus gps;
    HardwareSerial gpsSerial;
  #endif
  
  #ifdef SIMULATION_MODE
    int currentSimPosition;
    unsigned long lastSimUpdate;
  #endif
  
  GPSData currentData;
  unsigned long lastReadTime;

public:
  GPSHandler();
  void begin();
  void update();
  GPSData getData();
  bool hasValidFix();
  String getFormattedTime();
  
private:
  void updateSimulation();
  void updateHardware();
  uint32_t getCurrentTimestamp();
};

#endif // GPS_HANDLER_H
