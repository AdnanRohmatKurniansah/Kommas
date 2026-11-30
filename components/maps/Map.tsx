'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { toCoord } from '@/lib/utils'

// Fix default marker icon issue in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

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
    elderlyAge?: number | null
    elderlyRoom?: string | null
    elderlyGender?: string | null
  }
}

interface MapProps {
  locations: Location[]
  geofencePolygon?: Array<{ lat: number; lon: number }>
  center?: [number, number]
  zoom?: number
}

export function Map({ locations, geofencePolygon, center, zoom = 17 }: MapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layersRef = useRef<L.LayerGroup | null>(null)

  // Initialize Leaflet map immediately on mount
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    const defaultCenter: [number, number] = center || [-7.828094, 110.391509]

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      scrollWheelZoom: true,
    }).setView(defaultCenter, zoom)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    const layerGroup = L.layerGroup().addTo(map)
    layersRef.current = layerGroup
    mapRef.current = map

    const handleResize = () => {
      if (mapRef.current) {
        mapRef.current.invalidateSize()
      }
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      map.remove()
      mapRef.current = null
      layersRef.current = null
    }
  }, [center, zoom])

  // Update markers and polygon whenever data changes
  useEffect(() => {
    if (!mapRef.current || !layersRef.current) return

    const layerGroup = layersRef.current
    layerGroup.clearLayers()

    // Add geofence polygon immediately
    if (geofencePolygon && geofencePolygon.length > 0) {
      const polygonCoords: [number, number][] = geofencePolygon.map((p) => [
        Number(p.lat),
        Number(p.lon),
      ])

      L.polygon(polygonCoords, {
        color: '#2563eb',
        fillColor: '#3b82f6',
        fillOpacity: 0.15,
        weight: 2.5,
        dashArray: '5, 6',
      }).addTo(layerGroup)
    }

    // Add location markers
    const boundsCoords: [number, number][] = []

    if (locations && locations.length > 0) {
      locations.forEach((location) => {
        const lat = Number(location.latitude)
        const lon = Number(location.longitude)

        if (isNaN(lat) || isNaN(lon)) return

        boundsCoords.push([lat, lon])

        // Custom marker HTML badge
        let badgeColor = '#10b981' // green
        let label = '✓'

        if (location.sos) {
          badgeColor = '#ef4444' // red
          label = '!'
        } else if (location.geofenceStatus === 'OUTSIDE') {
          badgeColor = '#f59e0b' // yellow
          label = '!'
        }

        const iconHtml = `
          <div style="
            background: ${badgeColor};
            width: 32px;
            height: 32px;
            border-radius: 50%;
            border: 3px solid #ffffff;
            box-shadow: 0 4px 12px rgba(0,0,0,0.25);
            display: flex;
            align-items: center;
            justify-content: center;
            color: #ffffff;
            font-weight: 700;
            font-size: 14px;
            font-family: ui-sans-serif, system-ui, sans-serif;
          ">${label}</div>
        `

        const customIcon = L.divIcon({
          html: iconHtml,
          className: '',
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        })

        const marker = L.marker([lat, lon], { icon: customIcon }).addTo(layerGroup)

        const dateStr = location.recordedAt
          ? new Date(location.recordedAt).toLocaleString('id-ID', {
              dateStyle: 'medium',
              timeStyle: 'medium',
            })
          : '—'

        const statusBg =
          location.geofenceStatus === 'INSIDE'
            ? '#dcfce7'
            : location.geofenceStatus === 'OUTSIDE'
            ? '#fef3c7'
            : '#f1f5f9'
        const statusText =
          location.geofenceStatus === 'INSIDE'
            ? '#166534'
            : location.geofenceStatus === 'OUTSIDE'
            ? '#92400e'
            : '#475569'

        const elderlyBox = location.device?.elderlyName
          ? `
            <div style="background: #fef9c3; border: 1px solid #fef08a; border-radius: 8px; padding: 6px 8px; margin-bottom: 8px;">
              <div style="font-weight: 700; font-size: 13px; color: #854d0e;">
                🧓 ${location.device.elderlyName}
              </div>
              ${
                location.device.elderlyRoom || location.device.elderlyAge
                  ? `<div style="font-size: 11px; color: #a16207; margin-top: 2px;">
                      ${location.device.elderlyRoom || ''} ${
                      location.device.elderlyAge ? `(${location.device.elderlyAge} thn)` : ''
                    }
                    </div>`
                  : ''
              }
            </div>
          `
          : ''

        const popupContent = `
          <div style="min-width: 220px; font-family: ui-sans-serif, system-ui, sans-serif;">
            ${elderlyBox}
            <div style="font-weight: 600; font-size: 13px; color: #0f172a; margin-bottom: 2px;">
              ${location.device?.deviceName || 'Perangkat'}
            </div>
            <div style="font-size: 11px; font-family: monospace; color: #64748b; margin-bottom: 8px;">
              ${location.device?.deviceId || ''}
            </div>
            <div style="font-size: 12px; color: #334155; margin-bottom: 3px;">
              <strong>Lat:</strong> ${toCoord(lat, 6)}
            </div>
            <div style="font-size: 12px; color: #334155; margin-bottom: 8px;">
              <strong>Lon:</strong> ${toCoord(lon, 6)}
            </div>
            <div style="display: flex; gap: 4px; align-items: center; margin-bottom: 6px;">
              <span style="
                padding: 2px 8px;
                border-radius: 9999px;
                background: ${statusBg};
                color: ${statusText};
                font-size: 11px;
                font-weight: 600;
              ">${location.geofenceStatus}</span>
              ${
                location.sos
                  ? '<span style="padding: 2px 8px; border-radius: 9999px; background: #fee2e2; color: #991b1b; font-size: 11px; font-weight: 700;">SOS</span>'
                  : ''
              }
            </div>
            <div style="font-size: 10px; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 6px;">
              ${dateStr}
            </div>
          </div>
        `

        marker.bindPopup(popupContent)
      })
    }

    if (boundsCoords.length > 0 && mapRef.current) {
      mapRef.current.fitBounds(L.latLngBounds(boundsCoords), {
        padding: [50, 50],
        maxZoom: 17,
      })
    } else if (geofencePolygon && geofencePolygon.length > 0 && mapRef.current) {
      const polygonCoords: [number, number][] = geofencePolygon.map((p) => [
        Number(p.lat),
        Number(p.lon),
      ])
      mapRef.current.fitBounds(L.latLngBounds(polygonCoords), {
        padding: [50, 50],
        maxZoom: 18,
      })
    }
  }, [locations, geofencePolygon])

  return (
    <div
      ref={mapContainerRef}
      className="w-full h-[380px] sm:h-[460px] lg:h-[540px] bg-slate-100 z-0 relative"
    />
  )
}
