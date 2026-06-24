import 'dotenv/config.js'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import { redis } from './redis.js'
import { prisma } from './db.js'
import { authRoutes } from './routes/auth.js'
import { mineRoutes } from './routes/mine.js'
import { marketRoutes } from './routes/market.js'
import { upgradeRoutes } from './routes/upgrades.js'
import { startCronJobs } from './cron.js'

const app = Fastify({ logger: true })

await app.register(cors, {
  origin: process.env.WEBAPP_URL ?? true,
  credentials: true,
})

await app.register(rateLimit, {
  max: 60,
  timeWindow: '1 minute',
  keyGenerator: (req) => {
    return (req.headers['x-mock-telegram-id'] as string) ?? req.ip
  },
})

// Routes
await app.register(authRoutes)
await app.register(mineRoutes)
await app.register(marketRoutes)
await app.register(upgradeRoutes)

app.get('/health', async () => ({ ok: true }))

async function start() {
  try {
    await redis.connect()
    await prisma.$connect()
    await startCronJobs()

    const port = Number(process.env.PORT ?? 3000)
    await app.listen({ port, host: '0.0.0.0' })
    console.log(`Backend running on port ${port}`)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
