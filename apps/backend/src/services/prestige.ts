import { prisma } from '../db.js'
import { redis, keys } from '../redis.js'
import { calcPrestigePoints, PRESTIGE_MIN_DEPTH } from '@depth-ore/shared'

export async function performPrestige(userId: string): Promise<{ newPoints: number; totalPoints: number }> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { mine: true },
  })

  if (user.mine!.depth < PRESTIGE_MIN_DEPTH) {
    throw new Error(`Для Престижа нужна глубина ${PRESTIGE_MIN_DEPTH}м (золотой биом)`)
  }

  const newPoints = calcPrestigePoints(user.totalEarned)
  if (newPoints <= 0) {
    throw new Error('Недостаточно заработано для получения очков Престижа')
  }

  // Сбросить склад в Redis
  await redis.set(keys.warehouse(user.telegramId), 0)

  await prisma.$transaction([
    // Сбросить шахту
    prisma.mine.update({
      where: { userId },
      data: { depth: 0, toolLevel: 1, workerCount: 0 },
    }),
    // Сбросить склад до дефолта
    prisma.warehouse.update({
      where: { userId },
      data: { capacity: 100 },
    }),
    // Сбросить транспорт
    prisma.transport.update({
      where: { userId },
      data: { level: 1, speed: 1.0 },
    }),
    // Сбросить баланс, добавить очки престижа
    prisma.user.update({
      where: { id: userId },
      data: {
        balance: 0,
        totalEarned: 0,
        prestigePoints: { increment: newPoints },
        lastOnline: new Date(),
      },
    }),
  ])

  return { newPoints, totalPoints: user.prestigePoints + newPoints }
}
