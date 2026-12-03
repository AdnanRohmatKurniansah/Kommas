/*
 * Geofence - Point-in-Polygon Detection
 * 
 * Implements ray casting algorithm for polygon geofence detection
 * Supports dynamic polygon updates synced from the web server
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
  GeoPoint activePolygon[MAX_GEOFENCE_POINTS];
  int activePointCount;

public:
  Geofence();
  void begin();
  void updatePolygon(const GeoPoint points[], int count);
  GeofenceStatus checkPosition(double lat, double lon);
  GeofenceStatus getStatus();
  String getStatusString();
  
private:
  bool isPointInPolygon(double lat, double lon, const GeoPoint polygon[], int numPoints);
};

#endif // GEOFENCE_H
