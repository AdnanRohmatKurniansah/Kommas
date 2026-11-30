import { z } from 'zod'

export const locationSchema = z.object({
  record_uuid: z.string().min(5, 'Record UUID must be at least 5 characters'),
  device_id: z.string().min(3, 'Device ID must be at least 3 characters'),
  device_token: z.string().min(8, 'Device token must be at least 8 characters'),
  latitude: z.number().min(-90).max(90, 'Latitude must be between -90 and 90'),
  longitude: z.number().min(-180).max(180, 'Longitude must be between -180 and 180'),
  geofence_status: z.enum(['INSIDE', 'OUTSIDE', 'UNKNOWN']),
  sos: z.boolean(),
  recorded_at: z.string().datetime({ message: 'Invalid datetime format, use ISO 8601' })
})

export type LocationPayload = z.infer<typeof locationSchema>

export const locationQuerySchema = z.object({
  deviceId: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20)
})

export type LocationQuery = z.infer<typeof locationQuerySchema>
