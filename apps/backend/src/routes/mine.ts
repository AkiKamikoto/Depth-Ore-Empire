import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { authMiddleware } from '../middleware/auth.js'
import { processTaps, upgradeTool, hireWorker, hireGeologist, hireBlaster, performBlast } from '../services/mine.js'

const tapSchema = z.object({ count: z.number().int().min(1).max(50) })

export async function mineRoutes(app: FastifyInstance) {
  app.post('/mine/tap', { preHandler: authMiddleware }, async (req, reply) => {
    const parsed = tapSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ error: 'count must be 1-50' })
    }

    try {
      const result = await processTaps(req.dbUserId, parsed.data.count)
      return reply.send(result)
    } catch (err) {
      return reply.status(400).send({ error: (err as Error).message })
    }
  })

  app.post('/mine/upgrade/tool', { preHandler: authMiddleware }, async (req, reply) => {
    try {
      const result = await upgradeTool(req.dbUserId)
      return reply.send(result)
    } catch (err) {
      return reply.status(400).send({ error: (err as Error).message })
    }
  })

  app.post('/mine/upgrade/worker', { preHandler: authMiddleware }, async (req, reply) => {
    try {
      const result = await hireWorker(req.dbUserId)
      return reply.send(result)
    } catch (err) {
      return reply.status(400).send({ error: (err as Error).message })
    }
  })

  app.post('/mine/upgrade/geologist', { preHandler: authMiddleware }, async (req, reply) => {
    try {
      const result = await hireGeologist(req.dbUserId)
      return reply.send(result)
    } catch (err) {
      return reply.status(400).send({ error: (err as Error).message })
    }
  })

  app.post('/mine/upgrade/blaster', { preHandler: authMiddleware }, async (req, reply) => {
    try {
      const result = await hireBlaster(req.dbUserId)
      return reply.send(result)
    } catch (err) {
      return reply.status(400).send({ error: (err as Error).message })
    }
  })

  app.post('/mine/blast', { preHandler: authMiddleware }, async (req, reply) => {
    try {
      const result = await performBlast(req.dbUserId)
      return reply.send(result)
    } catch (err) {
      return reply.status(400).send({ error: (err as Error).message })
    }
  })
}
