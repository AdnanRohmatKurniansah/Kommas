'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { LoadingState, ErrorState } from '@/components/shared/States'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { toCoord } from '@/lib/utils'
import {
  Layers,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Siren,
  Smartphone,
  PlusCircle,
  X,
  Send,
} from 'lucide-react'

const Map = dynamic(
  () => import('@/components/maps/Map').then((mod) => mod.Map),
  {
    ssr: false,
    loading: () => (
      <div className="h-[380px] sm:h-[460px] lg:h-[540px] flex items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-400">Memuat modul peta...</p>
      </div>
    ),
  }
)

interface Location {
  id: number
  latitude: number | string
  longitude: number | string
  geofenceStatus: string
  sos: boolean
  recordedAt: string
  device: {
    deviceId: string
    deviceName: string
    elderlyName?: string | null
    elderlyRoom?: string | null
    elderlyAge?: number | null
  }
}

interface Geofence {
  id: number
  name: string
  polygon: Array<{ lat: number; lon: number }>
  isActive: boolean
}

const DEFAULT_GEOFENCE = [
  { lat: -7.82760, lon: 110.39110 },
  { lat: -7.82745, lon: 110.39195 },
  { lat: -7.82795, lon: 110.39240 },
  { lat: -7.82858, lon: 110.39235 },
  { lat: -7.82855, lon: 110.39115 },
]

