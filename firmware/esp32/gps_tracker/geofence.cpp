/*
 * Geofence - Implementation
 * 
 * Ray casting algorithm for point-in-polygon detection
 */

#include "geofence.h"

Geofence::Geofence() {
  currentStatus = UNKNOWN;
  consecutiveReadings = 0;
}

void Geofence::begin() {
  DEBUG_PRINTLN("[Geofence] Initialized");
  DEBUG_PRINT("[Geofence] Polygon points: ");
  DEBUG_PRINTLN(GEOFENCE_POINTS);
}

GeofenceStatus Geofence::checkPosition(double lat, double lon) {
  if (lat == 0.0 && lon == 0.0) {
    return UNKNOWN;
  }
  
  bool inside = isPointInPolygon(lat, lon, geofencePolygon, GEOFENCE_POINTS);
  GeofenceStatus newStatus = inside ? INSIDE : OUTSIDE;
  
  // Apply hysteresis - require consecutive readings to change status
  if (newStatus != currentStatus) {
    consecutiveReadings++;
    
    if (consecutiveReadings >= CONFIRMATION_COUNT) {
      currentStatus = newStatus;
      consecutiveReadings = 0;
      
      DEBUG_PRINT("[Geofence] Status changed to: ");
      DEBUG_PRINTLN(getStatusString());
    }
  } else {
    consecutiveReadings = 0;
  }
  
  return currentStatus;
}

GeofenceStatus Geofence::getStatus() {
  return currentStatus;
}

String Geofence::getStatusString() {
  switch (currentStatus) {
    case INSIDE: return "INSIDE";
    case OUTSIDE: return "OUTSIDE";
    case UNKNOWN: return "UNKNOWN";
    default: return "UNKNOWN";
  }
}

bool Geofence::isPointInPolygon(double lat, double lon, const GeoPoint polygon[], int numPoints) {
  /*
   * Ray Casting Algorithm
   * 
   * Cast a ray from the point to infinity (horizontally to the right)
   * Count how many times the ray crosses the polygon boundary
   * If odd number of crossings: point is inside
   * If even number of crossings: point is outside
   */
  
  int crossings = 0;
  
  for (int i = 0; i < numPoints; i++) {
    int j = (i + 1) % numPoints;
    
    double lat1 = polygon[i].lat;
    double lon1 = polygon[i].lon;
    double lat2 = polygon[j].lat;
    double lon2 = polygon[j].lon;
    
    // Check if ray crosses this edge
    // Edge must cross the horizontal line at lat
    if ((lat1 > lat) != (lat2 > lat)) {
      // Calculate longitude of intersection
      double lonIntersection = (lon2 - lon1) * (lat - lat1) / (lat2 - lat1) + lon1;
      
      // Ray goes to the right, so only count if intersection is to the right of point
      if (lon < lonIntersection) {
        crossings++;
      }
    }
  }
  
  // Odd number of crossings means inside
  return (crossings % 2) == 1;
}
