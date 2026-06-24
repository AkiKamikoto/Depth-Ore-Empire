import { prisma } from '../db.js'
import { redis, keys } from '../redis.js'
import {
  getOreByDepth,
  tapPower,
  workerRate,
  prestigeMultiplier as calcMultiplier,
  type GameState,
} from '@depth-ore/shared'

export async function getGameState(userId: string): Promise<GameState> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { mine: true, warehouse: true, transport: true },
  })

  const mine = user.mine!
  const warehouse = user.warehouse!
  const transport = user.transport!

  const warehouseFill = Number(await redis.get(keys.warehouse(user.telegramId))) || 0
  const oreType = getOreByDepth(mine.depth)
  const multiplier = calcMultiplier(user.prestigePoints)

  return {
    balance: user.balance,
    totalEarned: user.totalEarned,
    prestigePoints: user.prestigePoints,
    prestigeMultiplier: multiplier,

    mine: {
      depth: mine.depth,
      oreType,
      toolLevel: mine.toolLevel,
      workerCount: mine.workerCount,
      geologistCount: mine.geologistCount,
      blasterCount: mine.blasterCount,
      tapPower: tapPower(mine.toolLevel),
      autoRate: workerRate(mine.workerCount),
    },

    warehouse: {
      fill: warehouseFill,
      capacity: warehouse.capacity,
      fillPercent: Math.round((warehouseFill / warehouse.capacity) * 100),
    },

    transport: {
      speed: transport.speed,
      level: transport.level,
    },

    offlineBonus: 0,
  }
}