export default function MapPage() {
  const [locations, setLocations] = useState<Location[]>([])
  const [geofencePolygon, setGeofencePolygon] = useState<Array<{ lat: number; lon: number }>>(DEFAULT_GEOFENCE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [refreshing, setRefreshing] = useState(false)
  const [showSimulateModal, setShowSimulateModal] = useState(false)

  // Simulation form states
  const [simDeviceId, setSimDeviceId] = useState('GPS001')
  const [simLat, setSimLat] = useState('-7.828094')
  const [simLon, setSimLon] = useState('110.391509')
  const [simStatus, setSimStatus] = useState<'INSIDE' | 'OUTSIDE'>('INSIDE')
  const [simSos, setSimSos] = useState(false)
  const [simSubmitting, setSimSubmitting] = useState(false)
  const [simSuccessMsg, setSimSuccessMsg] = useState('')
  const [simErrorMsg, setSimErrorMsg] = useState('')

  const fetchData = async (manual = false) => {
    try {
      setError(null)
      if (manual) setRefreshing(true)

      // Parallel fetch locations and geofence (no-store to guarantee live coordinates)
      const [locRes, geoRes] = await Promise.all([
        fetch('/api/locations/latest', { cache: 'no-store' }),
        fetch('/api/geofences', { cache: 'no-store' }).catch(() => null),
      ])

      if (locRes.ok) {
        const locData = await locRes.json()
        setLocations(locData.data || [])
      } else {
        throw new Error('Gagal mengambil data lokasi terbaru')
      }

      if (geoRes && geoRes.ok) {
        const geoData = await geoRes.json()
        if (geoData.data && geoData.data.length > 0) {
          const active = geoData.data.find((g: Geofence) => g.isActive) || geoData.data[0]
          if (active && Array.isArray(active.polygon) && active.polygon.length >= 3) {
            setGeofencePolygon(active.polygon)
          }
        }
      }

      setLastUpdate(new Date())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(() => fetchData(), 10000)
    return () => clearInterval(interval)
  }, [])

  const handleSimulateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSimSubmitting(true)
    setSimSuccessMsg('')
    setSimErrorMsg('')

    try {
      const res = await fetch('/api/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device_id: simDeviceId,
          device_token: 'SECRET_TOKEN_GPS001',
          latitude: parseFloat(simLat),
          longitude: parseFloat(simLon),
          geofence_status: simStatus,
          sos: simSos,
          recorded_at: new Date().toISOString(),
        }),
      })

      const result = await res.json()
      if (!res.ok) {
        throw new Error(result.error || 'Gagal mengirim data lokasi')
      }

      setSimSuccessMsg('Data lokasi berhasil dikirim dan disimpan!')
      await fetchData()
      setTimeout(() => {
        setShowSimulateModal(false)
        setSimSuccessMsg('')
      }, 1200)
    } catch (err) {
      setSimErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setSimSubmitting(false)
    }
  }

  const inside = locations.filter((l) => l.geofenceStatus === 'INSIDE').length
  const outside = locations.filter((l) => l.geofenceStatus === 'OUTSIDE').length
  const sos = locations.filter((l) => l.sos).length

  return (
    <div>
      <PageHeader
        lastUpdate={lastUpdate}
        refreshing={refreshing || loading}
        onRefresh={() => fetchData(true)}
        onOpenSimulate={() => setShowSimulateModal(true)}
      />

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => fetchData(true)} className="underline font-medium ml-2">
            Coba lagi
          </button>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100">
              <CheckCircle className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Di Dalam Area</p>
              <p className="text-xl font-bold text-slate-900 tabular-nums">{inside}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-100">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Di Luar Area</p>
              <p className="text-xl font-bold text-yellow-700 tabular-nums">{outside}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100">
              <Siren className="h-4 w-4 text-red-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Alert SOS</p>
              <p className="text-xl font-bold text-red-700 tabular-nums">{sos}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Map Container */}
      <Card className="mb-6 overflow-hidden">
        <CardHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Layers className="h-4 w-4 text-slate-500" />
              Peta Real-time ({locations.length} Perangkat Aktif)
            </CardTitle>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 inline-block" />
                INSIDE
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500 inline-block" />
                OUTSIDE
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500 inline-block" />
                SOS
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Map locations={locations} geofencePolygon={geofencePolygon} />
        </CardContent>
      </Card>

      {/* Device List */}
      {locations.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-slate-500" />
              Daftar Perangkat Terpantau
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {locations.map((location, i) => (
                <div key={location.id}>
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-sm font-medium text-slate-900">
                          {location.device?.deviceName || 'Perangkat'}
                        </p>
                        {location.device?.elderlyName && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                            🧓 {location.device.elderlyName}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-slate-500 mt-0.5">
                        {toCoord(location.latitude, 5)}, {toCoord(location.longitude, 5)}
                        {location.device?.elderlyRoom ? ` • ${location.device.elderlyRoom}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {location.sos && (
                        <Badge variant="destructive" className="gap-1">
                          <Siren className="h-3 w-3" />
                          SOS
                        </Badge>
                      )}
                      <Badge
                        variant={
                          location.geofenceStatus === 'INSIDE'
                            ? 'success'
                            : location.geofenceStatus === 'OUTSIDE'
                            ? 'warning'
                            : 'secondary'
                        }
                      >
                        {location.geofenceStatus}
                      </Badge>
                    </div>
                  </div>
                  {i < locations.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Simulation Modal */}
      {showSimulateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Send className="h-4 w-4 text-blue-600" />
                <h3 className="font-semibold text-slate-900 text-sm">Kirim Data Lokasi Uji Coba</h3>
              </div>
              <button
                onClick={() => setShowSimulateModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSimulateSubmit} className="p-4 space-y-4">
              {simSuccessMsg && (
                <div className="p-3 bg-green-50 text-green-700 text-xs rounded-lg border border-green-200">
                  {simSuccessMsg}
                </div>
              )}
              {simErrorMsg && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
                  {simErrorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Device ID</label>
                <input
                  type="text"
                  value={simDeviceId}
                  onChange={(e) => setSimDeviceId(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Latitude</label>
                  <input
                    type="number"
                    step="any"
                    value={simLat}
                    onChange={(e) => setSimLat(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Longitude</label>
                  <input
                    type="number"
                    step="any"
                    value={simLon}
                    onChange={(e) => setSimLon(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Status Geofence</label>
                  <select
                    value={simStatus}
                    onChange={(e) => setSimStatus(e.target.value as 'INSIDE' | 'OUTSIDE')}
                    className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="INSIDE">INSIDE (Aman)</option>
                    <option value="OUTSIDE">OUTSIDE (Keluar)</option>
                  </select>
                </div>
                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700 pb-2">
                    <input
                      type="checkbox"
                      checked={simSos}
                      onChange={(e) => setSimSos(e.target.checked)}
                      className="rounded border-slate-300 text-red-600 focus:ring-red-500 h-4 w-4"
                    />
                    <span>SOS Aktif</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setShowSimulateModal(false)}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="flex-1 gap-1.5"
                  disabled={simSubmitting}
                >
                  <Send className="h-3.5 w-3.5" />
                  {simSubmitting ? 'Mengirim...' : 'Kirim Sekarang'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function PageHeader({
  lastUpdate,
  refreshing,
  onRefresh,
  onOpenSimulate,
}: {
  lastUpdate: Date
  refreshing: boolean
  onRefresh: () => void
  onOpenSimulate: () => void
}) {
  return (
    <div className="mb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Peta Monitoring</h1>
        <p className="text-slate-500 mt-0.5 text-xs sm:text-sm">
          Real-time tracking · Update: {lastUpdate.toLocaleTimeString('id-ID')}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenSimulate}
          className="gap-2 text-blue-600 border-blue-200 hover:bg-blue-50 flex-1 sm:flex-initial"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          Kirim Data Uji Coba
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={refreshing}
          className="gap-2 flex-1 sm:flex-initial"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>
    </div>
  )
}
