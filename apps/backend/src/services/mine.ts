import { prisma } from '../db.js'
import type { Prisma } from '@prisma/client'
import { redis, keys } from '../redis.js'
import { tapPower, upgradeCost, TOOL_BASE_COST, WORKER_BASE_COST, GEOLOGIST_BASE_COST, BLASTER_BASE_COST, MAX_TOOL_LEVEL } from '@depth-ore/shared'

const DEPTH_PER_TAP = 0.1  // метров за 1 ед. добытой руды

export async function processTaps(userId: string, count: number): Promise<{ added: number }> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { mine: true, warehouse: true },
  })

  const mine = user.mine!
  const capacity = user.warehouse!.capacity
  const warehouseKey = keys.warehouse(user.telegramId)

  const currentFill = Number(await redis.get(warehouseKey)) || 0
  const available = capacity - currentFill

  if (available <= 0) {
    return { added: 0 }
  }

  const power = tapPower(mine.toolLevel)
  // Each geologist gives +5% chance to get 1.5x ore per batch
  const geologistBonus = Math.random() < mine.geologistCount * 0.05 ? 1.5 : 1.0
  const maxCanAdd = Math.min(count * power * geologistBonus, available)
  const toAdd = Math.max(0, maxCanAdd)

  if (toAdd > 0) {
    await redis.incrbyfloat(warehouseKey, toAdd)
    // Углубляемся пропорционально добытому
    await prisma.mine.update({
      where: { userId },
      data: { depth: { increment: toAdd * DEPTH_PER_TAP } },
    })
  }

  return { added: toAdd }
}

export async function upgradeTool(userId: string): Promise<{ newLevel: number; cost: number }> {
  const mine = await prisma.mine.findUniqueOrThrow({ where: { userId } })

  if (mine.toolLevel >= MAX_TOOL_LEVEL) {
    throw new Error('Максимальный уровень инструмента')
  }

  const cost = upgradeCost(TOOL_BASE_COST, mine.toolLevel)

  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { balance: true } })
    if (user.balance < cost) throw new Error('Недостаточно средств')
    await tx.user.update({ where: { id: userId }, data: { balance: { decrement: cost } } })
    await tx.mine.update({ where: { userId }, data: { toolLevel: { increment: 1 } } })
  })

  return { newLevel: mine.toolLevel + 1, cost }
}

export async function hireWorker(userId: string): Promise<{ workerCount: number; cost: number }> {
  const mine = await prisma.mine.findUniqueOrThrow({ where: { userId } })
  const cost = upgradeCost(WORKER_BASE_COST, mine.workerCount + 1)

  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { balance: true } })
    if (user.balance < cost) throw new Error('Недостаточно средств')
    await tx.user.update({ where: { id: userId }, data: { balance: { decrement: cost } } })
    await tx.mine.update({ where: { userId }, data: { workerCount: { increment: 1 } } })
  })

  return { workerCount: mine.workerCount + 1, cost }
}

export async function hireGeologist(userId: string): Promise<{ geologistCount: number; cost: number }> {
  const mine = await prisma.mine.findUniqueOrThrow({ where: { userId } })
  const cost = upgradeCost(GEOLOGIST_BASE_COST, mine.geologistCount + 1)

  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { balance: true } })
    if (user.balance < cost) throw new Error('Недостаточно средств')
    await tx.user.update({ where: { id: userId }, data: { balance: { decrement: cost } } })
    await tx.mine.update({ where: { userId }, data: { geologistCount: { increment: 1 } } })
  })

  return { geologistCount: mine.geologistCount + 1, cost }
}

export async function hireBlaster(userId: string): Promise<{ blasterCount: number; cost: number }> {
  const mine = await prisma.mine.findUniqueOrThrow({ where: { userId } })
  const cost = upgradeCost(BLASTER_BASE_COST, mine.blasterCount + 1)

  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { balance: true } })
    if (user.balance < cost) throw new Error('Недостаточно средств')
    await tx.user.update({ where: { id: userId }, data: { balance: { decrement: cost } } })
    await tx.mine.update({ where: { userId }, data: { blasterCount: { increment: 1 } } })
  })

  return { blasterCount: mine.blasterCount + 1, cost }
}

export async function performBlast(userId: string): Promise<{ added: number }> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { mine: true, warehouse: true },
  })

  const mine = user.mine!
  if (mine.blasterCount === 0) throw new Error('Нет взрывников')

  const cooldownKey = keys.blastCooldown(user.telegramId)
  const onCooldown = await redis.get(cooldownKey)
  if (onCooldown) throw new Error('Взрывники на перезарядке (ждите минуту)')

  const capacity = user.warehouse!.capacity
  const warehouseKey = keys.warehouse(user.telegramId)
  const currentFill = Number(await redis.get(warehouseKey)) || 0
  const available = capacity - currentFill

  const blastAmount = mine.blasterCount * tapPower(mine.toolLevel) * 10
  const toAdd = Math.min(blastAmount, available)

  if (toAdd > 0) {
    await redis.incrbyfloat(warehouseKey, toAdd)
    await prisma.mine.update({ where: { userId }, data: { depth: { increment: toAdd * 0.1 } } })
  }

  await redis.set(cooldownKey, '1', 'EX', 60)

  return { added: toAdd }
}
