'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getTimeDifference, toCoord } from '@/lib/utils'
import { LoadingState, ErrorState, EmptyState } from '@/components/shared/States'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Smartphone,
  MapPin,
  Clock,
  Database,
  Siren,
  ArrowRight,
  PlusCircle,
  X,
  KeyRound,
  RefreshCw,
} from 'lucide-react'

interface Device {
  deviceId: string
  deviceName: string
  createdAt: string
  latestLocation?: {
    latitude: number | string
    longitude: number | string
    geofenceStatus: string
    sos: boolean
    recordedAt: string
  }
  totalLocations: number
  isOnline: boolean
}

function DeviceCard({ device }: { device: Device }) {
  const loc = device.latestLocation

  return (
    <Link href={`/devices/${device.deviceId}`}>
      <Card className="group hover:shadow-md hover:border-slate-300 transition-all duration-150 cursor-pointer h-full">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  device.isOnline ? 'bg-green-100' : 'bg-slate-100'
                }`}
              >
                <Smartphone
                  className={`h-4 w-4 ${device.isOnline ? 'text-green-600' : 'text-slate-400'}`}
                />
              </div>
              <div>
                <CardTitle className="text-sm font-semibold text-slate-900">
                  {device.deviceName}
                </CardTitle>
                <p className="text-xs text-slate-400 mt-0.5 font-mono">{device.deviceId}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className={`h-1.5 w-1.5 rounded-full ${
                  device.isOnline ? 'bg-green-500 animate-pulse' : 'bg-slate-300'
                }`}
              />
              <Badge variant={device.isOnline ? 'success' : 'secondary'}>
                {device.isOnline ? 'Online' : 'Offline'}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pb-4">
          {loc ? (
            <div className="space-y-2.5">
              {loc.sos && (
                <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
                  <Siren className="h-3.5 w-3.5 text-red-600 animate-pulse" />
                  <span className="text-xs font-semibold text-red-700">SOS AKTIF</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Geofence</span>
                <Badge
                  variant={
                    loc.geofenceStatus === 'INSIDE'
                      ? 'success'
                      : loc.geofenceStatus === 'OUTSIDE'
                      ? 'warning'
                      : 'secondary'
                  }
                >
                  {loc.geofenceStatus}
                </Badge>
              </div>

              <div className="flex items-start gap-2 pt-1 border-t border-slate-100">
                <MapPin className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                <span className="font-mono text-xs text-slate-600">
                  {toCoord(loc.latitude, 5)}, {toCoord(loc.longitude, 5)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="text-xs text-slate-600">{getTimeDifference(loc.recordedAt)}</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-slate-400">
              <MapPin className="h-6 w-6 mb-2 opacity-30" />
              <p className="text-xs">Belum ada data lokasi</p>
            </div>
          )}

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Database className="h-3 w-3" />
              <span>{device.totalLocations} record</span>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" />
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)

  // Form states
  const [newDeviceId, setNewDeviceId] = useState('')
  const [newDeviceName, setNewDeviceName] = useState('')
  const [newDeviceToken, setNewDeviceToken] = useState('SECRET_TOKEN_GPS001')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const fetchDevices = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await fetch('/api/devices')
      if (!res.ok) throw new Error('Gagal mengambil daftar perangkat')
      const data = await res.json()
      setDevices(data.data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat perangkat')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDevices()
    const interval = setInterval(fetchDevices, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError('')

    try {
      const res = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: newDeviceId,
          deviceName: newDeviceName,
          deviceToken: newDeviceToken,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menambahkan perangkat')
      }

      setShowAddModal(false)
      setNewDeviceId('')
      setNewDeviceName('')
      await fetchDevices()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setSubmitting(false)
    }
  }

  const generateRandomToken = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let token = 'TOKEN_'
    for (let i = 0; i < 10; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setNewDeviceToken(token)
  }

  const onlineCount = devices.filter((d) => d.isOnline).length

  return (
    <div>
      <PageHeader
        total={devices.length}
        online={onlineCount}
        onOpenAdd={() => setShowAddModal(true)}
        onRefresh={fetchDevices}
        loading={loading}
      />

      {loading && devices.length === 0 ? (
        <LoadingState message="Memuat daftar perangkat..." />
      ) : error && devices.length === 0 ? (
        <ErrorState message={error} onRetry={fetchDevices} />
      ) : devices.length === 0 ? (
        <EmptyState
          title="Belum ada perangkat"
          description="Tambahkan perangkat baru untuk mulai monitoring"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {devices.map((device) => (
            <DeviceCard key={device.deviceId} device={device} />
          ))}
        </div>
      )}

      {/* Add Device Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <PlusCircle className="h-4 w-4 text-blue-600" />
                <h3 className="font-semibold text-slate-900 text-sm">Tambah Perangkat Baru</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddDevice} className="p-4 space-y-4">
              {formError && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Device ID (Identitas Unik)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: GPS002"
                  value={newDeviceId}
                  onChange={(e) => setNewDeviceId(e.target.value.toUpperCase())}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Perangkat
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Kendaraan Kurir A"
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Device Secret Token
                  </label>
                  <button
                    type="button"
                    onClick={generateRandomToken}
                    className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <KeyRound className="h-3 w-3" /> Acak Token
                  </button>
                </div>
                <input
                  type="text"
                  value={newDeviceToken}
                  onChange={(e) => setNewDeviceToken(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Token ini digunakan firmware ESP32 untuk autentikasi kirim data.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setShowAddModal(false)}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="flex-1"
                  disabled={submitting}
                >
                  {submitting ? 'Menyimpan...' : 'Simpan Perangkat'}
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
  total,
  online,
  onOpenAdd,
  onRefresh,
  loading,
}: {
  total: number
  online: number
  onOpenAdd: () => void
  onRefresh: () => void
  loading: boolean
}) {
  return (
    <div className="mb-6 flex items-start justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Perangkat</h1>
        <p className="text-slate-500 mt-1 text-sm">
          {total > 0 ? `${total} terdaftar · ${online} online` : 'Kelola perangkat GPS Tracker'}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={loading}
          className="gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
        <Button
          size="sm"
          onClick={onOpenAdd}
          className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          Tambah Perangkat
        </Button>
      </div>
    </div>
  )
}
