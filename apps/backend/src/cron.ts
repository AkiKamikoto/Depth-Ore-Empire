import cron from 'node-cron'
import { prisma } from './db.js'
import { redis, keys } from './redis.js'
import { updateMarketPrice, ensureMarketInitialized } from './services/marketPrice.js'

// Каждую секунду: транспорт перевозит руду из шахты на склад
// Реализовано через инкремент: склад пополняется со скоростью transport.speed ед/сек
// (В нашей упрощённой модели руда накапливается прямо в складе через тапы и авто)
// Этот cron обрабатывает авто-добычу рабочих -> склад

export async function startCronJobs() {
  await ensureMarketInitialized()

  // Авто-майнинг: каждые 5 секунд начисляем руду от рабочих
  cron.schedule('*/5 * * * * *', async () => {
    try {
      const mines = await prisma.mine.findMany({
        where: { workerCount: { gt: 0 } },
        include: {
          user: { include: { warehouse: true } },
        },
      })

      for (const mine of mines) {
        const user = mine.user
        const capacity = user.warehouse!.capacity
        const warehouseKey = keys.warehouse(user.telegramId)
        const currentFill = Number(await redis.get(warehouseKey)) || 0

        if (currentFill >= capacity) continue

        // 0.5 ед/сек на рабочего * 5 секунд интервала
        const autoMined = mine.workerCount * 0.5 * 5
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
