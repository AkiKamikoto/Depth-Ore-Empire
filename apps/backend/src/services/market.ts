import { prisma } from '../db.js'
import { redis, keys } from '../redis.js'
import { getOreByDepth, ORE_CONFIG, prestigeMultiplier } from '@depth-ore/shared'
import type { SellResponse } from '@depth-ore/shared'
import { getMarketState } from './marketPrice.js'

export async function sellAll(userId: string): Promise<SellResponse> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { mine: true },
  })

  const warehouseKey = keys.warehouse(user.telegramId)
  const fill = Number(await redis.get(warehouseKey)) || 0

  if (fill <= 0) {
    return { sold: 0, earned: 0, newBalance: user.balance }
  }

  const oreType = getOreByDepth(user.mine!.depth)
  const basePrice = ORE_CONFIG[oreType].price
  const multiplier = prestigeMultiplier(user.prestigePoints)
  const { multiplier: marketMultiplier } = await getMarketState()
  const earned = Math.floor(fill * basePrice * multiplier * marketMultiplier)

  await redis.set(warehouseKey, 0)
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      balance: { increment: earned },
      totalEarned: { increment: earned },
    },
  })

  return { sold: fill, earned, newBalance: updatedUser.balance }
}
