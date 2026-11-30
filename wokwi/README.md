# Wokwi Simulation Guide - GPS Tracker IoT

## Overview

Project Wokwi ini mensimulasikan GPS Tracker ESP32 dengan:
- Simulated GPS coordinates
- WiFi connectivity
- Buzzer alarm
- LED indicators
- SOS button
- Real API integration

## Project Structure

```
wokwi/
├── diagram.json          # Wokwi circuit diagram
├── wokwi.toml           # Wokwi configuration
└── README.md            # This file
```

## Circuit Components

### ESP32 DevKit V1
- Main microcontroller
- Runs firmware from `../firmware/esp32/`

### LED (Green)
- **Pin**: GPIO 2
- **Function**: Status indicator
  - Solid: GPS fix valid
  - Slow blink: Searching GPS
  - Fast blink: Sending data
- **Resistor**: 220Ω

### Buzzer
- **Pin**: GPIO 25
- **Function**: Geofence alarm
- **Pattern**: 400ms ON, 400ms OFF when OUTSIDE
- **Volume**: 0.5 (adjustable in diagram)

### Push Button (Red)
- **Pin**: GPIO 4
- **Function**: SOS toggle
- **Mode**: INPUT_PULLUP (active LOW)
- **Label**: "SOS Button"

## Setup Instructions

### Option 1: Wokwi Web Editor

1. **Create New Project**:
   - Go to https://wokwi.com
   - Create new ESP32 project

2. **Upload Files**:
   - Copy contents dari `diagram.json` ke Wokwi diagram
   - Copy firmware files:
     - `gps_tracker.ino`
     - `config.h`
     - `gps_handler.h` & `gps_handler.cpp`
     - `geofence.h` & `geofence.cpp`
     - `transport.h` & `transport.cpp`

3. **Configure API Endpoint**:
   Edit `config.h`:
   ```cpp
   #define API_ENDPOINT "https://your-api-url.com/api/locations"
   ```

4. **Run Simulation**:
   - Click green "Start Simulation" button
   - Open Serial Monitor
   - Watch output

### Option 2: Wokwi CLI (Advanced)

```bash
# Install Wokwi CLI
npm install -g wokwi-cli

# Navigate to project
cd gps-tracker/wokwi

# Run simulation
wokwi-cli simulate
```

## Configuration

### WiFi Settings

Default for Wokwi:
```cpp
#define WIFI_SSID "Wokwi-GUEST"
#define WIFI_PASSWORD ""
```

Wokwi provides automatic WiFi connection in simulation.

### API Endpoint Options

**Option A: Deploy to Production**
```cpp
#define API_ENDPOINT "https://your-app.vercel.app/api/locations"
```

**Option B: Use ngrok**
```bash
# Terminal 1: Run Next.js
cd gps-tracker
npm run dev

# Terminal 2: Expose dengan ngrok
ngrok http 3000
# Copy HTTPS URL

# Update config.h
#define API_ENDPOINT "https://xxxx-xx-xx-xx-xx.ngrok.io/api/locations"
```

**Option C: Use localtunnel**
```bash
npx localtunnel --port 3000
# Copy URL dan update config.h
```

### Simulated GPS Path

Firmware cycles through 5 positions setiap 10 detik:

| Step | Latitude | Longitude | Status |
|------|----------|-----------|--------|
| 1 | -7.797000 | 110.370400 | INSIDE |
| 2 | -7.797100 | 110.370600 | INSIDE |
| 3 | -7.797500 | 110.370700 | OUTSIDE ⚠️ |
| 4 | -7.797600 | 110.371000 | OUTSIDE ⚠️ |
| 5 | -7.796900 | 110.370300 | INSIDE |

Buzzer akan aktif pada step 3 dan 4.

## Testing Scenarios

### Test 1: Basic Operation

1. Start simulation
2. Wait for WiFi connection
3. Observe serial output:
   - GPS initialized
   - WiFi connected
   - First position sent
