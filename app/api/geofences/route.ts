import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const geofences = await prisma.geofence.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        deviceId: true,
        polygon: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ data: geofences })

  } catch (error) {
    console.error('Error fetching geofences:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, deviceId, polygon, isActive = true } = body

    // Validation
    if (!name || !polygon || !Array.isArray(polygon)) {
      return NextResponse.json(
        { error: 'Missing required fields: name, polygon' },
        { status: 400 }
      )
    }

    if (polygon.length < 3) {
      return NextResponse.json(
        { error: 'Polygon must have at least 3 points' },
        { status: 400 }
      )
    }

    if (isActive) {
      await prisma.geofence.updateMany({
        where: deviceId
          ? { deviceId, isActive: true }
          : { isActive: true },
        data: { isActive: false },
      })
    }

    const geofence = await prisma.geofence.create({
      data: {
        name,
        deviceId: deviceId || null,
        polygon,
        isActive,
      }
    })

    return NextResponse.json({ data: geofence }, { status: 201 })

  } catch (error) {
    console.error('Error creating geofence:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
