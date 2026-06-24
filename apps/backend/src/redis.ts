import { Redis } from 'ioredis'

const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379'

export const redis = new Redis(redisUrl as string, {
  lazyConnect: true,
  maxRetriesPerRequest: 3,
})

// Redis key helpers
export const keys = {
  warehouse: (telegramId: bigint) => `game:${telegramId}:warehouse`,
  speedBoost: (telegramId: bigint) => `game:${telegramId}:boost:speed`,
  offlineTs: (telegramId: bigint) => `game:${telegramId}:offline`,
  marketMultiplier: 'market:multiplier',
  marketNextChange: 'market:next_change',
  blastCooldown: (telegramId: bigint) => `game:${telegramId}:blast:cooldown`,
}