4. Verify LED is solid (GPS fix)

**Expected**: No errors, WiFi connects, first send succeeds

### Test 2: Geofence Detection

1. Watch serial monitor
2. Wait 10 seconds untuk position update
3. Observe status changes:
   - INSIDE → no buzzer
   - OUTSIDE → buzzer active
4. Listen for buzzer pattern

**Expected**: Buzzer sounds when OUTSIDE (positions 3-4)

### Test 3: SOS Button

1. Click SOS button di Wokwi
2. Observe serial: `[SOS] Button pressed - Status: ACTIVE`
3. Watch LED blink 2x (confirmation)
4. Wait for immediate send
5. Verify API receives SOS flag

**Expected**: Immediate data send dengan `sos: true`

### Test 4: API Integration

1. Ensure database is setup
2. Start simulation
3. Wait 30 seconds for first send
4. Check API logs untuk POST request
5. Check database untuk new record
6. Verify website dashboard updates

**Expected**: Data appears in database dan dashboard

### Test 5: Continuous Operation

1. Run simulation for 5 minutes
2. Monitor sends every 30 seconds
3. Watch position cycle through 5 points
4. Verify buzzer on/off correctly
5. Check all records in database

**Expected**: 10 records sent, geofence working, no crashes

## Serial Monitor Output

### Successful Startup

```
========================================
GPS Tracker IoT - Starting...
========================================
[MODE] SIMULATION_MODE
[GPIO] Pins configured
[INIT] GPS Handler...
[GPS] Simulation mode initialized
[INIT] Geofence...
[Geofence] Initialized
[Geofence] Polygon points: 4
[INIT] Transport...
[WiFi] Initializing...
[WiFi] Connecting to: Wokwi-GUEST
..........
[WiFi] Connected! IP: 192.168.1.100
[INIT] Transport initialized successfully
========================================
System Ready!
========================================
```

### Normal Operation

```
[GPS] Simulated position updated: -7.797000, 110.370400
[Geofence] Status changed to: INSIDE
[SEND] Preparing to send location data...
[SEND] Position: -7.797000, 110.370400
[SEND] Geofence: INSIDE
[SEND] SOS: INACTIVE
[SEND] Payload: {"record_uuid":"GPS001-1732896030-1",...}
[HTTP] Sending POST request...
[HTTP] URL: http://your-api-endpoint.com/api/locations
[HTTP] Response code: 201
[HTTP] Response: {"message":"Location recorded successfully","id":1}
[SEND] ✓ Data sent successfully
```

### Position Change to OUTSIDE

```
[GPS] Simulated position updated: -7.797500, 110.370700
[Geofence] Status changed to: OUTSIDE
[SEND] Preparing to send location data...
[SEND] Position: -7.797500, 110.370700
[SEND] Geofence: OUTSIDE
[SEND] SOS: INACTIVE
```

### SOS Trigger

```
[SOS] Button pressed - Status: ACTIVE
[SOS] Triggered! Sending immediate update...
[SEND] Preparing to send location data...
[SEND] SOS: ACTIVE
[HTTP] Response code: 201
[SEND] ✓ Data sent successfully
[SOS] Reset after successful send
```

## Troubleshooting

### WiFi Connection Failed

**Symptoms**: 
```
[WiFi] Connection failed
[INIT] Transport initialization failed - will retry
```

**Solution**: 
- Wokwi automatically provides WiFi
- If fails, restart simulation
- Check Wokwi service status

### API Endpoint Not Reachable

**Symptoms**:
```
[HTTP] Error: connection refused
[SEND] ✗ Failed to send data
```

**Solutions**:
1. Check API endpoint URL is correct
2. Verify API server is running
3. If using ngrok/localtunnel, check tunnel is active
4. Test endpoint dengan curl:
   ```bash
   curl -X POST https://your-endpoint/api/locations \
     -H "Content-Type: application/json" \
     -d '{"device_id":"GPS001",...}'
   ```

### Compilation Errors

**Common issues**:

