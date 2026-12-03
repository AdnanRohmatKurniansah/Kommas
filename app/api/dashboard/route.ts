import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Get total devices
    const totalDevices = await prisma.device.count()

    // Get all devices with latest location
    const devices = await prisma.device.findMany({
      select: { deviceId: true }
    })

    let onlineDevices = 0
    let sosActiveCount = 0
    let outsideGeofenceCount = 0

    const now = new Date()
    const onlineThreshold = 2 * 60 * 1000 // 2 minutes

    for (const device of devices) {
      const latestLocation = await prisma.location.findFirst({
        where: { deviceId: device.deviceId },
        orderBy: [{ receivedAt: 'desc' }, { id: 'desc' }],
        select: {
          recordedAt: true,
          receivedAt: true,
          geofenceStatus: true,
          sos: true
        }
      })

      if (latestLocation) {
        const timeDiff = now.getTime() - new Date(latestLocation.receivedAt).getTime()
        
        if (timeDiff <= onlineThreshold) {
          onlineDevices++
        }

        if (latestLocation.sos) {
          sosActiveCount++
        }

        if (latestLocation.geofenceStatus === 'OUTSIDE') {
          outsideGeofenceCount++
        }
      }
    }

    // Get recent locations (last 10)
    const recentLocations = await prisma.location.findMany({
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
      take: 10
    })

    const serializedRecent = recentLocations.map(loc => ({
      ...loc,
      latitude: Number(loc.latitude),
      longitude: Number(loc.longitude)
    }))

    return NextResponse.json({
      data: {
        summary: {
          totalDevices,
          onlineDevices,
          sosActiveCount,
          outsideGeofenceCount
        },
        recentLocations: serializedRecent
      }
    })

  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
