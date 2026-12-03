import { StatCard } from '@/components/dashboard/StatCard'
import { RecentActivity } from '@/components/dashboard/RecentActivity'
import { ErrorState } from '@/components/shared/States'
import { Smartphone, Wifi, Siren, AlertTriangle } from 'lucide-react'
import { prisma } from '@/lib/prisma'

interface DashboardData {
  summary: {
    totalDevices: number
    onlineDevices: number
    sosActiveCount: number
    outsideGeofenceCount: number
  }
  recentLocations: Array<{
    id: number
    recordUuid: string
    latitude: number
    longitude: number
    geofenceStatus: string
    sos: boolean
    recordedAt: string
    device: {
      deviceId: string
      deviceName: string
      elderlyName?: string | null
      elderlyRoom?: string | null
    }
  }>
}

async function getDashboardData(): Promise<DashboardData | null> {
  try {
    const totalDevices = await prisma.device.count()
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
        if (timeDiff <= onlineThreshold) onlineDevices++
        if (latestLocation.sos) sosActiveCount++
        if (latestLocation.geofenceStatus === 'OUTSIDE') outsideGeofenceCount++
      }
    }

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

    return {
      summary: {
        totalDevices,
        onlineDevices,
        sosActiveCount,
        outsideGeofenceCount
      },
      recentLocations: recentLocations.map((loc) => ({
        id: loc.id,
        recordUuid: loc.recordUuid,
        latitude: Number(loc.latitude),
        longitude: Number(loc.longitude),
        geofenceStatus: loc.geofenceStatus,
        sos: loc.sos,
        recordedAt: loc.recordedAt.toISOString(),
        device: loc.device
      }))
    }
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return null
  }
}

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const data = await getDashboardData()

  if (!data) {
    return (
      <div>
        <div className="mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1 text-xs sm:text-sm">Sistem Pemantau Lokasi Lansia IoT</p>
        </div>
        <ErrorState message="Tidak dapat memuat data dashboard. Pastikan database sudah disetup dan server berjalan." />
      </div>
    )
  }

  const { summary, recentLocations } = data

  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1 text-xs sm:text-sm">Sistem Pemantau Lokasi Lansia IoT</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Perangkat"
          value={summary.totalDevices}
          icon={Smartphone}
          status="neutral"
          subtitle="Perangkat terdaftar"
        />
        <StatCard
          title="Online"
          value={summary.onlineDevices}
          icon={Wifi}
          status={summary.onlineDevices > 0 ? 'success' : 'neutral'}
          subtitle={`${summary.onlineDevices} dari ${summary.totalDevices} aktif`}
        />
        <StatCard
          title="Alert SOS"
          value={summary.sosActiveCount}
          icon={Siren}
          status={summary.sosActiveCount > 0 ? 'danger' : 'success'}
          subtitle={summary.sosActiveCount > 0 ? 'Memerlukan perhatian' : 'Tidak ada alert'}
        />
        <StatCard
          title="Di Luar Area"
          value={summary.outsideGeofenceCount}
          icon={AlertTriangle}
          status={summary.outsideGeofenceCount > 0 ? 'warning' : 'success'}
          subtitle={summary.outsideGeofenceCount > 0 ? 'Periksa lokasi' : 'Semua di area aman'}
        />
      </div>

      {/* Recent Activity */}
      <RecentActivity locations={recentLocations} />
    </div>
  )
}
