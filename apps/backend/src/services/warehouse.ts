import { prisma } from '../db.js'
import type { Prisma } from '@prisma/client'
import { WAREHOUSE_UPGRADE_CAPACITY, WAREHOUSE_UPGRADE_COST } from '@depth-ore/shared'

export async function upgradeWarehouse(userId: string): Promise<{ newCapacity: number; cost: number }> {
  const warehouse = await prisma.warehouse.findUniqueOrThrow({ where: { userId } })
  const upgradeLevel = Math.floor((warehouse.capacity - 100) / WAREHOUSE_UPGRADE_CAPACITY) + 1
  const cost = WAREHOUSE_UPGRADE_COST * upgradeLevel

  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { balance: true } })
    if (user.balance < cost) throw new Error('Недостаточно средств')
    await tx.user.update({ where: { id: userId }, data: { balance: { decrement: cost } } })
    await tx.warehouse.update({
      where: { userId },
      data: { capacity: { increment: WAREHOUSE_UPGRADE_CAPACITY } },
    })
  })

  return { newCapacity: warehouse.capacity + WAREHOUSE_UPGRADE_CAPACITY, cost }
}
