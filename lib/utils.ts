import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('id-ID', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Jakarta'
  }).format(d)
}

export function formatCoordinate(value: number | string | undefined | null, type: 'lat' | 'lon'): string {
  if (value === undefined || value === null) return '—'
  const num = typeof value === 'number' ? value : parseFloat(String(value))
  if (isNaN(num)) return '—'
  const direction = type === 'lat' 
    ? (num >= 0 ? 'N' : 'S')
    : (num >= 0 ? 'E' : 'W')
  return `${Math.abs(num).toFixed(6)}° ${direction}`
}

export function toCoord(value: number | string | undefined | null, digits: number = 5): string {
  if (value === undefined || value === null) return '—'
  const num = typeof value === 'number' ? value : parseFloat(String(value))
  return isNaN(num) ? '—' : num.toFixed(digits)
}

export function getTimeDifference(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  
  if (diffMins < 1) return 'Baru saja'
  if (diffMins < 60) return `${diffMins} menit lalu`
  
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours} jam lalu`
  
  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays} hari lalu`
}

export function isDeviceOnline(lastSeen: Date | string, thresholdMinutes: number = 5): boolean {
  const d = typeof lastSeen === 'string' ? new Date(lastSeen) : lastSeen
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  return diffMins <= thresholdMinutes
}

export interface GeoPoint {
  lat: number
  lon: number
}

/**
 * Ray Casting Algorithm for Point-in-Polygon detection.
 * Determines if a given (lat, lon) is inside a polygon boundary.
 */
export function isPointInPolygon(
  lat: number,
  lon: number,
  polygon: Array<{ lat: number; lon: number }>
): boolean {
  if (!polygon || polygon.length < 3) return false
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const lat1 = polygon[i].lat
    const lon1 = polygon[i].lon
    const lat2 = polygon[j].lat
    const lon2 = polygon[j].lon

    if ((lat1 > lat) !== (lat2 > lat)) {
      const lonIntersection = ((lon2 - lon1) * (lat - lat1)) / (lat2 - lat1) + lon1
      if (lon < lonIntersection) {
        inside = !inside
      }
    }
  }
  return inside
}

