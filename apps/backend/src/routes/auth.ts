import type { FastifyInstance } from 'fastify'
import { prisma } from '../db.js'
import { authMiddleware } from '../middleware/auth.js'
import { getGameState } from '../services/gameState.js'
import { calcAndApplyOfflineBonus } from '../services/offline.js'

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/init', { preHandler: authMiddleware }, async (req, reply) => {
    const userId = req.dbUserId

    const offlineBonus = await calcAndApplyOfflineBonus(userId)

    // Обновить lastOnline
    await prisma.user.update({
      where: { id: userId },
      data: { lastOnline: new Date() },
    })

    const gameState = await getGameState(userId)
    gameState.offlineBonus = offlineBonus

    return reply.send({
      user: {
        telegramId: String(req.telegramUser.id),
        username: req.telegramUser.username ?? null,
      },
      gameState,
    })
  })

  app.get('/game/state', { preHandler: authMiddleware }, async (req, reply) => {
    const gameState = await getGameState(req.dbUserId)
    return reply.send(gameState)
  })
}
