'use client'

import { useState, useEffect } from 'react'
import { formatDateTime, formatCoordinate } from '@/lib/utils'
import { ErrorState, EmptyState } from '@/components/shared/States'
import { TableSkeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Filter, RotateCcw, ChevronLeft, ChevronRight, Siren } from 'lucide-react'

interface Location {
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
}

interface PaginationData {
  page: number
  limit: number
  total: number
  totalPages: number
}

function geofenceBadgeVariant(status: string): 'success' | 'warning' | 'secondary' {
  if (status === 'INSIDE') return 'success'
  if (status === 'OUTSIDE') return 'warning'
  return 'secondary'
}

export default function HistoryPage() {
  const [locations, setLocations] = useState<Location[]>([])
  const [pagination, setPagination] = useState<PaginationData>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedDevice, setSelectedDevice] = useState<string>('')
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')
  const [devices, setDevices] = useState<
    Array<{ deviceId: string; deviceName: string; elderlyName?: string | null }>
  >([])

  const fetchDevices = async () => {
    try {
      const res = await fetch('/api/devices')
      if (!res.ok) throw new Error('Failed to fetch devices')
      const data = await res.json()
      setDevices(data.data || [])
    } catch (err) {
      console.error('Error fetching devices:', err)
    }
  }

  const fetchLocations = async (page: number = 1) => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
      })

      if (selectedDevice) params.append('deviceId', selectedDevice)
      if (startDate && !isNaN(new Date(startDate).getTime())) {
        params.append('startDate', new Date(startDate).toISOString())
      }
      if (endDate && !isNaN(new Date(endDate).getTime())) {
        params.append('endDate', new Date(endDate).toISOString())
      }

      const res = await fetch(`/api/locations?${params}`)
      if (!res.ok) throw new Error('Failed to fetch locations')

      const data = await res.json()
      setLocations(data.data || [])
      setPagination(data.pagination || { page: 1, limit: 20, total: 0, totalPages: 0 })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDevices()
    fetchLocations()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFilter = () => fetchLocations(1)

  const handleReset = () => {
    setSelectedDevice('')
    setStartDate('')
    setEndDate('')
    fetchLocations(1)
  }

  if (loading && locations.length === 0) {
    return (
      <div>
        <PageHeader />
        <TableSkeleton rows={8} cols={6} />
      </div>
    )
  }

  return (
    <div>
      <PageHeader />

      {/* Filter Card */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2 text-slate-700">
            <Filter className="h-4 w-4" />
            Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Perangkat
              </label>
              <select
                value={selectedDevice}
                onChange={(e) => setSelectedDevice(e.target.value)}
                className="w-full h-9 px-3 text-sm border border-slate-200 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Semua Perangkat</option>
                {devices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.deviceName}{' '}
                    {device.elderlyName ? `(🧓 ${device.elderlyName})` : ''} - {device.deviceId}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Tanggal Mulai
              </label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-9 px-3 text-sm border border-slate-200 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Tanggal Akhir
              </label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-9 px-3 text-sm border border-slate-200 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-end gap-2">
              <Button onClick={handleFilter} className="flex-1" size="sm">
                Terapkan
              </Button>
              <Button onClick={handleReset} variant="outline" size="sm">
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {loading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchLocations(pagination.page)} />
      ) : locations.length === 0 ? (
        <EmptyState
          title="Tidak ada data lokasi"
          description="Belum ada riwayat lokasi yang sesuai dengan filter"
        />
      ) : (
        <>
          <Card className="mb-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Waktu</TableHead>
                  <TableHead>Perangkat & Lansia</TableHead>
                  <TableHead>Latitude</TableHead>
                  <TableHead>Longitude</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>SOS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {locations.map((location) => (
                  <TableRow key={location.id}>
                    <TableCell className="pl-6 text-xs text-slate-700 whitespace-nowrap">
                      {formatDateTime(location.recordedAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-sm font-medium text-slate-900">
                          {location.device.deviceName}
                        </p>
                        {location.device.elderlyName && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                            🧓 {location.device.elderlyName}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">{location.device.deviceId}</p>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-700">
                      {formatCoordinate(location.latitude, 'lat')}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-700">
                      {formatCoordinate(location.longitude, 'lon')}
                    </TableCell>
                    <TableCell>
                      <Badge variant={geofenceBadgeVariant(location.geofenceStatus)}>
                        {location.geofenceStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {location.sos ? (
                        <Badge variant="destructive" className="gap-1">
                          <Siren className="h-3 w-3" />
                          AKTIF
                        </Badge>
                      ) : (
                        <span className="text-slate-300 text-sm">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-500 py-2">
            <p className="text-center sm:text-left">
              Menampilkan{' '}
              <span className="font-medium text-slate-900">
                {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)}
              </span>{' '}
              dari <span className="font-medium text-slate-900">{pagination.total}</span> hasil
            </p>

            <div className="flex items-center gap-1 flex-wrap justify-center">
              <Button
                variant="outline"
                size="icon"
                onClick={() => fetchLocations(pagination.page - 1)}
                disabled={pagination.page === 1 || loading}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                let pageNum: number
                if (pagination.totalPages <= 5) {
                  pageNum = i + 1
                } else if (pagination.page <= 3) {
                  pageNum = i + 1
                } else if (pagination.page >= pagination.totalPages - 2) {
                  pageNum = pagination.totalPages - 4 + i
                } else {
                  pageNum = pagination.page - 2 + i
                }

                return (
                  <Button
                    key={pageNum}
                    variant={pagination.page === pageNum ? 'default' : 'outline'}
                    size="icon"
                    onClick={() => fetchLocations(pageNum)}
                    disabled={loading}
                    className="h-9 w-9 text-sm"
                  >
                    {pageNum}
                  </Button>
                )
              })}

              <Button
                variant="outline"
                size="icon"
                onClick={() => fetchLocations(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages || loading}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function PageHeader() {
  return (
    <div className="mb-6 sm:mb-8">
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Riwayat Lokasi</h1>
      <p className="text-slate-500 mt-1 text-xs sm:text-sm">Lihat riwayat perjalanan perangkat</p>
    </div>
  )
}
