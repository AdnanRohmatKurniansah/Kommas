import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyDeviceToken } from '@/lib/auth'
import { locationSchema } from '@/lib/validations/location'
import { isPointInPolygon } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    // Parse request body
    const body = await request.json()

    // Normalize field names
    const authHeader = request.headers.get('authorization')
    let bearerToken = ''
    if (authHeader && authHeader.startsWith('Bearer ')) {
      bearerToken = authHeader.substring(7).trim()
    }

    const deviceId = body.device_id || body.deviceId
    const deviceToken = body.device_token || body.deviceToken || bearerToken
    const recordUuid = body.record_uuid || body.recordUuid || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `REC-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`)
    const rawRecordedAt = body.recorded_at || body.recordedAt || body.timestamp || new Date().toISOString()
    const recordedAt = new Date(rawRecordedAt)

    const rawLat = body.latitude
    const rawLon = body.longitude
    const latitude = typeof rawLat === 'number' ? rawLat : parseFloat(String(rawLat))
    const longitude = typeof rawLon === 'number' ? rawLon : parseFloat(String(rawLon))

    if (!deviceId) {
      return NextResponse.json({ error: 'device_id is required' }, { status: 400 })
    }

    if (!deviceToken) {
      return NextResponse.json({ error: 'device_token or Authorization Bearer token is required' }, { status: 401 })
    }

    if (isNaN(latitude) || latitude < -90 || latitude > 90) {
      return NextResponse.json({ error: 'Valid latitude between -90 and 90 is required' }, { status: 400 })
    }

    if (isNaN(longitude) || longitude < -180 || longitude > 180) {
      return NextResponse.json({ error: 'Valid longitude between -180 and 180 is required' }, { status: 400 })
    }

    // Verify device token
    const isValid = await verifyDeviceToken(deviceId, deviceToken)
    
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid device credentials' },
        { status: 401 }
      )
    }

    // Check if record already exists (idempotency)
    const existingRecord = await prisma.location.findUnique({
      where: { recordUuid }
    })

    if (existingRecord) {
      return NextResponse.json(
        { message: 'Location already recorded', id: existingRecord.id },
        { status: 200 }
      )
    }

    let geofenceStatus = body.geofence_status || body.geofenceStatus || 'UNKNOWN'
    if (!['INSIDE', 'OUTSIDE', 'UNKNOWN'].includes(geofenceStatus)) {
      geofenceStatus = 'UNKNOWN'
    }

    // Always evaluate against the latest active geofence in database so web edits take effect immediately
    try {
      const deviceGeofence = await prisma.geofence.findFirst({
        where: { isActive: true, deviceId },
        orderBy: { createdAt: 'desc' },
      })
      const globalGeofence = deviceGeofence
        ? null
        : await prisma.geofence.findFirst({
            where: { isActive: true, deviceId: null },
            orderBy: { createdAt: 'desc' },
          })
      const activeGeofence = deviceGeofence || globalGeofence

      if (activeGeofence && Array.isArray(activeGeofence.polygon) && activeGeofence.polygon.length >= 3) {
        const inside = isPointInPolygon(latitude, longitude, activeGeofence.polygon as any)
        geofenceStatus = inside ? 'INSIDE' : 'OUTSIDE'
      }
    } catch (geoErr) {
      console.warn('Geofence auto-detection failed:', geoErr)
    }

    const sos = Boolean(body.sos)

    // Normalize recordedAt: if missing, invalid, or stale (> 1 hour off server time due to missing RTC), use server time
    const now = new Date()
    const isStaleOrInvalid =
      isNaN(recordedAt.getTime()) ||
      Math.abs(now.getTime() - recordedAt.getTime()) > 60 * 60 * 1000
    const normalizedRecordedAt = isStaleOrInvalid ? now : recordedAt

    // Insert location record
    const location = await prisma.location.create({
      data: {
        recordUuid,
        deviceId,
        latitude,
        longitude,
        geofenceStatus,
        sos,
        recordedAt: normalizedRecordedAt,
      },
      include: {
        device: {
          select: {
            deviceId: true,
            deviceName: true
          }
        }
      }
    })

    return NextResponse.json(
      {
        message: 'Location recorded successfully',
        id: location.id,
        data: {
          ...location,
          latitude: Number(location.latitude),
          longitude: Number(location.longitude),
        }
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Error recording location:', error)
    
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    
    const deviceId = searchParams.get('deviceId') || searchParams.get('device_id') || undefined
    const startDate = searchParams.get('startDate') || searchParams.get('start_date') || undefined
    const endDate = searchParams.get('endDate') || searchParams.get('end_date') || undefined
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)

    // Build where clause
    const where: any = {}
    
    if (deviceId) {
      where.deviceId = deviceId
    }
    
    if (startDate || endDate) {
      where.recordedAt = {}
      if (startDate) where.recordedAt.gte = new Date(startDate)
      if (endDate) where.recordedAt.lte = new Date(endDate)
    }

    // Get total count
    const total = await prisma.location.count({ where })

    // Get paginated locations
    const locations = await prisma.location.findMany({
      where,
      include: {
        device: {
          select: {
            deviceId: true,
            deviceName: true,
            elderlyName: true,
            elderlyRoom: true,
          }
        }
      },
      orderBy: [
        { receivedAt: 'desc' },
        { id: 'desc' }
      ],
      skip: (page - 1) * limit,
      take: limit
    })

    const serializedLocations = locations.map(loc => ({
      ...loc,
      latitude: Number(loc.latitude),
      longitude: Number(loc.longitude)
    }))

    return NextResponse.json({
      data: serializedLocations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('Error fetching locations:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
