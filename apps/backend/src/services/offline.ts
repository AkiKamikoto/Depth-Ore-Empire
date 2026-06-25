import { prisma } from '../db.js'
import { redis, keys } from '../redis.js'
import { autoMineRate, MAX_OFFLINE_HOURS } from '@depth-ore/shared'

// Вычисляет оффлайн-бонус руды и кладёт её на склад
export async function calcAndApplyOfflineBonus(userId: string): Promise<number> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { mine: true, warehouse: true, transport: true },
  })

  const mine = user.mine!
  const autoRate = autoMineRate(mine.workerCount, user.transport?.speed ?? 1)

  if (autoRate <= 0) return 0

  const now = Date.now()
  const lastOnline = user.lastOnline.getTime()
  const offlineSecs = Math.min((now - lastOnline) / 1000, MAX_OFFLINE_HOURS * 3600)

  if (offlineSecs < 60) return 0

  const bonus = Math.floor(autoRate * offlineSecs)
  if (bonus <= 0) return 0

  const warehouseKey = keys.warehouse(user.telegramId)
  const currentFill = Number(await redis.get(warehouseKey)) || 0
  const capacity = user.warehouse!.capacity
  const toAdd = Math.min(bonus, capacity - currentFill)

  if (toAdd > 0) {
    await redis.incrbyfloat(warehouseKey, toAdd)
  }

  return toAdd
}

export async function doubleOfflineBonus(userId: string, originalBonus: number): Promise<void> {
  if (originalBonus <= 0) return

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { warehouse: true },
  })

  const warehouseKey = keys.warehouse(user.telegramId)
  const currentFill = Number(await redis.get(warehouseKey)) || 0
  const capacity = user.warehouse!.capacity
  const extraBonus = Math.min(originalBonus, capacity - currentFill)

  if (extraBonus > 0) {
    await redis.incrbyfloat(warehouseKey, extraBonus)
  }
}
