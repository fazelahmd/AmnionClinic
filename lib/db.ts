import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  amnionPrisma?: PrismaClient
}

export function getPrisma() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not configured')
  }

  if (!globalForPrisma.amnionPrisma) {
    const adapter = new PrismaPg(databaseUrl)
    globalForPrisma.amnionPrisma = new PrismaClient({ adapter })
  }

  return globalForPrisma.amnionPrisma
}
