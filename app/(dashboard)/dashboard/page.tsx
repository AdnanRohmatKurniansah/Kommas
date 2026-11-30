import { StatCard } from '@/components/dashboard/StatCard'
import { RecentActivity } from '@/components/dashboard/RecentActivity'
import { ErrorState } from '@/components/shared/States'
import { Smartphone, Wifi, Siren, AlertTriangle } from 'lucide-react'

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
    }
  }>
}

async function getDashboardData(): Promise<DashboardData | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/dashboard`,
      { cache: 'no-store' }
    )
    if (!res.ok) return null
    const data = await res.json()
    return data.data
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
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1 text-sm">Monitoring GPS Tracker IoT</p>
        </div>
        <ErrorState message="Tidak dapat memuat data dashboard. Pastikan database sudah disetup dan server berjalan." />
      </div>
    )
  }

  const { summary, recentLocations } = data

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1 text-sm">Monitoring GPS Tracker IoT</p>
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
