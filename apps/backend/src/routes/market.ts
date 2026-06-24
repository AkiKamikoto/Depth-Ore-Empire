import type { FastifyInstance } from 'fastify'
import { authMiddleware } from '../middleware/auth.js'
import { sellAll } from '../services/market.js'

export async function marketRoutes(app: FastifyInstance) {
  app.post('/market/sell', { preHandler: authMiddleware }, async (req, reply) => {
    try {
      const result = await sellAll(req.dbUserId)
      return reply.send(result)
    } catch (err) {
      return reply.status(400).send({ error: (err as Error).message })
    }
  })
}
