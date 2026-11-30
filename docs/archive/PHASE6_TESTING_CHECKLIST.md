# Phase 6 — Integration Testing Checklist

**Date**: 29 November 2026  
**Tester**: _________________  
**Start Time**: _________________  
**End Time**: _________________

---

## Quick Reference

**Guide**: See `PHASE6_INTEGRATION_GUIDE.md` for detailed instructions

**Prerequisites**:
- [ ] PostgreSQL installed
- [ ] Node.js 18+ installed
- [ ] Project files in `gps-tracker/`
- [ ] Terminal access

---

## Step 1: Database Setup ☐

**Time**: ~5 minutes

- [ ] PostgreSQL started successfully
- [ ] Database `gps_tracker` created
- [ ] Migrations executed (no errors)
- [ ] Seed data loaded (2 inserts)
- [ ] Prisma Studio accessible
- [ ] Verified: 1 device, 1 geofence in DB

**Status**: ☐ Pass / ☐ Fail  
**Notes**: 

---

## Step 2: Backend API Testing ☐

**Time**: ~30 minutes

### API Server
- [ ] Dev server started (`npm run dev`)
- [ ] No startup errors
- [ ] Accessible at http://localhost:3000

### Endpoint Tests

**GET /api/devices**
- [ ] Returns 200 OK
- [ ] Shows 1 device (GPS001)
- **Status**: ☐ Pass / ☐ Fail

**GET /api/dashboard**
- [ ] Returns 200 OK
- [ ] Shows summary statistics
- [ ] totalDevices = 1
- **Status**: ☐ Pass / ☐ Fail

**POST /api/locations** (First Send)
- [ ] Returns 201 Created
- [ ] Response includes message and id
- [ ] Data stored in database
- **Status**: ☐ Pass / ☐ Fail

**POST /api/locations** (Duplicate)
- [ ] Returns 200 OK
- [ ] Message: "Location already recorded"
- [ ] Same ID returned
- [ ] No duplicate in database
- **Status**: ☐ Pass / ☐ Fail

**GET /api/locations**
- [ ] Returns 200 OK
- [ ] Shows stored location(s)
- [ ] Pagination metadata correct
- **Status**: ☐ Pass / ☐ Fail

**GET /api/locations/latest**
- [ ] Returns 200 OK
- [ ] Shows latest location
- [ ] Device info included
- **Status**: ☐ Pass / ☐ Fail

**Overall API Status**: ☐ Pass / ☐ Fail  
**Notes**:

---

## Step 3: Frontend Testing ☐

**Time**: ~15 minutes

### Dashboard Page
- [ ] Loads without errors
- [ ] Sidebar navigation visible
- [ ] 4 stat cards displaying
- [ ] Active navigation highlight working
- **Status**: ☐ Pass / ☐ Fail

### Map Page
- [ ] Leaflet map loads
- [ ] OpenStreetMap tiles visible
- [ ] Geofence polygon displays
- [ ] Stats cards showing
- [ ] No console errors
- **Status**: ☐ Pass / ☐ Fail

### History Page
- [ ] Filter controls visible
- [ ] Device dropdown populated
- [ ] Date pickers working
- [ ] Table displays data
- [ ] Pagination controls visible
- **Status**: ☐ Pass / ☐ Fail

### Devices Page
- [ ] Device cards displaying
- [ ] GPS001 card visible
- [ ] Online/offline status shown
- [ ] Can click to detail
- **Status**: ☐ Pass / ☐ Fail

### Device Detail Page
- [ ] Device info displayed
- [ ] Statistics cards showing
- [ ] Latest position visible
- [ ] Back navigation working
- **Status**: ☐ Pass / ☐ Fail

### Geofence Page
- [ ] JSON editor visible
- [ ] Default polygon loaded
- [ ] Validation working
- [ ] Preview showing
- [ ] Format button working
- **Status**: ☐ Pass / ☐ Fail

**Overall Frontend Status**: ☐ Pass / ☐ Fail  
**Notes**:

---

## Step 4: Wokwi Setup ☐

**Time**: ~15 minutes

