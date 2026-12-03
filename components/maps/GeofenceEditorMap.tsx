'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export interface GeofencePoint {
  lat: number
  lon: number
}

interface GeofenceEditorMapProps {
  points: GeofencePoint[]
  onChange: (points: GeofencePoint[]) => void
  focusPoint?: GeofencePoint | null
  fitTrigger?: number
}

export function GeofenceEditorMap({
  points,
  onChange,
  focusPoint,
  fitTrigger = 0,
}: GeofenceEditorMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerGroupRef = useRef<L.LayerGroup | null>(null)
  const pointsRef = useRef<GeofencePoint[]>(points)
  const onChangeRef = useRef(onChange)
  const hasFittedRef = useRef(false)

  pointsRef.current = points
  onChangeRef.current = onChange

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const initialCenter: [number, number] =
      points.length > 0
        ? [Number(points[0].lat), Number(points[0].lon)]
        : [-7.828094, 110.391509]

    const map = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: true,
    }).setView(initialCenter, 17)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    const layerGroup = L.layerGroup().addTo(map)
    mapRef.current = map
    layerGroupRef.current = layerGroup

    // Click on map to add a new vertex
    map.on('click', (e: L.LeafletMouseEvent) => {
      const next = [
        ...pointsRef.current,
        {
          lat: Number(e.latlng.lat.toFixed(6)),
          lon: Number(e.latlng.lng.toFixed(6)),
        },
      ]
      onChangeRef.current(next)
    })

    const handleResize = () => {
      mapRef.current?.invalidateSize()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      map.remove()
      mapRef.current = null
      layerGroupRef.current = null
    }
  }, [])

  // Focus map when requested externally
  useEffect(() => {
    if (focusPoint && mapRef.current) {
      mapRef.current.setView([focusPoint.lat, focusPoint.lon], 17, {
        animate: true,
      })
    }
  }, [focusPoint])

  // Auto-zoom to active polygon when fitTrigger increments (e.g., after DB load/reset)
  useEffect(() => {
    if (!mapRef.current || fitTrigger === 0) return
    const currentPoints = pointsRef.current
    if (!currentPoints || currentPoints.length === 0) return
    const coords: [number, number][] = currentPoints.map((p) => [
      Number(p.lat),
      Number(p.lon),
    ])
    if (coords.length >= 2) {
      mapRef.current.fitBounds(L.latLngBounds(coords), {
        padding: [50, 50],
        maxZoom: 18,
        animate: true,
      })
    } else if (coords.length === 1) {
      mapRef.current.setView(coords[0], 18, { animate: true })
    }
  }, [fitTrigger])

  // Render polygon + draggable vertex markers whenever points change
  useEffect(() => {
    if (!mapRef.current || !layerGroupRef.current) return
    const layerGroup = layerGroupRef.current
    layerGroup.clearLayers()

    if (!points || points.length === 0) return

    const coords: [number, number][] = points.map((p) => [
      Number(p.lat),
      Number(p.lon),
    ])

    // Draw polygon if >= 3 points, otherwise polyline
    if (coords.length >= 3) {
      L.polygon(coords, {
        color: '#2563eb',
        fillColor: '#3b82f6',
        fillOpacity: 0.2,
        weight: 2.5,
        dashArray: '5, 6',
      }).addTo(layerGroup)
    } else if (coords.length >= 2) {
      L.polyline(coords, {
        color: '#2563eb',
        weight: 2.5,
        dashArray: '5, 6',
      }).addTo(layerGroup)
    }

    // Add draggable numbered markers for each vertex
    points.forEach((pt, idx) => {
      const icon = L.divIcon({
        className: '',
        html: `
          <div style="
            width: 24px;
            height: 24px;
            border-radius: 9999px;
            background: #2563eb;
            color: #ffffff;
            border: 2.5px solid #ffffff;
            box-shadow: 0 2px 8px rgba(0,0,0,0.35);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 700;
            cursor: grab;
            font-family: ui-sans-serif, system-ui, sans-serif;
          ">${idx + 1}</div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      })

      const marker = L.marker([Number(pt.lat), Number(pt.lon)], {
        icon,
        draggable: true,
      }).addTo(layerGroup)

      marker.bindTooltip(`Titik ${idx + 1} (Geser untuk ubah)`, {
        direction: 'top',
        offset: [0, -10],
      })

      marker.on('dragend', () => {
        const pos = marker.getLatLng()
        const updated = pointsRef.current.map((item, i) =>
          i === idx
            ? {
                lat: Number(pos.lat.toFixed(6)),
                lon: Number(pos.lng.toFixed(6)),
              }
            : item
        )
        onChangeRef.current(updated)
      })

      // Right-click or double-click vertex to remove it (keep minimum 3 points)
      marker.on('contextmenu', (e: L.LeafletMouseEvent) => {
        L.DomEvent.stopPropagation(e)
        if (pointsRef.current.length <= 3) return
        const filtered = pointsRef.current.filter((_, i) => i !== idx)
        onChangeRef.current(filtered)
      })
    })

    // Fit bounds only on first render with valid points
    if (!hasFittedRef.current && coords.length >= 2) {
      mapRef.current.fitBounds(L.latLngBounds(coords), {
        padding: [50, 50],
        maxZoom: 18,
      })
      hasFittedRef.current = true
    }
  }, [points])

  return (
    <div
      ref={containerRef}
      className="h-[360px] sm:h-[440px] w-full rounded-b-xl z-0"
    />
  )
}
