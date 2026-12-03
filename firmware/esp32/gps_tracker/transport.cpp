/*
 * Transport Layer - Implementation
 */

#include "transport.h"

// ============================================================
// WiFi Transport Implementation
// ============================================================
#ifdef USE_WIFI_TRANSPORT

WiFiTransport::WiFiTransport() 
  : status(DISCONNECTED), retryCount(0) {}

bool WiFiTransport::begin() {
  DEBUG_PRINTLN("[WiFi] Initializing...");
  return connectWiFi();
}

bool WiFiTransport::connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) {
    status = CONNECTED;
    return true;
  }
  
  DEBUG_PRINT("[WiFi] Connecting to: ");
  DEBUG_PRINTLN(WIFI_SSID);
  
  WiFi.disconnect(true);
  delay(100);
  WiFi.mode(WIFI_STA);
  WiFi.setSleep(false);
  WiFi.setMinSecurity(WIFI_AUTH_WPA_PSK);

  #ifdef SIMULATION_MODE
    // Wokwi-GUEST menggunakan channel 6 agar koneksi langsung cepat
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD, 6);
  #else
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  #endif
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 40) {
    delay(500);
    DEBUG_PRINT(".");
    attempts++;
  }
  DEBUG_PRINTLN();
  
  if (WiFi.status() == WL_CONNECTED) {
    status = CONNECTED;
    DEBUG_PRINT("[WiFi] Connected! IP: ");
    DEBUG_PRINTLN(WiFi.localIP());
    return true;
  } else {
    status = FAILED;
    DEBUG_PRINT("[WiFi] Connection failed (status code: ");
    DEBUG_PRINT(WiFi.status());
    DEBUG_PRINTLN(")");
    return false;
  }
}

bool WiFiTransport::isConnected() {
  if (WiFi.status() != WL_CONNECTED) {
    status = DISCONNECTED;
    return false;
  }
  status = CONNECTED;
  return true;
}

bool WiFiTransport::sendData(const String& jsonPayload) {
  if (!isConnected()) {
    DEBUG_PRINTLN("[WiFi] Not connected, attempting reconnection...");
    if (!connectWiFi()) {
      return false;
    }
  }
  
  return sendHTTPPost(API_ENDPOINT, jsonPayload);
}

bool WiFiTransport::sendHTTPPost(const String& url, const String& payload) {
  HTTPClient http;
  
  DEBUG_PRINTLN("[HTTP] Sending POST request...");
  DEBUG_PRINT("[HTTP] URL: ");
  DEBUG_PRINTLN(url);
  DEBUG_PRINT("[HTTP] Payload: ");
  DEBUG_PRINTLN(payload);
  
  WiFiClientSecure secureClient;
  if (url.startsWith("https://")) {
    secureClient.setInsecure();
    http.begin(secureClient, url);
  } else {
    http.begin(url);
  }
  http.addHeader("Content-Type", "application/json");
  
  int httpResponseCode = http.POST(payload);
  
  if (httpResponseCode > 0) {
    DEBUG_PRINT("[HTTP] Response code: ");
    DEBUG_PRINTLN(httpResponseCode);
    
    String response = http.getString();
    DEBUG_PRINT("[HTTP] Response: ");
    DEBUG_PRINTLN(response);
    
    http.end();
    
    // Consider 200 and 201 as success
    if (httpResponseCode == 200 || httpResponseCode == 201) {
      retryCount = 0;
      return true;
    }
  } else {
    DEBUG_PRINT("[HTTP] Error: ");
    DEBUG_PRINTLN(http.errorToString(httpResponseCode));
  }
  
  http.end();
  retryCount++;
  return false;
}

