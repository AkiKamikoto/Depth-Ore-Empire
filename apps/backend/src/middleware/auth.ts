import { createHmac } from 'crypto'
import type { FastifyRequest, FastifyReply } from 'fastify'
import { prisma } from '../db.js'

interface TelegramUser {
  id: number
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
}

declare module 'fastify' {
  interface FastifyRequest {
    telegramUser: TelegramUser
    dbUserId: string
  }
}

function validateInitData(initData: string, botToken: string): TelegramUser | null {
  const params = new URLSearchParams(initData)
  const hash = params.get('hash')
  if (!hash) return null

  params.delete('hash')

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n')

  const secretKey = createHmac('sha256', 'WebAppData').update(botToken).digest()
  const expectedHash = createHmac('sha256', secretKey).update(dataCheckString).digest('hex')

  if (expectedHash !== hash) return null

  const userParam = params.get('user')
  if (!userParam) return null

  try {
    return JSON.parse(userParam) as TelegramUser
  } catch {
    return null
  }
}

export async function authMiddleware(req: FastifyRequest, reply: FastifyReply) {
  const initData = req.headers['telegram-init-data'] as string | undefined

  // В dev-режиме разрешаем mock-данные
  if (process.env.NODE_ENV === 'development' && req.headers['x-mock-telegram-id']) {
    const mockId = BigInt(req.headers['x-mock-telegram-id'] as string)
    const user = await getOrCreateUser(mockId, 'dev_user')
    req.telegramUser = { id: Number(mockId), first_name: 'Dev', username: 'dev_user' }
    req.dbUserId = user.id
    return
  }

  if (!initData) {
    return reply.status(401).send({ error: 'Missing Telegram-Init-Data header' })
  }

  const botToken = process.env.BOT_TOKEN
  if (!botToken) {
    return reply.status(500).send({ error: 'BOT_TOKEN not configured' })
  }

  const telegramUser = validateInitData(initData, botToken)
  if (!telegramUser) {
    return reply.status(401).send({ error: 'Invalid Telegram InitData' })
  }

  const user = await getOrCreateUser(BigInt(telegramUser.id), telegramUser.username)
  req.telegramUser = telegramUser
  req.dbUserId = user.id
}

async function getOrCreateUser(telegramId: bigint, username: string | undefined) {
  return prisma.user.upsert({
    where: { telegramId },
    create: {
      telegramId,
      username: username ?? null,
      mine: { create: {} },
      warehouse: { create: {} },
      transport: { create: {} },
    },
    update: {
      username: username ?? undefined,
      lastOnline: new Date(),
    },
  })
}
