import { prisma } from '../db.js'
import type { Prisma } from '@prisma/client'
import { upgradeCost, TRANSPORT_UPGRADE_COST } from '@depth-ore/shared'

export async function upgradeTransport(userId: string): Promise<{ newLevel: number; newSpeed: number; cost: number }> {
  const transport = await prisma.transport.findUniqueOrThrow({ where: { userId } })
  const cost = upgradeCost(TRANSPORT_UPGRADE_COST, transport.level)

  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { balance: true } })
    if (user.balance < cost) throw new Error('Недостаточно средств')
    await tx.user.update({ where: { id: userId }, data: { balance: { decrement: cost } } })
    await tx.transport.update({
      where: { userId },
      data: {
        level: { increment: 1 },
        speed: { increment: 0.5 },
      },
    })
  })

  return {
    newLevel: transport.level + 1,
    newSpeed: transport.speed + 0.5,
    cost,
  }
}
