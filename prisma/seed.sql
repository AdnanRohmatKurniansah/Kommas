-- Seed script for GPS Tracker IoT
-- Run with: psql -U postgres -d gps_tracker -f prisma/seed.sql

-- Insert test device
-- Token: SECRET_TOKEN_GPS001
-- Token Hash (bcrypt): $2b$10$ShqwCHZ0feW9fEYjnHBxVOCtBAClwstZxtaoEbZIhikRvbmEgmoCO

INSERT INTO devices (id, "deviceId", "tokenHash", "deviceName", "createdAt", "updatedAt")
VALUES (
  1,
  'GPS001',
  '$2b$10$ShqwCHZ0feW9fEYjnHBxVOCtBAClwstZxtaoEbZIhikRvbmEgmoCO',
  'Test Device 1',
  NOW(),
  NOW()
) ON CONFLICT ("deviceId") DO NOTHING;

-- Insert sample geofence (around Yogyakarta area)
INSERT INTO geofences (id, name, "deviceId", polygon, "isActive", "createdAt", "updatedAt")
VALUES (
  1,
  'Area Aman Yogyakarta',
  'GPS001',
  '[
    {"lat": -7.796850, "lon": 110.370250},
    {"lat": -7.796850, "lon": 110.370850},
    {"lat": -7.797300, "lon": 110.370850},
    {"lat": -7.797300, "lon": 110.370250}
  ]'::jsonb,
  true,
  NOW(),
  NOW()
) ON CONFLICT DO NOTHING;

-- Reset sequence if needed
SELECT setval('devices_id_seq', (SELECT MAX(id) FROM devices));
SELECT setval('geofences_id_seq', (SELECT MAX(id) FROM geofences));
