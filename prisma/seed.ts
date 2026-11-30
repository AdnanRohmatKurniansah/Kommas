import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create test device
  const device = await prisma.device.upsert({
    where: { deviceId: 'GPS001' },
    update: {},
    create: {
      deviceId: 'GPS001',
      tokenHash: '$2b$10$ShqwCHZ0feW9fEYjnHBxVOCtBAClwstZxtaoEbZIhikRvbmEgmoCO',
      deviceName: 'GPS Tracker Test',
    },
  })
  console.log('✅ Created device:', device.deviceId)

  // Create geofence
  const geofence = await prisma.geofence.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Area Aman Yogyakarta',
      deviceId: 'GPS001',
      polygon: [
        { lat: -7.796850, lon: 110.370250 },
        { lat: -7.796850, lon: 110.370850 },
        { lat: -7.797300, lon: 110.370850 },
        { lat: -7.797300, lon: 110.370250 },
      ],
      isActive: true,
    },
  })
  console.log('✅ Created geofence:', geofence.name)

  console.log('✅ Seeding completed!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