bool WiFiTransport::fetchActiveGeofence(GeoPoint outPoints[], int& outCount, int maxPoints) {
  outCount = 0;
  if (!isConnected()) {
    return false;
  }

  HTTPClient http;
  WiFiClientSecure secureClient;
  String url = String(GEOFENCE_API_ENDPOINT);

  if (url.startsWith("https://")) {
    secureClient.setInsecure();
    http.begin(secureClient, url);
  } else {
    http.begin(url);
  }

  int httpCode = http.GET();
  if (httpCode != 200) {
    DEBUG_PRINT("[GeofenceSync] HTTP GET failed: ");
    DEBUG_PRINTLN(httpCode);
    http.end();
    return false;
  }

  String body = http.getString();
  http.end();

  // Locate the first active polygon array: "polygon":[...]
  int polyKeyIdx = body.indexOf("\"polygon\":[");
  if (polyKeyIdx < 0) return false;
  int arrStart = body.indexOf('[', polyKeyIdx);
  int arrEnd = body.indexOf(']', arrStart);
  if (arrStart < 0 || arrEnd < 0) return false;

  String polyStr = body.substring(arrStart, arrEnd + 1);
  int pos = 0;

  while (outCount < maxPoints) {
    int latIdx = polyStr.indexOf("\"lat\":", pos);
    if (latIdx < 0) break;
    int lonIdx = polyStr.indexOf("\"lon\":", latIdx);
    if (lonIdx < 0) break;

    int latValStart = latIdx + 6;
    int latValEnd = polyStr.indexOf(',', latValStart);
    if (latValEnd < 0) latValEnd = polyStr.indexOf('}', latValStart);
    if (latValEnd < 0) break;

    int lonValStart = lonIdx + 6;
    int lonValEnd = polyStr.indexOf('}', lonValStart);
    int lonComma = polyStr.indexOf(',', lonValStart);
    if (lonComma >= 0 && lonComma < lonValEnd) {
      lonValEnd = lonComma;
    }
    if (lonValEnd < 0) break;

    double latVal = polyStr.substring(latValStart, latValEnd).toDouble();
    double lonVal = polyStr.substring(lonValStart, lonValEnd).toDouble();

    if (latVal != 0.0 || lonVal != 0.0) {
      outPoints[outCount].lat = latVal;
      outPoints[outCount].lon = lonVal;
      outCount++;
    }

    pos = lonValEnd + 1;
  }

  return outCount >= 3;
}

String WiFiTransport::getConnectionStatus() {
  switch (status) {
    case CONNECTED: return "Connected";
    case CONNECTING: return "Connecting";
    case DISCONNECTED: return "Disconnected";
    case FAILED: return "Failed";
    default: return "Unknown";
  }
}

#endif // USE_WIFI_TRANSPORT

// ============================================================
// SIM800L Transport Implementation
// ============================================================
#ifdef USE_SIM800L_TRANSPORT

SIM800LTransport::SIM800LTransport() 
  : modemSerial(2), status(DISCONNECTED), retryCount(0) {}

bool SIM800LTransport::begin() {
  modemSerial.begin(9600, SERIAL_8N1, MODEM_RX_PIN, MODEM_TX_PIN);
  DEBUG_PRINTLN("[SIM800L] Initializing modem...");
  
  delay(3000); // Wait for modem to boot
  
  if (!initModem()) {
    DEBUG_PRINTLN("[SIM800L] Modem initialization failed");
    status = FAILED;
    return false;
  }
  
  if (!connectGPRS()) {
    DEBUG_PRINTLN("[SIM800L] GPRS connection failed");
    status = FAILED;
    return false;
  }
  
  status = CONNECTED;
  return true;
}

bool SIM800LTransport::initModem() {
  // Test AT communication
  if (!sendATCommand("AT", "OK", 1000)) {
    return false;
  }
  
  // Disable echo
  sendATCommand("ATE0", "OK", 1000);
  
  // Check SIM card
  if (!sendATCommand("AT+CPIN?", "+CPIN: READY", 5000)) {
    DEBUG_PRINTLN("[SIM800L] SIM card not ready");
    return false;
  }
  
  // Check signal quality
  String csq = sendATCommandWithResponse("AT+CSQ", 2000);
  DEBUG_PRINT("[SIM800L] Signal quality: ");
  DEBUG_PRINTLN(csq);
  
  // Check network registration
  if (!sendATCommand("AT+CREG?", "+CREG: 0,1", 10000) && 
      !sendATCommand("AT+CREG?", "+CREG: 0,5", 10000)) {
    DEBUG_PRINTLN("[SIM800L] Not registered on network");
    return false;
  }
  
  DEBUG_PRINTLN("[SIM800L] Modem initialized successfully");
  return true;
}

