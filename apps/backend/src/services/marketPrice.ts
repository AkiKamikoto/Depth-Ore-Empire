import { redis, keys } from '../redis.js'

const MIN_MULTIPLIER = 0.5
const MAX_MULTIPLIER = 3.0
const CHANGE_INTERVAL_MS = 10 * 60 * 1000

function randomMultiplier(): number {
  const value = MIN_MULTIPLIER + Math.random() * (MAX_MULTIPLIER - MIN_MULTIPLIER)
  return Math.round(value * 10) / 10
}

export async function updateMarketPrice(): Promise<void> {
  const multiplier = randomMultiplier()
  const nextChangeAt = Date.now() + CHANGE_INTERVAL_MS
  await Promise.all([
    redis.set(keys.marketMultiplier, multiplier),
    redis.set(keys.marketNextChange, nextChangeAt),
  ])
}

export async function getMarketState(): Promise<{ multiplier: number; nextChangeAt: number; secondsLeft: number }> {
  const [multiplierStr, nextChangeStr] = await Promise.all([
    redis.get(keys.marketMultiplier),
    redis.get(keys.marketNextChange),
  ])

  const multiplier = multiplierStr ? parseFloat(multiplierStr) : 1.0
  const nextChangeAt = nextChangeStr ? parseInt(nextChangeStr) : Date.now() + CHANGE_INTERVAL_MS
  const secondsLeft = Math.max(0, Math.floor((nextChangeAt - Date.now()) / 1000))

  return { multiplier, nextChangeAt, secondsLeft }
}

export async function ensureMarketInitialized(): Promise<void> {
  const existing = await redis.get(keys.marketMultiplier)
  if (!existing) {
    await updateMarketPrice()
  }
}
