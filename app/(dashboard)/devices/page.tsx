'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getTimeDifference, toCoord } from '@/lib/utils'
import { ErrorState, EmptyState } from '@/components/shared/States'
import { DeviceCardsSkeleton } from '@/components/ui/skeleton'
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
  Pencil,
  CheckCircle,
  User,
  Home,
} from 'lucide-react'

interface Device {
  deviceId: string
  deviceName: string
  elderlyName?: string | null
  elderlyAge?: number | null
  elderlyRoom?: string | null
  elderlyGender?: string | null
  elderlyNotes?: string | null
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

function DeviceCard({
  device,
  onEdit,
}: {
  device: Device
  onEdit?: (device: Device) => void
}) {
  const loc = device.latestLocation

  return (
    <Link href={`/devices/${device.deviceId}`}>
      <Card className="group hover:shadow-md hover:border-slate-300 transition-all duration-150 cursor-pointer h-full flex flex-col justify-between">
        <div>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${
                    device.isOnline ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {device.deviceName}
                  </CardTitle>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">{device.deviceId}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge variant={device.isOnline ? 'success' : 'secondary'}>
                  {device.isOnline ? 'Online' : 'Offline'}
                </Badge>
                {onEdit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      onEdit(device)
                    }}
                    className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                    title="Edit Data Perangkat & Lansia"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </CardHeader>

          {/* Elderly Info Box */}
          <div className="mx-6 mb-3 p-3 bg-amber-50/80 border border-amber-200/80 rounded-xl">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-base shrink-0">🧓</span>
                <span className="text-xs font-bold text-amber-950 truncate">
                  {device.elderlyName || 'Lansia belum diatur'}
                </span>
              </div>
              {device.elderlyAge && (
                <span className="text-[11px] font-semibold text-amber-800 bg-amber-200/60 px-1.5 py-0.5 rounded shrink-0">
                  {device.elderlyAge} thn
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-amber-800/80">
              <Home className="h-3 w-3 shrink-0 text-amber-600" />
              <span className="truncate">{device.elderlyRoom || 'Kamar / Wisma -'}</span>
              {device.elderlyGender && <span>• {device.elderlyGender}</span>}
            </div>
            {device.elderlyNotes && (
              <p className="mt-1.5 text-[10px] text-amber-900/70 italic line-clamp-1 border-t border-amber-200/60 pt-1">
                Catatan: {device.elderlyNotes}
              </p>
            )}
          </div>

          <CardContent className="pb-3">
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
              <div className="flex flex-col items-center justify-center py-5 text-slate-400">
                <MapPin className="h-6 w-6 mb-1.5 opacity-30" />
                <p className="text-xs">Belum ada data lokasi</p>
              </div>
            )}
          </CardContent>
        </div>

        <div className="px-6 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Database className="h-3.5 w-3.5" />
            <span>{device.totalLocations} titik lokasi</span>
          </div>
          <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
        </div>
      </Card>
    </Link>
  )
}

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)

  // Add Form states
  const [newDeviceId, setNewDeviceId] = useState('')
  const [newDeviceName, setNewDeviceName] = useState('')
  const [newDeviceToken, setNewDeviceToken] = useState('SECRET_TOKEN_GPS001')
  const [newElderlyName, setNewElderlyName] = useState('')
  const [newElderlyAge, setNewElderlyAge] = useState('')
  const [newElderlyRoom, setNewElderlyRoom] = useState('')
  const [newElderlyGender, setNewElderlyGender] = useState('Laki-laki')
  const [newElderlyNotes, setNewElderlyNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  // Edit states
  const [editingDevice, setEditingDevice] = useState<Device | null>(null)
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

  const openEditModal = (device: Device) => {
    setEditingDevice(device)
    setEditName(device.deviceName)
    setEditToken('')
    setEditElderlyName(device.elderlyName || '')
    setEditElderlyAge(device.elderlyAge ? String(device.elderlyAge) : '')
    setEditElderlyRoom(device.elderlyRoom || '')
    setEditElderlyGender(device.elderlyGender || 'Laki-laki')
    setEditElderlyNotes(device.elderlyNotes || '')
    setEditError('')
  }

  const handleEditDevice = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingDevice) return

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
          setEditError('Device token minimal 6 karakter')
          setSavingEdit(false)
          return
        }
        payload.deviceToken = editToken.trim()
      }

      const res = await fetch(`/api/devices/${editingDevice.deviceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengubah data perangkat')
      }

      setEditingDevice(null)
      setEditSuccess('Data perangkat & lansia berhasil diperbarui!')
      setTimeout(() => setEditSuccess(''), 4000)
      await fetchDevices()
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setSavingEdit(false)
    }
  }

  const fetchDevices = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await fetch('/api/devices')
      if (!res.ok) throw new Error('Gagal memuat daftar perangkat')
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
  }, [])

  const generateRandomToken = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let token = 'SEC_'
    for (let i = 0; i < 16; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setNewDeviceToken(token)
  }

  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)

    try {
      const res = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: newDeviceId,
          deviceName: newDeviceName,
          deviceToken: newDeviceToken,
          elderlyName: newElderlyName.trim() || null,
          elderlyAge: newElderlyAge ? parseInt(newElderlyAge, 10) || null : null,
          elderlyRoom: newElderlyRoom.trim() || null,
          elderlyGender: newElderlyGender || null,
          elderlyNotes: newElderlyNotes.trim() || null,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Gagal menambahkan perangkat')
      }

      // Reset form
      setNewDeviceId('')
      setNewDeviceName('')
      setNewDeviceToken('SECRET_TOKEN_GPS001')
      setNewElderlyName('')
      setNewElderlyAge('')
      setNewElderlyRoom('')
      setNewElderlyNotes('')
      setShowAddModal(false)

      setEditSuccess('Perangkat baru berhasil ditambahkan!')
      setTimeout(() => setEditSuccess(''), 4000)

      // Refresh list
      await fetchDevices()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setSubmitting(false)
    }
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

      {editSuccess && (
        <div className="mb-6 flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-xs text-green-800">
          <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
          <span>{editSuccess}</span>
        </div>
      )}

      {loading && devices.length === 0 ? (
        <DeviceCardsSkeleton count={6} />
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
            <DeviceCard
              key={device.deviceId}
              device={device}
              onEdit={openEditModal}
            />
          ))}
        </div>
      )}

      {/* Add Device Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 my-8">
            <div className="flex items-center justify-between p-4 px-6 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-slate-900 text-sm sm:text-base">
                  Tambah Perangkat & Lansia Baru
                </h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddDevice} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {formError && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                  {formError}
                </div>
              )}

              {/* Bagian Perangkat */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100">
                  <Smartphone className="h-4 w-4 text-slate-500" />
                  <span className="text-xs font-semibold text-slate-800 uppercase tracking-wide">
                    Informasi Perangkat GPS
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Device ID (Unik) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: GPS002"
                      value={newDeviceId}
                      onChange={(e) => setNewDeviceId(e.target.value.toUpperCase())}
                      className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nama Perangkat <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Pemantau Lokasi Lansia 02"
                      value={newDeviceName}
                      onChange={(e) => setNewDeviceName(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Device Secret Token <span className="text-red-500">*</span>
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
                    className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Bagian Lansia Pemakai */}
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
                      placeholder="Contoh: Mbah Suwarti"
                      value={newElderlyName}
                      onChange={(e) => setNewElderlyName(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Usia (Tahun)
                    </label>
                    <input
                      type="number"
                      placeholder="Contoh: 75"
                      value={newElderlyAge}
                      onChange={(e) => setNewElderlyAge(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                      placeholder="Contoh: Wisma Melati - Kamar 02"
                      value={newElderlyRoom}
                      onChange={(e) => setNewElderlyRoom(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Jenis Kelamin
                    </label>
                    <select
                      value={newElderlyGender}
                      onChange={(e) => setNewElderlyGender(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Catatan Medis / Khusus
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Contoh: Demensia sedang, sering bingung arah, membutuhkan pengawasan khusus saat senja."
                    value={newElderlyNotes}
                    onChange={(e) => setNewElderlyNotes(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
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
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={submitting}
                >
                  {submitting ? 'Menyimpan...' : 'Simpan Data'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Device Modal */}
      {editingDevice && (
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
                onClick={() => setEditingDevice(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditDevice} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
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
                      value={editingDevice.deviceId}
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
                      placeholder="Contoh: Pemantau Lokasi Lansia 01"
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
                    Catatan Medis / Khusus
                  </label>
                  <textarea
                    rows={2}
                    value={editElderlyNotes}
                    onChange={(e) => setEditElderlyNotes(e.target.value)}
                    placeholder="Contoh: Demensia ringan, riwayat sering jalan keluar..."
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
                  onClick={() => setEditingDevice(null)}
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
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Perangkat & Lansia
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {total} perangkat terdaftar &bull; {online} sedang aktif (online)
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={loading}
          className="border-slate-200 text-slate-600 hover:text-slate-900"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline ml-1.5">Segarkan</span>
        </Button>
        <Button
          size="sm"
          onClick={onOpenAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5 shadow-sm"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Tambah Perangkat</span>
        </Button>
      </div>
    </div>
  )
}
