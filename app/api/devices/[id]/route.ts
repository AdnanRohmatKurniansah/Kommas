import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashToken } from '@/lib/auth'

export const dynamic = 'force-dynamic'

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
        elderlyName: true,
        elderlyAge: true,
        elderlyRoom: true,
        elderlyGender: true,
        elderlyNotes: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!device) {
      return NextResponse.json({ error: 'Device not found' }, { status: 404 })
    }

    // Get latest location
    const latestLocation = await prisma.location.findFirst({
      where: { deviceId: id },
      orderBy: [{ receivedAt: 'desc' }, { id: 'desc' }],
    })

    // Get statistics
    const totalLocations = await prisma.location.count({
      where: { deviceId: id },
    })

    const sosCount = await prisma.location.count({
      where: { deviceId: id, sos: true },
    })

    const insideCount = await prisma.location.count({
      where: { deviceId: id, geofenceStatus: 'INSIDE' },
    })

    const outsideCount = await prisma.location.count({
      where: { deviceId: id, geofenceStatus: 'OUTSIDE' },
    })

    // Check if online (last update within 2 minutes)
    const isOnline = latestLocation
      ? new Date().getTime() - new Date(latestLocation.receivedAt).getTime() <= 2 * 60 * 1000
      : false

    return NextResponse.json({
      data: {
        ...device,
        latestLocation: latestLocation
          ? {
              ...latestLocation,
              latitude: Number(latestLocation.latitude),
              longitude: Number(latestLocation.longitude),
            }
          : null,
        isOnline,
        statistics: {
          totalLocations,
          sosCount,
          insideCount,
          outsideCount,
        },
      },
    })
  } catch (error) {
    console.error('Error fetching device:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const device = await prisma.device.findUnique({
      where: { deviceId: id },
    })

    if (!device) {
      return NextResponse.json({ error: 'Perangkat tidak ditemukan' }, { status: 404 })
    }

    await prisma.device.delete({
      where: { deviceId: id },
    })

    return NextResponse.json({ message: 'Perangkat berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting device:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const {
      deviceName,
      deviceToken,
      elderlyName,
      elderlyAge,
      elderlyRoom,
      elderlyGender,
      elderlyNotes,
    } = body

    const existing = await prisma.device.findUnique({
      where: { deviceId: id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Perangkat tidak ditemukan' }, { status: 404 })
    }

    const dataToUpdate: any = {}

    if (deviceName !== undefined) {
      if (typeof deviceName !== 'string' || deviceName.trim().length === 0) {
        return NextResponse.json(
          { error: 'Nama perangkat tidak boleh kosong' },
          { status: 400 }
        )
      }
      dataToUpdate.deviceName = deviceName.trim()
    }

    if (deviceToken !== undefined && String(deviceToken).trim().length > 0) {
      if (typeof deviceToken !== 'string' || deviceToken.trim().length < 6) {
        return NextResponse.json(
          { error: 'Device token minimal 6 karakter' },
          { status: 400 }
        )
      }
      dataToUpdate.tokenHash = await hashToken(deviceToken.trim())
    }

    if (elderlyName !== undefined) {
      dataToUpdate.elderlyName = elderlyName ? String(elderlyName).trim() : null
    }

    if (elderlyAge !== undefined) {
      dataToUpdate.elderlyAge = elderlyAge ? parseInt(String(elderlyAge), 10) || null : null
    }

    if (elderlyRoom !== undefined) {
      dataToUpdate.elderlyRoom = elderlyRoom ? String(elderlyRoom).trim() : null
    }

    if (elderlyGender !== undefined) {
      dataToUpdate.elderlyGender = elderlyGender ? String(elderlyGender).trim() : null
    }

    if (elderlyNotes !== undefined) {
      dataToUpdate.elderlyNotes = elderlyNotes ? String(elderlyNotes).trim() : null
    }

    if (Object.keys(dataToUpdate).length === 0) {
      return NextResponse.json({ error: 'Tidak ada data yang diubah' }, { status: 400 })
    }

    const updated = await prisma.device.update({
      where: { deviceId: id },
      data: dataToUpdate,
      select: {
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

    return NextResponse.json({
      message: 'Data perangkat berhasil diperbarui',
      data: updated,
    })
  } catch (error) {
    console.error('Error updating device:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  return PUT(request, props)
}
