'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatDateTime, getTimeDifference, formatCoordinate, toCoord } from '@/lib/utils'
import { LoadingState, ErrorState } from '@/components/shared/States'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft,
  Smartphone,
  MapPin,
  Clock,
  Database,
  Siren,
  ShieldCheck,
  ShieldAlert,
  Trash2,
  Layers,
  Pencil,
  X,
  KeyRound,
  CheckCircle,
} from 'lucide-react'

interface DeviceDetail {
  deviceId: string
  deviceName: string
  createdAt: string
  updatedAt: string
  latestLocation?: {
    id: number
    latitude: number | string
    longitude: number | string
    geofenceStatus: string
    sos: boolean
    recordedAt: string
  }
  isOnline: boolean
  statistics: {
    totalLocations: number
    sosCount: number
    insideCount: number
    outsideCount: number
  }
}

interface Location {
  id: number
  latitude: number | string
  longitude: number | string
  geofenceStatus: string
  sos: boolean
  recordedAt: string
}

export default function DeviceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = (params?.id as string) || ''

  const [device, setDevice] = useState<DeviceDetail | null>(null)
  const [recentLocations, setRecentLocations] = useState<Location[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Edit modal states
  const [showEditModal, setShowEditModal] = useState(false)
  const [editName, setEditName] = useState('')
  const [editToken, setEditToken] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)
  const [editError, setEditError] = useState('')
  const [editSuccess, setEditSuccess] = useState('')

  const openEditModal = () => {
    if (device) {
      setEditName(device.deviceName)
      setEditToken('')
      setEditError('')
      setShowEditModal(true)
    }
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editName.trim()) {
      setEditError('Nama perangkat wajib diisi')
      return
    }

    try {
      setSavingEdit(true)
      setEditError('')

      const payload: { deviceName: string; deviceToken?: string } = {
        deviceName: editName.trim(),
      }

      if (editToken.trim()) {
        if (editToken.trim().length < 6) {
          setEditError('Token perangkat minimal 6 karakter')
          setSavingEdit(false)
          return
        }
        payload.deviceToken = editToken.trim()
      }

      const res = await fetch(`/api/devices/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Gagal memperbarui perangkat')
      }

      setShowEditModal(false)
      setEditSuccess('Data perangkat berhasil diperbarui')
      setTimeout(() => setEditSuccess(''), 4000)
      await fetchDeviceDetail()
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setSavingEdit(false)
    }
  }

  const fetchDeviceDetail = async () => {
    if (!id) return
    try {
      setLoading(true)
      setError(null)

      // Fetch device detail
      const deviceRes = await fetch(`/api/devices/${id}`)
      if (!deviceRes.ok) {
        if (deviceRes.status === 404) {
          throw new Error('Perangkat tidak ditemukan')
        }
        throw new Error('Gagal mengambil data perangkat')
      }
      const deviceData = await deviceRes.json()
      setDevice(deviceData.data)

      // Fetch recent locations
      const locRes = await fetch(`/api/locations?deviceId=${id}&limit=20`)
      if (locRes.ok) {
        const locData = await locRes.json()
        setRecentLocations(locData.data || [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat detail perangkat')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDeviceDetail()
  }, [id])

  const handleDelete = async () => {
    if (!confirm(`Apakah Anda yakin ingin menghapus perangkat ${device?.deviceName} (${id})? Semua riwayat lokasi perangkat ini akan dihapus.`)) {
      return
    }

    try {
      setDeleting(true)
      const res = await fetch(`/api/devices/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        throw new Error('Gagal menghapus perangkat')
      }
      router.push('/devices')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal menghapus perangkat')
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div>
        <Link href="/devices" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 mb-4">
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Perangkat
        </Link>
        <LoadingState message="Memuat detail perangkat..." />
      </div>
    )
  }

  if (error || !device) {
    return (
      <div>
        <Link href="/devices" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 mb-4">
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Perangkat
        </Link>
        <ErrorState message={error || 'Perangkat tidak ditemukan'} onRetry={fetchDeviceDetail} />
      </div>
    )
  }

  return (
    <div>
      {/* Back Link & Header */}
      <div className="mb-6">
        <Link
          href="/devices"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Perangkat
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${
                device.isOnline ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
              }`}
            >
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{device.deviceName}</h1>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{device.deviceId}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={device.isOnline ? 'success' : 'secondary'} className="gap-1.5 px-3 py-1">
              <span
                className={`h-2 w-2 rounded-full ${
                  device.isOnline ? 'bg-green-500 animate-pulse' : 'bg-slate-400'
                }`}
              />
              {device.isOnline ? 'Online' : 'Offline'}
            </Badge>

            <Button
              variant="outline"
              size="sm"
              onClick={openEditModal}
              className="gap-1.5 border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5 text-slate-500" />
              Edit
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDelete}
              disabled={deleting}
              className="text-red-600 border-red-200 hover:bg-red-50 gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? 'Menghapus...' : 'Hapus'}
            </Button>
          </div>
        </div>

        {editSuccess && (
          <div className="mt-4 flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-xs text-green-800">
            <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
            <span>{editSuccess}</span>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <Database className="h-3.5 w-3.5" />
              <span>Total Titik</span>
            </div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">
              {device.statistics.totalLocations}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-green-600 mb-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Dalam Area</span>
            </div>
            <p className="text-2xl font-bold text-green-700 tabular-nums">
              {device.statistics.insideCount}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-amber-600 mb-1">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Luar Area</span>
            </div>
            <p className="text-2xl font-bold text-amber-700 tabular-nums">
              {device.statistics.outsideCount}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-rose-600 mb-1">
              <Siren className="h-3.5 w-3.5" />
              <span>Sinyal SOS</span>
            </div>
            <p className="text-2xl font-bold text-rose-700 tabular-nums">
              {device.statistics.sosCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Latest Location Card */}
      {device.latestLocation ? (
        <Card className="mb-6">
          <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <MapPin className="h-4 w-4 text-blue-600" />
              Posisi Terakhir
            </CardTitle>
            <Link href="/map">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <Layers className="h-3.5 w-3.5" /> Buka di Peta
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-slate-500">Koordinat</p>
                <p className="text-sm font-mono text-slate-900 mt-1 font-semibold">
                  {formatCoordinate(device.latestLocation.latitude, 'lat')},{' '}
                  {formatCoordinate(device.latestLocation.longitude, 'lon')}
                </p>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  ({toCoord(device.latestLocation.latitude, 6)}, {toCoord(device.latestLocation.longitude, 6)})
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Status Geofence & SOS</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    variant={
                      device.latestLocation.geofenceStatus === 'INSIDE'
                        ? 'success'
                        : device.latestLocation.geofenceStatus === 'OUTSIDE'
                        ? 'warning'
                        : 'secondary'
                    }
                  >
                    {device.latestLocation.geofenceStatus}
                  </Badge>
                  {device.latestLocation.sos && (
                    <Badge variant="destructive" className="gap-1">
                      <Siren className="h-3 w-3" /> SOS AKTIF
                    </Badge>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500">Waktu Rekam</p>
                <p className="text-sm text-slate-900 mt-1">
                  {getTimeDifference(device.latestLocation.recordedAt)}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatDateTime(device.latestLocation.recordedAt)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-6">
          <CardContent className="p-8 text-center text-slate-400">
            <MapPin className="h-8 w-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Belum ada data posisi untuk perangkat ini</p>
          </CardContent>
        </Card>
      )}

      {/* Recent Locations Table */}
      <Card>
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-500" />
            Riwayat 20 Lokasi Terakhir
          </CardTitle>
          <Link
            href={`/history?deviceId=${device.deviceId}`}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
          >
            Lihat Semua Riwayat →
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {recentLocations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-medium text-slate-500">Waktu</th>
                    <th className="px-4 py-2.5 text-left font-medium text-slate-500">Koordinat</th>
                    <th className="px-4 py-2.5 text-left font-medium text-slate-500">Geofence</th>
                    <th className="px-4 py-2.5 text-left font-medium text-slate-500">SOS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentLocations.map((loc) => (
                    <tr key={loc.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 text-slate-700 whitespace-nowrap">
                        {formatDateTime(loc.recordedAt)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-900 whitespace-nowrap">
                        {toCoord(loc.latitude, 6)}, {toCoord(loc.longitude, 6)}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <Badge
                          variant={
                            loc.geofenceStatus === 'INSIDE'
                              ? 'success'
                              : loc.geofenceStatus === 'OUTSIDE'
                              ? 'warning'
                              : 'secondary'
                          }
                          className="text-[10px] py-0"
                        >
                          {loc.geofenceStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {loc.sos ? (
                          <Badge variant="destructive" className="text-[10px] py-0">
                            SOS
                          </Badge>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 text-xs">
              Belum ada riwayat lokasi
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Device Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-blue-600" />
                <h3 className="font-semibold text-slate-900 text-sm">Edit Data Perangkat</h3>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Device ID
                </label>
                <input
                  type="text"
                  value={device.deviceId}
                  disabled
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg bg-slate-50 text-slate-500 cursor-not-allowed"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  ID perangkat bersifat unik dan terhubung ke perangkat keras.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Perangkat <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Contoh: GPS Tracker Lansia - Bpk. Slamet"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Update Token Baru (Opsional)
                </label>
                <input
                  type="text"
                  value={editToken}
                  onChange={(e) => setEditToken(e.target.value)}
                  placeholder="Kosongkan jika tidak ingin mengubah token"
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Hanya isi jika ingin mengganti secret token autentikasi perangkat.
                </p>
              </div>

              {editError && (
                <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">
                  {editError}
                </p>
              )}

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={savingEdit}
                  className="flex-1"
                >
                  {savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
