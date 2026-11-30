import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export async function verifyDeviceToken(deviceId: string, token: string): Promise<boolean> {
  try {
    const device = await prisma.device.findUnique({
      where: { deviceId },
      select: { tokenHash: true }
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
