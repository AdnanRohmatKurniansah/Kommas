import { formatDateTime, getTimeDifference, toCoord } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { AlertTriangle, CheckCircle, HelpCircle, Siren } from 'lucide-react'

interface Location {
  id: number
  recordUuid: string
  latitude: number
  longitude: number
  geofenceStatus: string
  sos: boolean
  recordedAt: Date | string
  device: {
    deviceId: string
    deviceName: string
    elderlyName?: string | null
    elderlyRoom?: string | null
  }
}

interface RecentActivityProps {
  locations: Location[]
}

function StatusIcon({ sos, status }: { sos: boolean; status: string }) {
  if (sos) return <Siren className="h-4 w-4 text-red-500" />
  if (status === 'OUTSIDE') return <AlertTriangle className="h-4 w-4 text-yellow-500" />
  if (status === 'INSIDE') return <CheckCircle className="h-4 w-4 text-green-500" />
  return <HelpCircle className="h-4 w-4 text-slate-400" />
}

function geofenceBadgeVariant(status: string): 'success' | 'warning' | 'secondary' {
  if (status === 'INSIDE') return 'success'
  if (status === 'OUTSIDE') return 'warning'
  return 'secondary'
}

export function RecentActivity({ locations }: RecentActivityProps) {
  if (!locations || locations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Aktivitas Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <HelpCircle className="h-10 w-10 mb-3 opacity-30" />
            <p className="text-sm">Belum ada data lokasi</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Aktivitas Terbaru</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="border-t border-slate-100">
              <TableHead className="pl-6 w-6"></TableHead>
              <TableHead>Perangkat</TableHead>
              <TableHead>Koordinat</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Waktu</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {locations.map((location) => (
              <TableRow key={location.id}>
                <TableCell className="pl-6">
                  <StatusIcon sos={location.sos} status={location.geofenceStatus} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="font-medium text-slate-900 text-sm">
                      {location.device.deviceName}
                    </p>
                    {location.device.elderlyName && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                        🧓 {location.device.elderlyName}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">{location.device.deviceId}</p>
                </TableCell>
                <TableCell>
                  <span className="font-mono text-xs text-slate-600">
                    {location.latitude !== undefined && location.longitude !== undefined
                      ? `${toCoord(location.latitude, 5)}, ${toCoord(location.longitude, 5)}`
                      : '—'}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    {location.sos && (
                      <Badge variant="destructive">SOS</Badge>
                    )}
                    <Badge variant={geofenceBadgeVariant(location.geofenceStatus)}>
                      {location.geofenceStatus}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <p className="text-xs text-slate-700">{getTimeDifference(location.recordedAt)}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {formatDateTime(location.recordedAt)}
                  </p>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
