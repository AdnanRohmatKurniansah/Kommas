/*
 * Transport Layer - Abstract interface for WiFi and SIM800L
 * 
 * Provides unified interface for HTTP communication
 */

#ifndef TRANSPORT_H
#define TRANSPORT_H

#include <Arduino.h>
#include "config.h"

#ifdef USE_WIFI_TRANSPORT
  #include <WiFi.h>
  #include <WiFiClientSecure.h>
  #include <HTTPClient.h>
#endif

#ifdef USE_SIM800L_TRANSPORT
  // SIM800L communication will be via AT commands
#endif

class Transport {
public:
  virtual bool begin() = 0;
  virtual bool isConnected() = 0;
  virtual bool sendData(const String& jsonPayload) = 0;
  virtual String getConnectionStatus() = 0;
};

// WiFi Transport
#ifdef USE_WIFI_TRANSPORT
class WiFiTransport : public Transport {
private:
  ConnectionStatus status;
  int retryCount;
  const int MAX_RETRIES = 3;

public:
  WiFiTransport();
  bool begin() override;
  bool isConnected() override;
  bool sendData(const String& jsonPayload) override;
  bool fetchActiveGeofence(GeoPoint outPoints[], int& outCount, int maxPoints);
  String getConnectionStatus() override;
  
private:
  bool connectWiFi();
  bool sendHTTPPost(const String& url, const String& payload);
};
#endif

// SIM800L Transport
#ifdef USE_SIM800L_TRANSPORT
class SIM800LTransport : public Transport {
private:
  HardwareSerial modemSerial;
  ConnectionStatus status;
  int retryCount;
  const int MAX_RETRIES = 3;

public:
  SIM800LTransport();
  bool begin() override;
  bool isConnected() override;
  bool sendData(const String& jsonPayload) override;
  bool fetchActiveGeofence(GeoPoint outPoints[], int& outCount, int maxPoints);
  String getConnectionStatus() override;
  
private:
  bool initModem();
  bool connectGPRS();
  bool sendATCommand(const String& cmd, const String& expectedResponse, int timeout);
  String sendATCommandWithResponse(const String& cmd, int timeout);
  bool sendHTTPPost(const String& url, const String& payload);
};
#endif

#endif // TRANSPORT_H
