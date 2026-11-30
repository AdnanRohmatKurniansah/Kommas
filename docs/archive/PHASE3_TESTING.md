# Phase 3 — API & Database Testing

## Checklist Testing

### 3.1 Database Setup
- [ ] PostgreSQL running
- [ ] Database created
- [ ] Migrations executed
- [ ] Seed data loaded
- [ ] Prisma Studio accessible

### 3.2 API Testing

#### POST /api/locations
- [ ] Success: Valid payload returns 201
- [ ] Success: Device authenticated correctly
- [ ] Success: Data stored in database
- [ ] Idempotency: Duplicate record_uuid returns 200
- [ ] Idempotency: No duplicate in database
- [ ] Error: Invalid JSON returns 400
- [ ] Error: Missing fields returns 400
- [ ] Error: Invalid latitude returns 400
- [ ] Error: Invalid longitude returns 400
- [ ] Error: Wrong device_token returns 401
- [ ] Error: Non-existent device returns 401

#### GET /api/locations
- [ ] Success: Returns paginated locations
- [ ] Success: Filter by deviceId works
- [ ] Success: Filter by date range works
- [ ] Success: Pagination works
- [ ] Success: Default limit applied
- [ ] Success: Sorted by recordedAt desc

#### GET /api/locations/latest
- [ ] Success: Returns latest for all devices
- [ ] Success: Filter by deviceId works
- [ ] Success: Returns 404 when no location

#### GET /api/devices
- [ ] Success: Returns all devices
- [ ] Success: Includes latest location
- [ ] Success: Online status calculated correctly
- [ ] Success: Statistics included

#### GET /api/devices/[id]
- [ ] Success: Returns device detail
- [ ] Success: Includes statistics
- [ ] Error: Returns 404 for non-existent device

#### GET /api/devices/[id]/latest
- [ ] Success: Returns latest location
- [ ] Error: Returns 404 when no location

#### GET /api/dashboard
- [ ] Success: Returns summary statistics
- [ ] Success: Counts are correct
- [ ] Success: Recent locations limited to 10

### 3.3 Integration Testing
- [ ] End-to-end: Send location → Verify in database
- [ ] End-to-end: Multiple locations → Check history
- [ ] End-to-end: SOS flag → Dashboard shows alert
- [ ] End-to-end: Geofence OUTSIDE → Statistics updated

---

## Test Execution

Starting tests...