### API Endpoint Preparation
- [ ] ngrok/tunnel started
- [ ] HTTPS URL obtained
- [ ] URL accessible from browser
- **Method used**: ☐ ngrok / ☐ Vercel / ☐ localtunnel / ☐ Other: _______

**Endpoint URL**: _________________________________

### Firmware Configuration
- [ ] `config.h` updated with API_ENDPOINT
- [ ] URL format correct (https://)
- [ ] SIMULATION_MODE defined
- [ ] WiFi credentials correct

### Wokwi Upload
- [ ] All 8 firmware files uploaded
- [ ] diagram.json loaded
- [ ] Project saved
- [ ] No compilation errors

**Wokwi Project URL**: _________________________________

**Status**: ☐ Pass / ☐ Fail  
**Notes**:

---

## Step 5: Wokwi Simulation ☐

**Time**: ~20 minutes

### Startup
- [ ] Simulation started successfully
- [ ] Serial monitor opened
- [ ] Initialization messages visible
- [ ] No error messages

### WiFi Connection
- [ ] WiFi connecting message
- [ ] WiFi connected successfully
- [ ] IP address obtained
- [ ] "System Ready!" message

**Serial Output**: ☐ Correct / ☐ Errors  

### First Data Send
- [ ] Waited ~30 seconds
- [ ] GPS position updated
- [ ] Geofence status: INSIDE
- [ ] HTTP POST sent
- [ ] Response code: 201
- [ ] "Data sent successfully" message

**First Send**: ☐ Success / ☐ Failed  
**Response Code**: _______

### LED Behavior
- [ ] 3 blinks at startup
- [ ] Solid ON during operation
- [ ] Blinks during send

**LED Status**: ☐ Correct / ☐ Issue  

### Buzzer Behavior
- [ ] Silent when INSIDE
- [ ] Activates when OUTSIDE (position 3-4)
- [ ] 400ms ON/OFF pattern
- [ ] Stops when back INSIDE

**Buzzer Status**: ☐ Correct / ☐ Issue  

### SOS Button
- [ ] Clicked SOS button
- [ ] LED confirmation blinks (2x)
- [ ] "SOS Button pressed - Status: ACTIVE"
- [ ] Immediate data send
- [ ] SOS flag in payload: true

**SOS Test**: ☐ Pass / ☐ Fail  

### Position Cycling
- [ ] Position 1 (INSIDE) - No buzzer
- [ ] Position 2 (INSIDE) - No buzzer
- [ ] Position 3 (OUTSIDE) - Buzzer ON
- [ ] Position 4 (OUTSIDE) - Buzzer ON
- [ ] Position 5 (INSIDE) - Buzzer OFF

**Cycle Complete**: ☐ Yes / ☐ No  

**Overall Simulation Status**: ☐ Pass / ☐ Fail  
**Notes**:

---

## Step 6: End-to-End Verification ☐

**Time**: ~20 minutes

### Dashboard Updates
- [ ] Refreshed dashboard
- [ ] Total Devices: 1
- [ ] Online Devices: 1
- [ ] Recent activity showing
- [ ] Timestamps recent

**Dashboard**: ☐ Updated / ☐ Not Updated  

### Map Updates
- [ ] Refreshed map
- [ ] Marker appears at GPS position
- [ ] Marker color correct (green/yellow)
- [ ] Popup shows correct data
- [ ] Geofence polygon visible
- [ ] Device list shows GPS001

**Map**: ☐ Updated / ☐ Not Updated  

### History Updates
- [ ] Opened history page
- [ ] All sent locations visible
- [ ] Coordinates correct
- [ ] Geofence status correct
- [ ] Timestamps correct
- [ ] Can filter by device

**History**: ☐ Updated / ☐ Not Updated  

### Complete Data Flow
- [ ] Device sends → API receives → DB stores → UI displays
- [ ] All 5 positions recorded
- [ ] Geofence status changes tracked
- [ ] SOS record visible

**Data Flow**: ☐ Complete / ☐ Broken  

### Position Change Verification
Watch for position cycle (2 minutes):

**Position 1** (INSIDE):
- [ ] Serial: "INSIDE"
- [ ] Map: Green marker
- [ ] No buzzer sound

**Position 3** (OUTSIDE):
- [ ] Serial: "OUTSIDE"
- [ ] Map: Yellow marker
- [ ] Buzzer sound active

**Position 5** (INSIDE):
- [ ] Serial: "INSIDE"
- [ ] Map: Green marker
- [ ] Buzzer stopped

**Cycle Verification**: ☐ Pass / ☐ Fail  

**Overall E2E Status**: ☐ Pass / ☐ Fail  
**Notes**:

---

## Step 7: Performance Testing ☐

**Time**: ~10 minutes

### Database Performance
```bash
# Record count
psql -U postgres -d gps_tracker -c "SELECT COUNT(*) FROM locations;"
```
**Record Count**: _______

**Query Time**: ☐ <100ms / ☐ <500ms / ☐ >500ms

### API Performance
```bash
time curl http://localhost:3000/api/locations
```
**Response Time**: _______ ms

**Performance**: ☐ Good (<500ms) / ☐ Acceptable (<1s) / ☐ Slow (>1s)

### Frontend Performance
**Dashboard Load Time**: _______ ms  
**Map Load Time**: _______ ms  

**Browser Console**:
- [ ] No errors
- [ ] No warnings
- [ ] No memory leaks

### Simulation Stability
**Run Duration**: _______ minutes  
**Total Sends**: _______  
**Failed Sends**: _______  
**Success Rate**: _______% 

- [ ] No crashes
- [ ] Consistent timing
- [ ] No errors in serial

**Stability**: ☐ Stable / ☐ Issues  

**Overall Performance**: ☐ Pass / ☐ Fail  
**Notes**:

---

## Issues Found

| # | Component | Issue | Severity | Status |
|---|-----------|-------|----------|--------|
| 1 |           |       | ☐ Critical / ☐ High / ☐ Medium / ☐ Low | ☐ Fixed / ☐ Open |
| 2 |           |       | ☐ Critical / ☐ High / ☐ Medium / ☐ Low | ☐ Fixed / ☐ Open |
| 3 |           |       | ☐ Critical / ☐ High / ☐ Medium / ☐ Low | ☐ Fixed / ☐ Open |
| 4 |           |       | ☐ Critical / ☐ High / ☐ Medium / ☐ Low | ☐ Fixed / ☐ Open |
| 5 |           |       | ☐ Critical / ☐ High / ☐ Medium / ☐ Low | ☐ Fixed / ☐ Open |

---

## Screenshots Captured

- [ ] Dashboard with data
- [ ] Map with marker
- [ ] History table
- [ ] Device detail
- [ ] Wokwi simulation
- [ ] Serial monitor output
- [ ] API response (Postman/curl)
- [ ] Database (Prisma Studio)

**Screenshot Location**: _________________________________

---

## Summary

### Overall Test Result

**Status**: ☐ PASS / ☐ PASS WITH ISSUES / ☐ FAIL

### Component Status

| Component | Status | Notes |
|-----------|--------|-------|
| Database | ☐ Pass / ☐ Fail | |
| Backend API | ☐ Pass / ☐ Fail | |
| Frontend UI | ☐ Pass / ☐ Fail | |
| Wokwi Simulation | ☐ Pass / ☐ Fail | |
| End-to-End Flow | ☐ Pass / ☐ Fail | |
| Performance | ☐ Pass / ☐ Fail | |

### Statistics

- **Total Tests**: _______
- **Passed**: _______
- **Failed**: _______
- **Success Rate**: _______% 

### Key Metrics

- **API Response Time**: _______ ms
- **Frontend Load Time**: _______ ms
- **Simulation Stability**: _______ %
- **Data Accuracy**: ☐ 100% / ☐ _______% 

### Critical Issues

**Count**: _______

List critical issues that must be fixed:
1. 
2. 
3. 

### Recommendations

☐ Ready for production deployment  
☐ Minor fixes needed  
☐ Major fixes required  
☐ Re-test needed  

**Next Steps**:
1. 
2. 
3. 

---

## Sign-off

**Tester Name**: _________________________________  
**Date**: _________________________________  
**Signature**: _________________________________  

---

## Notes & Observations

Additional notes, observations, or comments:

```









```

---

**Testing Complete!**

For detailed results, create `PHASE6_TEST_RESULTS.md` with findings.
