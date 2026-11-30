import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

const AUTH_SECRET = process.env.AUTH_SECRET || 'kommas-gps-tracker-secret-budhi-dharma-2026'
export const SESSION_COOKIE_NAME = 'kommas_session'

export type UserRole = 'SUPERADMIN' | 'PERAWAT' | 'PENJAGA'

export interface SessionPayload {
  id: number
  username: string
  name: string
  role: UserRole
  phone?: string | null
  exp: number
}

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash)
}

export function createSessionToken(user: {
  id: number
  username: string
  name: string
  role: UserRole
  phone?: string | null
}): string {
  const payload: SessionPayload = {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    phone: user.phone || null,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  }

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(encodedPayload)
    .digest('base64url')

  return `${encodedPayload}.${signature}`
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    if (!token || !token.includes('.')) return null
    const [encodedPayload, signature] = token.split('.')
    const expectedSignature = crypto
      .createHmac('sha256', AUTH_SECRET)
      .update(encodedPayload)
      .digest('base64url')

    if (signature !== expectedSignature) return null

    const payloadStr = Buffer.from(encodedPayload, 'base64url').toString('utf8')
    const payload: SessionPayload = JSON.parse(payloadStr)

    if (Date.now() > payload.exp) {
      return null
    }

    return payload
  } catch {
    return null
  }
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
    if (!token) return null
    return verifySessionToken(token)
  } catch {
    return null
  }
}

// Device authentication
export async function verifyDeviceToken(deviceId: string, token: string): Promise<boolean> {
  try {
    const device = await prisma.device.findUnique({
      where: { deviceId },
      select: { tokenHash: true },
    })

    if (!device) {
      return false
    }

    return await bcrypt.compare(token, device.tokenHash)
  } catch (error) {
    console.error('Error verifying device token:', error)
    return false
  }
}

export async function hashToken(token: string): Promise<string> {
  return await bcrypt.hash(token, 10)
}
