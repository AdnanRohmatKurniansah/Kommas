import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Get latest location for device
    const location = await prisma.location.findFirst({
      where: { deviceId: id },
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

    return NextResponse.json({ data: location })

  } catch (error) {
    console.error('Error fetching device latest location:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