bool SIM800LTransport::connectGPRS() {
  DEBUG_PRINTLN("[SIM800L] Connecting to GPRS...");
  
  // Attach to GPRS
  if (!sendATCommand("AT+CGATT=1", "OK", 10000)) {
    return false;
  }
  
  // Set connection type to GPRS
  if (!sendATCommand("AT+SAPBR=3,1,\"CONTYPE\",\"GPRS\"", "OK", 2000)) {
    return false;
  }
  
  // Set APN
  String apnCmd = "AT+SAPBR=3,1,\"APN\",\"" + String(APN_NAME) + "\"";
  if (!sendATCommand(apnCmd, "OK", 2000)) {
    return false;
  }
  
  // Open GPRS context
  if (!sendATCommand("AT+SAPBR=1,1", "OK", 30000)) {
    return false;
  }
  
  // Get IP address
  String ip = sendATCommandWithResponse("AT+SAPBR=2,1", 2000);
  DEBUG_PRINT("[SIM800L] IP Address: ");
  DEBUG_PRINTLN(ip);
  
  DEBUG_PRINTLN("[SIM800L] GPRS connected");
  return true;
}

bool SIM800LTransport::isConnected() {
  // Check GPRS attachment
  String response = sendATCommandWithResponse("AT+CGATT?", 2000);
  if (response.indexOf("+CGATT: 1") >= 0) {
    status = CONNECTED;
    return true;
  }
  status = DISCONNECTED;
  return false;
}

bool SIM800LTransport::sendData(const String& jsonPayload) {
  if (!isConnected()) {
    DEBUG_PRINTLN("[SIM800L] Not connected, attempting reconnection...");
    if (!connectGPRS()) {
      return false;
    }
  }
  
  return sendHTTPPost(API_ENDPOINT, jsonPayload);
}

bool SIM800LTransport::sendHTTPPost(const String& url, const String& payload) {
  DEBUG_PRINTLN("[SIM800L] Sending HTTP POST...");
  
  // Initialize HTTP
  if (!sendATCommand("AT+HTTPINIT", "OK", 2000)) {
    return false;
  }
  
  // Set HTTP parameters
  sendATCommand("AT+HTTPPARA=\"CID\",1", "OK", 2000);
  
  String urlCmd = "AT+HTTPPARA=\"URL\",\"" + url + "\"";
  if (!sendATCommand(urlCmd, "OK", 2000)) {
    sendATCommand("AT+HTTPTERM", "OK", 2000);
    return false;
  }
  
  sendATCommand("AT+HTTPPARA=\"CONTENT\",\"application/json\"", "OK", 2000);
  
  // Set HTTP data
  String dataCmd = "AT+HTTPDATA=" + String(payload.length()) + ",10000";
  if (!sendATCommand(dataCmd, "DOWNLOAD", 2000)) {
    sendATCommand("AT+HTTPTERM", "OK", 2000);
    return false;
  }
  
  // Send payload
  modemSerial.print(payload);
  delay(500);
  
  // Execute POST
  if (!sendATCommand("AT+HTTPACTION=1", "OK", 2000)) {
    sendATCommand("AT+HTTPTERM", "OK", 2000);
    return false;
  }
  
  // Wait for response
  delay(5000);
  
  // Read response
  String response = sendATCommandWithResponse("AT+HTTPREAD", 2000);
  DEBUG_PRINT("[SIM800L] Response: ");
  DEBUG_PRINTLN(response);
  
  // Terminate HTTP
  sendATCommand("AT+HTTPTERM", "OK", 2000);
  
  // Check if response contains success indicator
  if (response.indexOf("\"message\"") >= 0 || response.indexOf("\"id\"") >= 0) {
    retryCount = 0;
    return true;
  }
  
  retryCount++;
  return false;
}

bool SIM800LTransport::sendATCommand(const String& cmd, const String& expectedResponse, int timeout) {
  modemSerial.println(cmd);
  
  unsigned long start = millis();
  String response = "";
  
  while (millis() - start < timeout) {
    while (modemSerial.available()) {
      char c = modemSerial.read();
      response += c;
    }
    
    if (response.indexOf(expectedResponse) >= 0) {
      return true;
    }
    
    delay(10);
  }
  
  return false;
}

String SIM800LTransport::sendATCommandWithResponse(const String& cmd, int timeout) {
  modemSerial.println(cmd);
  
  unsigned long start = millis();
  String response = "";
  
  while (millis() - start < timeout) {
    while (modemSerial.available()) {
      char c = modemSerial.read();
      response += c;
    }
    delay(10);
  }
  
  return response;
}

String SIM800LTransport::getConnectionStatus() {
  switch (status) {
    case CONNECTED: return "Connected";
    case CONNECTING: return "Connecting";
    case DISCONNECTED: return "Disconnected";
    case FAILED: return "Failed";
    default: return "Unknown";
  }
}

#endif // USE_SIM800L_TRANSPORT
