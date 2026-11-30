import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const deviceId = searchParams.get('deviceId')

    if (deviceId) {
      // Get latest location for specific device
      const location = await prisma.location.findFirst({
        where: { deviceId },
        include: {
          device: {
            select: {
              deviceId: true,
              deviceName: true
            }
          }
        },
        orderBy: {
          recordedAt: 'desc'
        }
      })

      if (!location) {
        return NextResponse.json(
          { error: 'No location found for this device' },
          { status: 404 }
        )
      }

      return NextResponse.json({
        data: {
          ...location,
          latitude: Number(location.latitude),
          longitude: Number(location.longitude),
        }
      })
    }

    // Get latest location for all devices
    const devices = await prisma.device.findMany({
      select: {
        deviceId: true,
        deviceName: true
      }
    })

    const latestLocations = await Promise.all(
      devices.map(async (device: { deviceId: string; deviceName: string }) => {
        const location = await prisma.location.findFirst({
          where: { deviceId: device.deviceId },
          orderBy: { recordedAt: 'desc' }
        })
        return location
          ? {
              ...location,
              latitude: Number(location.latitude),
              longitude: Number(location.longitude),
              device
            }
          : null
      })
    )

    const filteredLocations = latestLocations.filter((loc): loc is NonNullable<typeof loc> => loc !== null)

    return NextResponse.json({ data: filteredLocations })

  } catch (error) {
    console.error('Error fetching latest locations:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