1. **Missing libraries**:
   - Wokwi includes WiFi & HTTPClient automatically
   - No need to install libraries in Wokwi

2. **Syntax errors**:
   - Check all files uploaded correctly
   - Verify `.h` and `.cpp` files matched

3. **Config errors**:
   - Ensure `SIMULATION_MODE` is defined
   - Check string formatting in `API_ENDPOINT`

### Buzzer Not Sounding

**Check**:
1. Position is actually OUTSIDE geofence
2. Serial monitor shows `[Geofence] Status changed to: OUTSIDE`
3. Buzzer volume in diagram.json (default: 0.5)
4. Wokwi audio enabled in browser

### LED Not Working

**Check**:
1. LED connection in diagram
2. Resistor value (220Ω)
3. GPIO pin correct (D2)

## Performance in Wokwi

### Limitations

1. **No Real GPS**: Uses simulated coordinates
2. **No SIM800L**: Uses WiFi instead of GPRS
3. **No LittleFS**: Offline queue tidak tersedia
4. **Timing**: Mungkin lebih lambat dari real hardware
5. **Network**: Simplified networking stack

### Benefits

1. **Fast Testing**: No hardware needed
2. **Safe**: No risk merusak components
3. **Repeatable**: Consistent simulation
4. **Debugging**: Easy serial monitoring
5. **Free**: No cost untuk testing

## Integration with Website

### Full Flow Test

1. **Start Backend**:
   ```bash
   cd gps-tracker
   npm run dev
   ```

2. **Expose API** (if testing locally):
   ```bash
   ngrok http 3000
   ```

3. **Update Firmware**:
   ```cpp
   #define API_ENDPOINT "https://xxxx.ngrok.io/api/locations"
   ```

4. **Start Wokwi Simulation**

5. **Open Dashboard**:
   - Navigate to http://localhost:3000/dashboard
   - Should see device appear after first send

6. **Watch Map**:
   - Go to http://localhost:3000/map
   - Marker should update every 30 seconds
   - Watch marker move through simulated path

7. **Check History**:
   - Visit http://localhost:3000/history
   - See all recorded positions
   - Filter by device

## Advanced Testing

### Custom GPS Path

Edit `config.h` untuk custom path:

```cpp
const GeoPoint simulatedPath[SIM_GPS_POINTS] = {
  {-7.797000, 110.370400},  // Your custom points
  {-7.797200, 110.370500},
  // Add more...
};
```

Update `SIM_GPS_POINTS` accordingly.

### Faster Position Updates

```cpp
#define SIM_POSITION_INTERVAL 5000  // 5 seconds instead of 10
```

### More Frequent Sends

```cpp
#define SEND_INTERVAL 10000  // 10 seconds instead of 30
```

## Sharing Simulation

### Public Link

Wokwi allows sharing simulations:

1. Save project in Wokwi
2. Click "Share" button
3. Copy public link
4. Anyone can run simulation

### Embed in Documentation

```html
<iframe 
  src="https://wokwi.com/projects/your-project-id"
  width="100%" 
  height="600"
></iframe>
```

## Tips & Best Practices

1. **Monitor Serial**: Always watch serial output untuk debugging
2. **Check Logs**: Verify API receives requests
3. **Test Incrementally**: Test satu feature at a time
4. **Use Public API**: Deploy backend untuk easier testing
5. **Document Changes**: Note setiap configuration change

## Resources

- Wokwi Docs: https://docs.wokwi.com/
- ESP32 Reference: https://docs.espressif.com/
- Project Repository: (your repo link)

## Next Steps

After successful Wokwi testing:

1. ✅ Verify all features work in simulation
2. ✅ Test API integration end-to-end
3. ✅ Document any issues found
4. ➡️ Proceed to hardware deployment (Phase 6)
5. ➡️ Test with real GPS and SIM800L

---

**Last Updated**: 29 November 2026  
**Wokwi Version**: Latest  
**Firmware Version**: 1.0
