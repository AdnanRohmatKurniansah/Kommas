import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashToken } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Get all devices
    const devices = await prisma.device.findMany({
      select: {
        deviceId: true,
        deviceName: true,
        elderlyName: true,
        elderlyAge: true,
        elderlyRoom: true,
        elderlyGender: true,
        elderlyNotes: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    // Get latest location for each device with status
    const devicesWithStatus = await Promise.all(
      devices.map(async (device) => {
        const latestLocation = await prisma.location.findFirst({
          where: { deviceId: device.deviceId },
          orderBy: [{ receivedAt: 'desc' }, { id: 'desc' }],
          select: {
            latitude: true,
            longitude: true,
            geofenceStatus: true,
            sos: true,
            recordedAt: true,
            receivedAt: true,
          },
        })

        const totalLocations = await prisma.location.count({
          where: { deviceId: device.deviceId },
        })

        // Check if device is online (last update within 2 minutes)
        const isOnline = latestLocation
          ? new Date().getTime() - new Date(latestLocation.receivedAt).getTime() <= 2 * 60 * 1000
          : false

        return {
          ...device,
          latestLocation: latestLocation
            ? {
                ...latestLocation,
                latitude: Number(latestLocation.latitude),
                longitude: Number(latestLocation.longitude),
              }
            : null,
          totalLocations,
          isOnline,
        }
      })
    )

    return NextResponse.json({ data: devicesWithStatus })
  } catch (error) {
    console.error('Error fetching devices:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      deviceId,
      deviceName,
      deviceToken,
      elderlyName,
      elderlyAge,
      elderlyRoom,
      elderlyGender,
      elderlyNotes,
    } = body

    if (!deviceId || typeof deviceId !== 'string' || deviceId.trim().length < 3) {
      return NextResponse.json({ error: 'Device ID minimal 3 karakter' }, { status: 400 })
    }

    if (!deviceName || typeof deviceName !== 'string' || deviceName.trim().length === 0) {
      return NextResponse.json({ error: 'Nama perangkat wajib diisi' }, { status: 400 })
    }

    if (!deviceToken || typeof deviceToken !== 'string' || deviceToken.trim().length < 6) {
      return NextResponse.json({ error: 'Device token minimal 6 karakter' }, { status: 400 })
    }

    const cleanDeviceId = deviceId.trim().toUpperCase()

    // Check if device already exists
    const existing = await prisma.device.findUnique({
      where: { deviceId: cleanDeviceId },
    })

    if (existing) {
      return NextResponse.json(
        { error: `Perangkat dengan ID ${cleanDeviceId} sudah terdaftar` },
        { status: 409 }
      )
    }

    const tokenHash = await hashToken(deviceToken.trim())

    const newDevice = await prisma.device.create({
      data: {
        deviceId: cleanDeviceId,
        deviceName: deviceName.trim(),
        tokenHash,
        elderlyName: elderlyName ? String(elderlyName).trim() : null,
        elderlyAge: elderlyAge ? parseInt(String(elderlyAge), 10) || null : null,
        elderlyRoom: elderlyRoom ? String(elderlyRoom).trim() : null,
        elderlyGender: elderlyGender ? String(elderlyGender).trim() : null,
        elderlyNotes: elderlyNotes ? String(elderlyNotes).trim() : null,
      },
      select: {
        id: true,
        deviceId: true,
        deviceName: true,
        elderlyName: true,
        elderlyAge: true,
        elderlyRoom: true,
        elderlyGender: true,
        elderlyNotes: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json(
      { message: 'Perangkat berhasil ditambahkan', data: newDevice },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error adding device:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
