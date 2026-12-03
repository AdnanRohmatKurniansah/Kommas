'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Shield,
  Info,
  CheckCircle,
  XCircle,
  Save,
  RotateCcw,
  Code,
  MapPin,
  Trash2,
  Crosshair,
} from 'lucide-react'
import { toCoord } from '@/lib/utils'
import type { GeofencePoint } from '@/components/maps/GeofenceEditorMap'

const GeofenceEditorMap = dynamic(
  () => import('@/components/maps/GeofenceEditorMap').then((mod) => mod.GeofenceEditorMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[360px] sm:h-[440px] flex items-center justify-center bg-slate-50 rounded-b-xl">
        <p className="text-sm text-slate-400">Memuat peta editor geofence...</p>
      </div>
    ),
  }
)

const DEFAULT_POINTS: GeofencePoint[] = [
  { lat: -7.8276, lon: 110.3911 },
  { lat: -7.82745, lon: 110.39195 },
  { lat: -7.82795, lon: 110.3924 },
  { lat: -7.82858, lon: 110.39235 },
  { lat: -7.82855, lon: 110.39115 },
]

const DEFAULT_POLYGON = JSON.stringify(DEFAULT_POINTS, null, 2)

export default function GeofencePage() {
  const [geofenceName, setGeofenceName] = useState('Area RPSLU Budhi Dharma')
  const [polygonJson, setPolygonJson] = useState(DEFAULT_POLYGON)
  const [isValid, setIsValid] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [focusPoint, setFocusPoint] = useState<GeofencePoint | null>(null)
  const [fitTrigger, setFitTrigger] = useState(0)
  const [locatingDevice, setLocatingDevice] = useState(false)

  useEffect(() => {
    const fetchCurrentGeofence = async () => {
      try {
        const res = await fetch('/api/geofences', { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        if (data.data && data.data.length > 0) {
          const active = data.data.find((g: any) => g.isActive) || data.data[0]
          if (active) {
            setGeofenceName(active.name)
            if (active.polygon && Array.isArray(active.polygon)) {
              setPolygonJson(JSON.stringify(active.polygon, null, 2))
              setFitTrigger((n) => n + 1)
            }
          }
        }
      } catch (err) {
        console.error('Failed to load geofence:', err)
      }
    }
    fetchCurrentGeofence()
  }, [])

  const validatePolygon = (json: string): boolean => {
    try {
      const parsed = JSON.parse(json)
      if (!Array.isArray(parsed)) {
        setErrorMessage('Polygon harus berupa array')
        return false
      }
      if (parsed.length < 3) {
        setErrorMessage('Polygon minimal harus memiliki 3 titik')
        return false
      }
      for (const point of parsed) {
        if (typeof point.lat !== 'number' || typeof point.lon !== 'number') {
          setErrorMessage('Setiap titik harus memiliki lat dan lon berupa angka')
          return false
        }
        if (point.lat < -90 || point.lat > 90) {
          setErrorMessage('Latitude harus antara -90 dan 90')
          return false
        }
        if (point.lon < -180 || point.lon > 180) {
          setErrorMessage('Longitude harus antara -180 dan 180')
          return false
        }
      }
      setErrorMessage('')
      return true
    } catch {
      setErrorMessage('Format JSON tidak valid')
      return false
    }
  }

  const handleJsonChange = (value: string) => {
    setPolygonJson(value)
    setSaved(false)
    setSaveError('')
    setIsValid(validatePolygon(value))
  }

  const handleMapPointsChange = (nextPoints: GeofencePoint[]) => {
    const json = JSON.stringify(nextPoints, null, 2)
    setPolygonJson(json)
    setSaved(false)
    setSaveError('')
    setIsValid(validatePolygon(json))
  }

  const handleRemovePoint = (index: number) => {
    if (parsedPoints.length <= 3) return
    const next = parsedPoints.filter((_, i) => i !== index)
    handleMapPointsChange(next)
  }

  const handleCreateAroundDevice = async () => {
    try {
      setLocatingDevice(true)
      const res = await fetch('/api/locations/latest', { cache: 'no-store' })
      if (!res.ok) return
      const data = await res.json()
      const firstLoc = data.data?.[0]
      if (!firstLoc) {
        alert('Belum ada data lokasi perangkat terbaru.')
        return
      }
      const lat = Number(firstLoc.latitude)
      const lon = Number(firstLoc.longitude)
      if (isNaN(lat) || isNaN(lon)) return

      // Create a ~50m x 50m square geofence around the device's current position
      const offset = 0.00025
      const box: GeofencePoint[] = [
        { lat: Number((lat + offset).toFixed(6)), lon: Number((lon - offset).toFixed(6)) },
        { lat: Number((lat + offset).toFixed(6)), lon: Number((lon + offset).toFixed(6)) },
        { lat: Number((lat - offset).toFixed(6)), lon: Number((lon + offset).toFixed(6)) },
        { lat: Number((lat - offset).toFixed(6)), lon: Number((lon - offset).toFixed(6)) },
      ]
      handleMapPointsChange(box)
      setFitTrigger((n) => n + 1)
    } catch (err) {
      console.error('Error fetching device location:', err)
    } finally {
      setLocatingDevice(false)
    }
  }

  const handleSave = async () => {
    if (!validatePolygon(polygonJson)) return

    try {
      setSaving(true)
      setSaveError('')
      const parsed = JSON.parse(polygonJson)

      const res = await fetch('/api/geofences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: geofenceName.trim() || 'Area Aman',
          polygon: parsed,
          isActive: true,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menyimpan geofence')
      }

      setSaved(true)
      setTimeout(() => setSaved(false), 4000)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Gagal menyimpan ke database')
    } finally {
      setSaving(false)
    }
  }

  const handleFormat = () => {
    try {
      setPolygonJson(JSON.stringify(JSON.parse(polygonJson), null, 2))
    } catch {}
  }

  const handleReset = () => {
    setGeofenceName('Area RPSLU Budhi Dharma')
    setPolygonJson(DEFAULT_POLYGON)
    setIsValid(true)
    setSaved(false)
    setSaveError('')
    setErrorMessage('')
    setFitTrigger((n) => n + 1)
  }

  let parsedPoints: GeofencePoint[] = []
  try {
    const p = JSON.parse(polygonJson)
    if (Array.isArray(p)) parsedPoints = p
  } catch {}

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Pengaturan Geofence</h1>
          <p className="text-slate-500 mt-1 text-xs sm:text-sm">
            Geser titik (drag &amp; drop) langsung di peta atau ubah koordinat JSON untuk menentukan area aman
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCreateAroundDevice}
            disabled={locatingDevice}
            className="gap-1.5 text-xs"
          >
            <Crosshair className="h-3.5 w-3.5 text-blue-600" />
            {locatingDevice ? 'Mencari...' : 'Buat Area di Lokasi Alat'}
          </Button>
          <Button
            onClick={handleSave}
            disabled={!isValid || saving}
            size="sm"
            className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Menyimpan...' : saved ? 'Tersimpan!' : 'Simpan Geofence'}
          </Button>
        </div>
      </div>

      {/* Save Feedback */}
      {saved && (
        <div className="flex items-center gap-2 p-3 mb-4 bg-green-50 border border-green-200 rounded-xl">
          <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
          <p className="text-xs text-green-800">
            Geofence berhasil disimpan ke PostgreSQL! Perubahan langsung aktif di Peta Monitoring.
          </p>
        </div>
      )}
      {saveError && (
        <div className="flex items-center gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded-xl">
          <XCircle className="h-4 w-4 text-red-600 shrink-0" />
          <p className="text-xs text-red-800">{saveError}</p>
        </div>
      )}

      {/* Interactive Drag & Drop Map */}
      <Card className="mb-6 overflow-hidden">
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-600" />
            Editor Peta Interaktif (Drag &amp; Drop)
          </CardTitle>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
            <span className="bg-slate-100 px-2 py-0.5 rounded">Geser angka = Ubah sudut</span>
            <span className="bg-slate-100 px-2 py-0.5 rounded">Klik peta = Tambah titik</span>
            <span className="bg-slate-100 px-2 py-0.5 rounded">Klik kanan titik = Hapus</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <GeofenceEditorMap
            points={parsedPoints}
            onChange={handleMapPointsChange}
            focusPoint={focusPoint}
            fitTrigger={fitTrigger}
          />
        </CardContent>
      </Card>

      {/* Info Notice */}
      <div className="flex items-start gap-3 p-4 mb-6 bg-blue-50 border border-blue-200 rounded-xl">
        <Info className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-medium text-blue-900">Konfigurasi Area Aman</p>
          <p className="text-xs sm:text-sm text-blue-700 mt-0.5">
            Setiap perubahan drag &amp; drop pada peta di atas otomatis memperbarui koordinat JSON di bawah. Jangan lupa klik <strong>Simpan Geofence</strong> setelah selesai mengatur area.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor Panel */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <Code className="h-4 w-4 text-slate-500" />
              Editor Nama &amp; Koordinat JSON
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Nama Geofence
              </label>
              <input
                type="text"
                value={geofenceName}
                onChange={(e) => {
                  setGeofenceName(e.target.value)
                  setSaved(false)
                }}
                className="w-full h-9 px-3 text-sm border border-slate-200 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Contoh: Area Aman Yogyakarta"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-600">
                  Koordinat Polygon (JSON)
                </label>
                <button
                  type="button"
                  onClick={handleFormat}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                  Format JSON
                </button>
              </div>
              <textarea
                value={polygonJson}
                onChange={(e) => handleJsonChange(e.target.value)}
                className={`w-full h-56 px-3 py-2.5 border rounded-lg font-mono text-xs leading-relaxed resize-none focus:outline-none focus:ring-2 ${
                  isValid
                    ? 'border-slate-200 focus:ring-blue-500 bg-white text-slate-800'
                    : 'border-red-300 focus:ring-red-500 bg-red-50 text-slate-800'
                }`}
                placeholder='[{"lat": -7.82760, "lon": 110.39110}, ...]'
                spellCheck={false}
              />
              <div className="mt-1.5 flex items-center gap-1.5">
                {isValid ? (
                  <>
                    <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                    <span className="text-xs text-green-600 font-medium">Format valid</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5 text-red-500" />
                    <span className="text-xs text-red-600">{errorMessage}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <Button
                onClick={handleSave}
                disabled={!isValid || saving}
                className="flex-1 gap-1.5"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Menyimpan...' : saved ? 'Tersimpan ke Database!' : 'Simpan Geofence'}
              </Button>
              <Button onClick={handleReset} variant="outline" title="Reset ke RPSLU Budhi Dharma">
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Preview Panel */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <Shield className="h-4 w-4 text-slate-500" />
                Daftar Titik Polygon
              </CardTitle>
              {isValid && parsedPoints.length > 0 && (
                <Badge variant="secondary">{parsedPoints.length} titik</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isValid && parsedPoints.length > 0 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-xs text-slate-500">Nama Area</p>
                    <p className="text-sm font-medium text-slate-900 mt-0.5">{geofenceName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Jumlah Titik</p>
                    <p className="text-sm font-medium text-slate-900 mt-0.5">
                      {parsedPoints.length} titik
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-600 mb-2">Daftar Koordinat</p>
                  <div className="space-y-1.5 max-h-56 overflow-y-auto">
                    {parsedPoints.map((point, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-lg border border-slate-100"
                      >
                        <span className="text-xs font-medium text-slate-600 w-16">
                          Titik {index + 1}
                        </span>
                        <span className="text-xs font-mono text-slate-800 flex-1">
                          {toCoord(point.lat, 6)}, {toCoord(point.lon, 6)}
                        </span>
                        {parsedPoints.length > 3 && (
                          <button
                            type="button"
                            onClick={() => handleRemovePoint(index)}
                            className="p-1 text-slate-400 hover:text-red-600 rounded"
                            title="Hapus titik ini"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-slate-600">Panduan Penggunaan</p>
                  <ul className="space-y-1 text-xs text-slate-500 list-disc list-inside">
                    <li>Seret pin angka biru pada peta untuk memindahkan sudut area</li>
                    <li>Klik area kosong di peta untuk menambahkan titik sudut baru</li>
                    <li>Minimal 3 titik untuk membentuk poligon area tertutup</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <XCircle className="h-10 w-10 mb-3 opacity-30" />
                <p className="text-sm font-medium">Format Tidak Valid</p>
                <p className="text-xs mt-1">Perbaiki format JSON untuk melihat preview</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
