'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatDateTime, getTimeDifference, formatCoordinate, toCoord } from '@/lib/utils'
import { ErrorState } from '@/components/shared/States'
import { DeviceDetailSkeleton } from '@/components/ui/skeleton'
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
  CheckCircle,
  Home,
  User,
  HeartPulse,
} from 'lucide-react'

interface DeviceDetail {
  deviceId: string
  deviceName: string
  elderlyName?: string | null
  elderlyAge?: number | null
  elderlyRoom?: string | null
  elderlyGender?: string | null
  elderlyNotes?: string | null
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
  const [editElderlyName, setEditElderlyName] = useState('')
  const [editElderlyAge, setEditElderlyAge] = useState('')
  const [editElderlyRoom, setEditElderlyRoom] = useState('')
  const [editElderlyGender, setEditElderlyGender] = useState('Laki-laki')
  const [editElderlyNotes, setEditElderlyNotes] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)
  const [editError, setEditError] = useState('')
  const [editSuccess, setEditSuccess] = useState('')

  const openEditModal = () => {
    if (device) {
      setEditName(device.deviceName)
      setEditToken('')
      setEditElderlyName(device.elderlyName || '')
      setEditElderlyAge(device.elderlyAge ? String(device.elderlyAge) : '')
      setEditElderlyRoom(device.elderlyRoom || '')
      setEditElderlyGender(device.elderlyGender || 'Laki-laki')
      setEditElderlyNotes(device.elderlyNotes || '')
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

      const payload: any = {
        deviceName: editName.trim(),
        elderlyName: editElderlyName.trim() || null,
        elderlyAge: editElderlyAge ? parseInt(editElderlyAge, 10) || null : null,
        elderlyRoom: editElderlyRoom.trim() || null,
        elderlyGender: editElderlyGender || null,
        elderlyNotes: editElderlyNotes.trim() || null,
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
      setEditSuccess('Data perangkat & lansia berhasil diperbarui')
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
    if (
      !confirm(
        `Apakah Anda yakin ingin menghapus perangkat ${device?.deviceName} (${id})? Semua riwayat lokasi perangkat ini akan dihapus.`
      )
    ) {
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
    } finally {
      setDeleting(false)
    }
  }

  if (loading && !device) {
    return (
      <div>
        <Link
          href="/devices"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 mb-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Perangkat
        </Link>
        <DeviceDetailSkeleton />
      </div>
    )
  }

  if (error || !device) {
    return (
      <div>
        <Link
          href="/devices"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 mb-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Perangkat
        </Link>
        <ErrorState
          message={error || 'Perangkat tidak ditemukan'}
          onRetry={fetchDeviceDetail}
        />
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
              className={`flex h-12 w-12 items-center justify-center rounded-2xl shrink-0 ${
                device.isOnline ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
              }`}
            >
              <Smartphone className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {device.deviceName}
              </h1>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{device.deviceId}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={device.isOnline ? 'success' : 'secondary'}
              className="gap-1.5 px-3 py-1 text-xs"
            >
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
              Edit Data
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

      {/* Profil Lansia Banner Card */}
      <Card className="mb-6 border-amber-200/90 bg-gradient-to-r from-amber-50/90 via-amber-50/50 to-orange-50/30 overflow-hidden shadow-xs">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-amber-100 text-amber-900 border border-amber-300 text-3xl sm:text-4xl shadow-inner shrink-0">
              🧓
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs uppercase font-bold tracking-wider text-amber-700 bg-amber-200/60 px-2 py-0.5 rounded">
                  Penerima Manfaat / Lansia
                </span>
                {device.elderlyGender && (
                  <span className="text-xs text-amber-800 font-medium bg-amber-100 px-2 py-0.5 rounded">
                    {device.elderlyGender}
                  </span>
                )}
                {device.elderlyAge && (
                  <span className="text-xs text-amber-800 font-bold bg-amber-100 px-2 py-0.5 rounded">
                    {device.elderlyAge} Tahun
                  </span>
                )}
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {device.elderlyName || (
                  <span className="text-slate-400 italic">Nama Lansia Belum Diatur</span>
                )}
              </h2>

              <div className="flex items-center gap-2 mt-2 text-xs sm:text-sm text-slate-700">
                <Home className="h-4 w-4 text-amber-700 shrink-0" />
                <span className="font-medium">
                  {device.elderlyRoom || 'Lokasi Wisma / Kamar belum ditentukan'}
                </span>
              </div>

              {device.elderlyNotes && (
                <div className="mt-3 p-2.5 bg-white/80 border border-amber-200/60 rounded-xl text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold text-amber-900">Catatan Khusus / Medis: </span>
                  {device.elderlyNotes}
                </div>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={openEditModal}
              className="border-amber-300 text-amber-900 bg-white hover:bg-amber-100/50 text-xs shrink-0 mt-2 sm:mt-0"
            >
              <Pencil className="h-3 w-3 mr-1.5" /> Ubah Data Lansia
            </Button>
          </div>
        </CardContent>
      </Card>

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
                  ({toCoord(device.latestLocation.latitude, 6)},{' '}
                  {toCoord(device.latestLocation.longitude, 6)})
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
                    <Badge variant="destructive" className="gap-1 animate-pulse">
                      <Siren className="h-3 w-3" />
                      SOS
                    </Badge>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500">Waktu Rekam</p>
                <p className="text-sm text-slate-900 mt-1 font-medium">
                  {formatDateTime(device.latestLocation.recordedAt)}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {getTimeDifference(device.latestLocation.recordedAt)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-6">
          <CardContent className="flex flex-col items-center justify-center py-10 text-slate-400">
            <MapPin className="h-8 w-8 mb-2 opacity-30" />
            <p className="text-sm font-medium">Belum ada data koordinat lokasi</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Data akan muncul secara real-time saat modul GPS mengirimkan koordinat.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Recent Locations Table */}
      <Card>
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-500" />
            20 Riwayat Titik Terakhir
          </CardTitle>
          <Link href={`/history?deviceId=${id}`}>
            <Button variant="outline" size="sm" className="text-xs">
              Lihat Semua di Riwayat
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {recentLocations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-slate-400 text-xs">
              Belum ada riwayat tercatat.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wide">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Waktu</th>
                    <th className="px-4 py-2.5 font-semibold">Koordinat</th>
                    <th className="px-4 py-2.5 font-semibold">Geofence</th>
                    <th className="px-4 py-2.5 font-semibold">SOS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentLocations.map((loc) => (
                    <tr key={loc.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-2.5 text-slate-700 whitespace-nowrap">
                        {formatDateTime(loc.recordedAt)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-600">
                        {toCoord(loc.latitude, 5)}, {toCoord(loc.longitude, 5)}
                      </td>
                      <td className="px-4 py-2.5">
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
                      </td>
                      <td className="px-4 py-2.5">
                        {loc.sos ? (
                          <Badge variant="destructive" className="gap-1">
                            <Siren className="h-2.5 w-2.5" /> SOS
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
          )}
        </CardContent>
      </Card>

      {/* Edit Device & Lansia Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 my-8">
            <div className="flex items-center justify-between p-4 px-6 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-blue-600" />
                <h3 className="font-semibold text-slate-900 text-sm sm:text-base">
                  Edit Data Perangkat & Lansia
                </h3>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {editError && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                  {editError}
                </div>
              )}

              {/* Perangkat Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100">
                  <Smartphone className="h-4 w-4 text-slate-500" />
                  <span className="text-xs font-semibold text-slate-800 uppercase tracking-wide">
                    Identitas Perangkat
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nama Perangkat <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Contoh: Pemantau Lokasi Lansia - 01"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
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
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Token rahasia yang digunakan ESP32 untuk autentikasi kirim data.
                  </p>
                </div>
              </div>

              {/* Lansia Section */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-1.5 pb-1 border-b border-amber-200">
                  <span className="text-sm">🧓</span>
                  <span className="text-xs font-semibold text-amber-900 uppercase tracking-wide">
                    Data Lansia (Penerima Manfaat)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nama Lengkap Lansia
                    </label>
                    <input
                      type="text"
                      value={editElderlyName}
                      onChange={(e) => setEditElderlyName(e.target.value)}
                      placeholder="Contoh: Mbah Sumiati"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Usia (Tahun)
                    </label>
                    <input
                      type="number"
                      value={editElderlyAge}
                      onChange={(e) => setEditElderlyAge(e.target.value)}
                      placeholder="72"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Wisma / Kamar
                    </label>
                    <input
                      type="text"
                      value={editElderlyRoom}
                      onChange={(e) => setEditElderlyRoom(e.target.value)}
                      placeholder="Contoh: Wisma Melati - Kamar 03"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Jenis Kelamin
                    </label>
                    <select
                      value={editElderlyGender}
                      onChange={(e) => setEditElderlyGender(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Catatan Khusus / Medis
                  </label>
                  <textarea
                    rows={2}
                    value={editElderlyNotes}
                    onChange={(e) => setEditElderlyNotes(e.target.value)}
                    placeholder="Contoh: Demensia ringan, riwayat sering jalan keluar paviliun..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setShowEditModal(false)}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={savingEdit}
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
