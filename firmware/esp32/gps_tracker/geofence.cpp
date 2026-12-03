/*
 * Geofence - Implementation
 * 
 * Ray casting algorithm for point-in-polygon detection
 */

#include "geofence.h"

Geofence::Geofence() {
  currentStatus = UNKNOWN;
  consecutiveReadings = 0;
  activePointCount = 0;
}

void Geofence::begin() {
  activePointCount = min((int)GEOFENCE_POINTS, (int)MAX_GEOFENCE_POINTS);
  for (int i = 0; i < activePointCount; i++) {
    activePolygon[i] = geofencePolygon[i];
  }

  DEBUG_PRINTLN("[Geofence] Initialized");
  DEBUG_PRINT("[Geofence] Polygon points: ");
  DEBUG_PRINTLN(activePointCount);
}

void Geofence::updatePolygon(const GeoPoint points[], int count) {
  if (count < 3) return;
  int copyCount = min(count, (int)MAX_GEOFENCE_POINTS);

  // Check if polygon actually changed
  bool changed = (copyCount != activePointCount);
  if (!changed) {
    for (int i = 0; i < copyCount; i++) {
      if (fabs(activePolygon[i].lat - points[i].lat) > 0.000001 ||
          fabs(activePolygon[i].lon - points[i].lon) > 0.000001) {
        changed = true;
        break;
      }
    }
  }

  if (!changed) return;

  for (int i = 0; i < copyCount; i++) {
    activePolygon[i] = points[i];
  }
  activePointCount = copyCount;
  consecutiveReadings = 0;

  DEBUG_PRINT("[Geofence] Updated polygon from server! Points: ");
  DEBUG_PRINTLN(activePointCount);
}

GeofenceStatus Geofence::checkPosition(double lat, double lon) {
  if ((lat == 0.0 && lon == 0.0) || activePointCount < 3) {
    return UNKNOWN;
  }
  
  bool inside = isPointInPolygon(lat, lon, activePolygon, activePointCount);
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
  int crossings = 0;
  
  for (int i = 0; i < numPoints; i++) {
    int j = (i + 1) % numPoints;
    
    double lat1 = polygon[i].lat;
    double lon1 = polygon[i].lon;
    double lat2 = polygon[j].lat;
    double lon2 = polygon[j].lon;
    
    if ((lat1 > lat) != (lat2 > lat)) {
      double lonIntersection = (lon2 - lon1) * (lat - lat1) / (lat2 - lat1) + lon1;
      if (lon < lonIntersection) {
        crossings++;
      }
    }
  }
  
  return (crossings % 2) == 1;
}
