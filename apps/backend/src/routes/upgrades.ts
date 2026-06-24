import type { FastifyInstance } from 'fastify'
import { authMiddleware } from '../middleware/auth.js'
import { upgradeWarehouse } from '../services/warehouse.js'
import { upgradeTransport } from '../services/transport.js'
import { doubleOfflineBonus } from '../services/offline.js'
import { performPrestige } from '../services/prestige.js'
import { z } from 'zod'

const offlineBonusSchema = z.object({ originalBonus: z.number().int().min(1) })

export async function upgradeRoutes(app: FastifyInstance) {
  app.post('/warehouse/upgrade', { preHandler: authMiddleware }, async (req, reply) => {
    try {
      const result = await upgradeWarehouse(req.dbUserId)
      return reply.send(result)
    } catch (err) {
      return reply.status(400).send({ error: (err as Error).message })
    }
  })

  app.post('/transport/upgrade', { preHandler: authMiddleware }, async (req, reply) => {
    try {
      const result = await upgradeTransport(req.dbUserId)
      return reply.send(result)
    } catch (err) {
      return reply.status(400).send({ error: (err as Error).message })
    }
  })

  app.post('/boost/offline-ad', { preHandler: authMiddleware }, async (req, reply) => {
    const parsed = offlineBonusSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid originalBonus' })
    }
    await doubleOfflineBonus(req.dbUserId, parsed.data.originalBonus)
    return reply.send({ ok: true })
  })

  app.post('/prestige', { preHandler: authMiddleware }, async (req, reply) => {
    try {
      const result = await performPrestige(req.dbUserId)
      return reply.send(result)
    } catch (err) {
      return reply.status(400).send({ error: (err as Error).message })
    }
  })
}
