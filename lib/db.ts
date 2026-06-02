import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import type { PoolConfig } from 'pg'

const globalForPrisma = globalThis as unknown as {
  amnionPrisma?: PrismaClient
}

function readPositiveInt(value: string | undefined, fallback: number): number {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : fallback
}

function buildPoolConfig(connectionString: string): PoolConfig {
  return {
    connectionString,
    max: readPositiveInt(process.env.DATABASE_POOL_MAX, 1),
    idleTimeoutMillis: readPositiveInt(process.env.DATABASE_IDLE_TIMEOUT_MS, 5_000),
    connectionTimeoutMillis: readPositiveInt(process.env.DATABASE_CONNECTION_TIMEOUT_MS, 10_000),
    allowExitOnIdle: true,
  }
}

export function getPrisma() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not configured')
  }

  if (!globalForPrisma.amnionPrisma) {
    const adapter = new PrismaPg(buildPoolConfig(databaseUrl))
    globalForPrisma.amnionPrisma = new PrismaClient({ adapter })
  }

  return globalForPrisma.amnionPrisma
}
