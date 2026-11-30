# Phase 7 — Frontend Testing Checklist

**Status**: 🔄 Testing Frontend  
**Time**: 29 November 2026, 17:20 WIB

---

## Frontend Testing Guide

### Prerequisites
- ✅ Backend server running: http://localhost:3000
- ✅ Database connected and seeded
- ✅ API endpoints tested and working
- ✅ Test data available (4 location records)

---

## Test Checklist

### 1. Dashboard Page (`/dashboard`)

#### Visual Elements
- [ ] Page loads without errors
- [ ] Navigation sidebar visible
- [ ] Summary cards displayed (4 cards)
  - [ ] Total Devices count
  - [ ] Online Devices count  
  - [ ] SOS Active count
  - [ ] Outside Geofence count
- [ ] Recent locations table visible
- [ ] Data loads from API

#### Functionality
- [ ] Summary numbers correct (1 device, 1 online, 1 SOS, 0 outside)
- [ ] Recent locations show latest 10 records
- [ ] Table displays: Device ID, Location, Status, SOS, Time
- [ ] SOS badge visible for SOS records
- [ ] Status badges (INSIDE/OUTSIDE) colored correctly
- [ ] Timestamps formatted correctly

#### Expected Data
```
Total Devices: 1
Online Devices: 1
SOS Active: 1
Outside Geofence: 0
Recent Locations: 4 records
```

---

### 2. Devices Page (`/dashboard/devices`)

#### Visual Elements
- [ ] Page loads without errors
- [ ] Device cards displayed
- [ ] GPS001 device visible
- [ ] Device status indicator (Online/Offline)
- [ ] Latest location shown
- [ ] Statistics displayed

#### Functionality
- [ ] Device card shows correct info
  - [ ] Device ID: GPS001
  - [ ] Device Name: GPS Tracker Test
  - [ ] Status: Online (green)
  - [ ] Latest coordinates
  - [ ] Last update timestamp
- [ ] Statistics accurate
  - [ ] Total locations: 4
  - [ ] SOS count: 1
  - [ ] Inside count: 3
  - [ ] Outside count: 1
- [ ] Click device card shows details

---

### 3. Map Page (`/dashboard/map`) ⭐ KEY TEST

#### Visual Elements
- [ ] Page loads without errors
- [ ] Map container visible
- [ ] Leaflet map renders
- [ ] Zoom controls visible
- [ ] Map centered on Yogyakarta

#### Map Elements
- [ ] Device marker visible at latest position
- [ ] Marker icon correct (custom GPS icon)
- [ ] Geofence polygon rendered
- [ ] Polygon fill color visible (blue/transparent)
- [ ] Polygon border visible (solid line)

#### Functionality
- [ ] Map pan/zoom works
- [ ] Click marker shows popup
  - [ ] Device name
  - [ ] Coordinates
  - [ ] Status
  - [ ] Timestamp
- [ ] Marker positioned correctly at:
  - Lat: -7.797075
  - Lon: 110.370550
- [ ] Geofence polygon covers correct area
- [ ] Attribution visible (OpenStreetMap)

#### Expected Map View
```
Center: -7.797075, 110.370550 (Yogyakarta)
Zoom: 15
Markers: 1 (GPS001)
Geofences: 1 (Area Aman Yogyakarta)
```

---

### 4. Locations Page (`/dashboard/locations`)

#### Visual Elements
- [ ] Page loads without errors
- [ ] Table with all locations
- [ ] Pagination controls
- [ ] Filter options (if implemented)

#### Table Columns
- [ ] ID
- [ ] UUID
- [ ] Device ID
- [ ] Coordinates (Lat, Lon)
- [ ] Geofence Status
- [ ] SOS Status
- [ ] Recorded At
- [ ] Received At

#### Functionality
- [ ] All 4 records displayed
- [ ] Records sorted by time (newest first)
- [ ] SOS record highlighted/badged
- [ ] Status badges colored
- [ ] Coordinates formatted correctly
- [ ] Timestamps human-readable
- [ ] Pagination works (if >20 records)

#### Expected Records
```
Record 1: INSIDE, no SOS, oldest
Record 2: INSIDE, no SOS
Record 3: OUTSIDE, no SOS
Record 4: INSIDE, WITH SOS, newest
```

---

### 5. Geofences Page (`/dashboard/geofences`)

