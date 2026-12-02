/*
 * Geofence - Point-in-Polygon Detection
 * 
 * Implements ray casting algorithm for polygon geofence detection
 */

#ifndef GEOFENCE_H
#define GEOFENCE_H

#include <Arduino.h>
#include "config.h"
#include "gps_handler.h"

class Geofence {
private:
  GeofenceStatus currentStatus;
  int consecutiveReadings;
  const int CONFIRMATION_COUNT = 3; // Require 3 consecutive readings to change status

public:
  Geofence();
  void begin();
  GeofenceStatus checkPosition(double lat, double lon);
  GeofenceStatus getStatus();
  String getStatusString();
  
private:
  bool isPointInPolygon(double lat, double lon, const GeoPoint polygon[], int numPoints);
};

#endif // GEOFENCE_H
