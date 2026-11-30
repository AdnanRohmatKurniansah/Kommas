-- CreateEnum
CREATE TYPE "GeofenceStatus" AS ENUM ('INSIDE', 'OUTSIDE', 'UNKNOWN');

-- CreateTable
CREATE TABLE "devices" (
    "id" SERIAL NOT NULL,
    "deviceId" VARCHAR(50) NOT NULL,
    "tokenHash" VARCHAR(255) NOT NULL,
    "deviceName" VARCHAR(100) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "devices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "locations" (
    "id" SERIAL NOT NULL,
    "recordUuid" VARCHAR(100) NOT NULL,
    "deviceId" VARCHAR(50) NOT NULL,
    "latitude" DECIMAL(10,8) NOT NULL,
    "longitude" DECIMAL(11,8) NOT NULL,
    "geofenceStatus" "GeofenceStatus" NOT NULL DEFAULT 'UNKNOWN',
    "sos" BOOLEAN NOT NULL DEFAULT false,
    "recordedAt" TIMESTAMP(3) NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "geofences" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "deviceId" VARCHAR(50),
    "polygon" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "geofences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "devices_deviceId_key" ON "devices"("deviceId");

-- CreateIndex
CREATE INDEX "devices_deviceId_idx" ON "devices"("deviceId");

-- CreateIndex
CREATE UNIQUE INDEX "locations_recordUuid_key" ON "locations"("recordUuid");

-- CreateIndex
CREATE INDEX "locations_deviceId_recordedAt_idx" ON "locations"("deviceId", "recordedAt" DESC);

-- CreateIndex
CREATE INDEX "locations_recordUuid_idx" ON "locations"("recordUuid");

-- CreateIndex
CREATE INDEX "locations_recordedAt_idx" ON "locations"("recordedAt" DESC);

-- CreateIndex
CREATE INDEX "geofences_deviceId_idx" ON "geofences"("deviceId");

-- CreateIndex
CREATE INDEX "geofences_isActive_idx" ON "geofences"("isActive");

-- AddForeignKey
ALTER TABLE "locations" ADD CONSTRAINT "locations_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "devices"("deviceId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "geofences" ADD CONSTRAINT "geofences_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "devices"("deviceId") ON DELETE SET NULL ON UPDATE CASCADE;