#### Visual Elements
- [ ] Page loads without errors
- [ ] Geofence list/cards displayed
- [ ] Area Aman Yogyakarta visible

#### Geofence Info
- [ ] Name: Area Aman Yogyakarta
- [ ] Device: GPS001
- [ ] Status: Active
- [ ] Polygon points count: 4
- [ ] Created/Updated timestamps

#### Functionality
- [ ] Active/Inactive toggle works (if implemented)
- [ ] View details button/link works
- [ ] Polygon coordinates visible
- [ ] Can view on map (if implemented)

---

### 6. Navigation & Layout

#### Sidebar
- [ ] Logo/Title visible
- [ ] Navigation links work:
  - [ ] Dashboard
  - [ ] Devices
  - [ ] Map
  - [ ] Locations
  - [ ] Geofences
- [ ] Active link highlighted
- [ ] Icons displayed correctly

#### Responsive Design
- [ ] Desktop view (>1024px): Sidebar + content
- [ ] Tablet view (768-1024px): Collapsible sidebar
- [ ] Mobile view (<768px): Bottom nav or hamburger menu

#### Theme & Styling
- [ ] Colors consistent
- [ ] Fonts readable
- [ ] Spacing appropriate
- [ ] Dark/Light mode works (if implemented)

---

### 7. Error Handling

#### Test Scenarios
- [ ] API error handling (stop backend, check UI)
- [ ] Loading states visible
- [ ] Empty states handled (no data)
- [ ] 404 page for invalid routes
- [ ] Network error messages

---

### 8. Performance

#### Metrics to Check
- [ ] Initial page load < 2 seconds
- [ ] Navigation between pages smooth
- [ ] No console errors
- [ ] No console warnings (critical)
- [ ] Map renders within 1 second

#### Developer Console
- [ ] Check Network tab: All API calls succeed
- [ ] Check Console: No red errors
- [ ] Check Elements: Proper HTML structure

---

## Browser Testing

### Chrome/Chromium DevTools
```bash
# Open DevTools: F12 or Ctrl+Shift+I

1. Console Tab: Check for errors
2. Network Tab: Check API calls
3. Elements Tab: Inspect DOM
4. Performance Tab: Check load times
```

### Test Commands
```bash
# In Browser Console:
console.log(window.location.href)
console.log(document.title)

# Check if Leaflet is loaded (on map page):
console.log(typeof L !== 'undefined' ? 'Leaflet loaded' : 'Not loaded')
```

---

## Manual Test Flow

### Complete User Journey (5 minutes)

1. **Start**: Open http://localhost:3000/dashboard
2. **Dashboard**: Review summary cards, check recent locations
3. **Devices**: Click Devices in sidebar, view GPS001 details
4. **Map**: Click Map, verify marker and geofence visible
5. **Locations**: Click Locations, review all 4 records
6. **Geofences**: Click Geofences, check Area Aman Yogyakarta
7. **Return**: Navigate back to Dashboard

---

## Success Criteria

### ✅ All Tests Pass If:
- All pages load without errors
- All API calls return 200 OK
- Map renders with marker and geofence
- Data displays correctly on all pages
- Navigation works smoothly
- No console errors
- Responsive on different screen sizes

### ⚠️ Common Issues to Check:
- Leaflet CSS not loading (map looks broken)
- API CORS errors (should not happen with same origin)
- Missing environment variables
- Incorrect data types from API
- Map container height zero (map not visible)

---

## Screenshots to Capture

1. Dashboard with summary cards
2. Devices page showing GPS001
3. Map with marker and geofence
4. Locations table with all records
5. Geofences list

---

## Next Steps After Frontend Testing

1. ✅ Document any issues found
2. ✅ Fix critical bugs
3. ✅ Test ESP32 firmware in Wokwi
4. ✅ Create final demo video/screenshots
5. ✅ Update documentation with results

---

**Browser URLs Ready**:
- 🏠 Dashboard: http://localhost:3000/dashboard
- 📱 Devices: http://localhost:3000/dashboard/devices  
- 🗺️ Map: http://localhost:3000/dashboard/map
- 📍 Locations: http://localhost:3000/dashboard/locations
- 🔷 Geofences: http://localhost:3000/dashboard/geofences

**Status**: Ready for manual testing! 🚀

---

**Created**: 29 November 2026, 17:20 WIB
