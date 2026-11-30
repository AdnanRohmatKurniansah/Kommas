#!/bin/bash

# API Testing Script for GPS Tracker IoT
# Run: bash test-api.sh

echo "======================================"
echo "GPS Tracker IoT - API Testing"
echo "======================================"
echo ""

BASE_URL="http://localhost:3000"
DEVICE_ID="GPS001"
TOKEN="SECRET_TOKEN_GPS001"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}📋 Test 1: Health Check${NC}"
echo "GET /api/health"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/health")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n-1)
if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Status: $http_code"
    echo "Response: $body"
else
    echo -e "${RED}❌ FAIL${NC} - Status: $http_code"
fi
echo ""

echo -e "${YELLOW}📋 Test 2: Get All Devices${NC}"
echo "GET /api/devices"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/devices")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n-1)
if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Status: $http_code"
    echo "Response: $body" | jq '.' 2>/dev/null || echo "$body"
else
    echo -e "${RED}❌ FAIL${NC} - Status: $http_code"
fi
echo ""

echo -e "${YELLOW}📋 Test 3: Get Device by ID${NC}"
echo "GET /api/devices/$DEVICE_ID"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/devices/$DEVICE_ID")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n-1)
if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Status: $http_code"
    echo "Response: $body" | jq '.' 2>/dev/null || echo "$body"
else
    echo -e "${RED}❌ FAIL${NC} - Status: $http_code"
fi
echo ""

echo -e "${YELLOW}📋 Test 4: Post Location (Without Auth - Should Fail)${NC}"
echo "POST /api/locations"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/locations" \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "'$DEVICE_ID'",
    "latitude": -7.797075,
    "longitude": 110.370550,
    "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'"
  }')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n-1)
if [ "$http_code" = "401" ] || [ "$http_code" = "403" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Correctly rejected (Status: $http_code)"
    echo "Response: $body"
else
    echo -e "${RED}❌ FAIL${NC} - Should be 401/403, got: $http_code"
fi
echo ""

echo -e "${YELLOW}📋 Test 5: Post Location (With Auth)${NC}"
echo "POST /api/locations"
UUID=$(uuidgen 2>/dev/null || cat /proc/sys/kernel/random/uuid)
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/locations" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "record_uuid": "'$UUID'",
    "device_id": "'$DEVICE_ID'",
    "latitude": -7.797075,
    "longitude": 110.370550,
    "geofence_status": "INSIDE",
    "sos": false,
    "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'"
  }')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n-1)
if [ "$http_code" = "201" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Status: $http_code"
    echo "Response: $body" | jq '.' 2>/dev/null || echo "$body"
else
    echo -e "${RED}❌ FAIL${NC} - Status: $http_code"
    echo "Response: $body"
fi
echo ""

echo -e "${YELLOW}📋 Test 6: Get Locations${NC}"
echo "GET /api/locations?device_id=$DEVICE_ID&limit=10"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/locations?device_id=$DEVICE_ID&limit=10")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n-1)
if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Status: $http_code"
    echo "Response: $body" | jq '.' 2>/dev/null || echo "$body"
else
    echo -e "${RED}❌ FAIL${NC} - Status: $http_code"
fi
echo ""

echo -e "${YELLOW}📋 Test 7: Get Latest Location${NC}"
echo "GET /api/locations/latest?device_id=$DEVICE_ID"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/locations/latest?device_id=$DEVICE_ID")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n-1)
if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Status: $http_code"
    echo "Response: $body" | jq '.' 2>/dev/null || echo "$body"
else
    echo -e "${RED}❌ FAIL${NC} - Status: $http_code"
fi
echo ""

echo -e "${YELLOW}📋 Test 8: Get All Geofences${NC}"
echo "GET /api/geofences"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/geofences")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n-1)
if [ "$http_code" = "200" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Status: $http_code"
    echo "Response: $body" | jq '.' 2>/dev/null || echo "$body"
else
    echo -e "${RED}❌ FAIL${NC} - Status: $http_code"
fi
echo ""

echo "======================================"
echo "✨ Testing Complete!"
echo "======================================"
