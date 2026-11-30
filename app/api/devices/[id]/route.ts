import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Get device info
    const device = await prisma.device.findUnique({
      where: { deviceId: id },
      select: {
        deviceId: true,
        deviceName: true,
        createdAt: true,
        updatedAt: true
      }
    })

    if (!device) {
      return NextResponse.json(
        { error: 'Device not found' },
        { status: 404 }
      )
    }

    // Get latest location
    const latestLocation = await prisma.location.findFirst({
      where: { deviceId: id },
      orderBy: { recordedAt: 'desc' }
    })

    // Get statistics
    const totalLocations = await prisma.location.count({
      where: { deviceId: id }
    })

    const sosCount = await prisma.location.count({
      where: { deviceId: id, sos: true }
    })

    const insideCount = await prisma.location.count({
      where: { deviceId: id, geofenceStatus: 'INSIDE' }
    })

    const outsideCount = await prisma.location.count({
      where: { deviceId: id, geofenceStatus: 'OUTSIDE' }
    })

    // Check if online
    const isOnline = latestLocation 
      ? (new Date().getTime() - new Date(latestLocation.recordedAt).getTime()) <= 5 * 60 * 1000
      : false

    return NextResponse.json({
      data: {
        ...device,
        latestLocation: latestLocation ? {
          ...latestLocation,
          latitude: Number(latestLocation.latitude),
          longitude: Number(latestLocation.longitude)
        } : null,
        isOnline,
        statistics: {
          totalLocations,
          sosCount,
          insideCount,
          outsideCount
        }
      }
    })

  } catch (error) {
    console.error('Error fetching device:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const device = await prisma.device.findUnique({
      where: { deviceId: id }
    })

    if (!device) {
      return NextResponse.json(
        { error: 'Perangkat tidak ditemukan' },
        { status: 404 }
      )
    }

    await prisma.device.delete({
      where: { deviceId: id }
    })

    return NextResponse.json({ message: 'Perangkat berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting device:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
