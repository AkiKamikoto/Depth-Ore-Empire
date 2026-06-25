import cron from 'node-cron'
import { prisma } from './db.js'
import { redis, keys } from './redis.js'
import { autoMineRate } from '@depth-ore/shared'
import { updateMarketPrice, ensureMarketInitialized } from './services/marketPrice.js'

const AUTO_MINE_INTERVAL_SEC = 5

// Авто-майнинг: рабочие добывают руду, транспорт вывозит её на склад.
// Эффективная скорость = рабочие × базовая ставка × скорость транспорта.

export async function startCronJobs() {
  await ensureMarketInitialized()

  cron.schedule(`*/${AUTO_MINE_INTERVAL_SEC} * * * * *`, async () => {
    try {
      const mines = await prisma.mine.findMany({
        where: { workerCount: { gt: 0 } },
        include: {
          user: { include: { warehouse: true, transport: true } },
        },
      })

      for (const mine of mines) {
        const user = mine.user
        const capacity = user.warehouse!.capacity
        const transportSpeed = user.transport?.speed ?? 1
        const warehouseKey = keys.warehouse(user.telegramId)
        const currentFill = Number(await redis.get(warehouseKey)) || 0

        if (currentFill >= capacity) continue

        const autoMined = autoMineRate(mine.workerCount, transportSpeed) * AUTO_MINE_INTERVAL_SEC
        const toAdd = Math.min(autoMined, capacity - currentFill)

        if (toAdd > 0) {
          await redis.incrbyfloat(warehouseKey, toAdd)
          await prisma.mine.update({
            where: { id: mine.id },
            data: { depth: { increment: toAdd * 0.1 } },
          })
        }
      }
    } catch (err) {
      console.error('Cron autoMine error:', err)
    }
  })

  // Обновление цен на рынке каждые 10 минут
  cron.schedule('*/10 * * * *', async () => {
    try {
      await updateMarketPrice()
    } catch (err) {
      console.error('Cron marketPrice error:', err)
    }
  })

  console.log('Cron jobs started')
}
