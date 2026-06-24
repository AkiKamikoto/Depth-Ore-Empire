# План разработки: Depth Ore Empire

## Контекст

Telegram Mini App — инкрементальный кликер с логистической цепочкой (добыча → перевозка → продажа). MVP уже реализован: все 4 базовых этапа из плана. Нужно двигаться к полноценному продукту с монетизацией, прогрессией и вирусной механикой.

---

## Что уже сделано (MVP готов)

| Система | Статус |
|---------|--------|
| Fastify + PostgreSQL + Redis | ✅ |
| Telegram WebApp авторизация | ✅ |
| Тапы + batch-отправка (500мс) | ✅ |
| Рабочие (авто-майнинг, cron каждые 5с) | ✅ |
| Склад + транспорт с апгрейдами | ✅ |
| Продажа руды (`/market/sell`) | ✅ |
| Престиж-система | ✅ |
| Оффлайн-бонус + реклама (заглушка) | ✅ |
| React UI: Mine / Warehouse / Market | ✅ |
| 5 видов руды (Камень → Золото) | ✅ |
| 5 уровней инструментов (Кирка → Терраформер) | ✅ |
| Базовая балансировка в `constants.ts` | ✅ |

---

## Этап 2: Расширенная прогрессия и экономика ✅

### Шаг 1: Больше руд (глубокие слои) ✅

Добавить в `packages/shared/src/ore.ts` новые типы:

```
Platinum  → depth 250, price 1500
Uranium   → depth 300, price 7000
Mythril   → depth 400, price 35000
Plutonium → depth 500, price 180000
```

Затронутые файлы:
- `packages/shared/src/ore.ts` — добавить записи в `ORE_CONFIG` ✅
- `packages/shared/src/types.ts` — расширить тип `OreType` ✅
- `apps/frontend/src/screens/MineScreen.tsx` — отображение текущей руды/биома ✅

### Шаг 2: Динамический рынок ✅

Цены меняются каждые 10 минут (множитель 0.5x–3x через Redis).

Новый файл: `apps/backend/src/services/marketPrice.ts` ✅
- Cron job каждые 10 минут → случайный множитель → `redis.set('market:multiplier', value)` ✅
- `apps/backend/src/routes/market.ts` — `/market/state` возвращает текущий множитель и время до следующего ✅
- `apps/frontend/src/screens/MarketScreen.tsx` — таймер и отображение текущей цены ✅

### Шаг 3: Расширенная система рабочих ✅

В `apps/backend/prisma/schema.prisma`: ✅
```prisma
Mine {
  ...
  geologistCount Int @default(0)  // шанс редкой руды +5% каждый
  blasterCount   Int @default(0)  // мгновенный х10 бонус раз в минуту
}
```

- `apps/backend/src/services/mine.ts` — логика геологов и взрывников ✅
- `apps/frontend/src/screens/MineScreen.tsx` — кнопки найма ✅

> ⚠️ Требует `pnpm prisma migrate dev` при следующем запуске с БД

---

## Этап 3: Монетизация

### Шаг 4: Adsgram интеграция

Реальная интеграция Adsgram SDK (сейчас только заглушка).

- `apps/frontend/src/main.tsx` или `index.html` — подключить скрипт Adsgram
- `apps/frontend/src/components/AdButton.tsx` — переиспользуемый компонент кнопки рекламы
- Бусты за рекламу:
  - **Оффлайн-бонус** (уже есть заглушка) → `POST /boost/offline-ad` ✅ заглушка есть
  - **Золотая жила**: следующие 5 минут руда +1 тир → `POST /boost/golden-vein`
  - **Ускорение конвейера**: х3 транспорт на 10 минут → `POST /boost/transport-speed`

Новые роуты в `apps/backend/src/routes/boost.ts`.

### Шаг 5: Telegram Stars (донат)

- Расширение склада навсегда (самая болезненная точка)
- VIP-статус: +50% к оффлайн-доходу, без рекламы
- `apps/backend/src/routes/payments.ts` — обработка Telegram Stars webhook

---

## Этап 4: Социальные механики и вирусность

### Шаг 6: Реферальная система

```prisma
User {
  ...
  referredBy    String?
  referralCount Int @default(0)
}
```

- При регистрации проверяем `start_param` из Telegram initData
- `POST /referral/claim` — выдать бонус (менеджер на 24ч или перм. множитель)
- `apps/frontend/src/screens/MarketScreen.tsx` — блок "Пригласи друга"

### Шаг 7: Еженедельные ивенты

- Cron job — по расписанию устанавливать флаг `event:meteor_rain` в Redis
- Во время ивента все получают +2 тира к руде
- `apps/frontend/src/components/EventBanner.tsx` — баннер активного ивента

---

## Этап 5: Балансировка и полировка

### Шаг 8: Защита от читов

В `apps/backend/src/routes/mine.ts` (POST /mine/tap):
- Максимум 30 тапов за 500мс (сейчас не ограничено)
- Проверка: если склад заполнен → отклонять тапы

### Шаг 9: UI/UX улучшения

- Анимация биома при смене руды
- Звуковые эффекты (Telegram Web App имеет `HapticFeedback`)
- Туториал для новых игроков (первые шаги)

---

## Порядок выполнения

**~~Приоритет 1 (сделано):~~ Этап 2 — Шаги 1-3 (прогрессия, рынок, рабочие) ✅**
**Приоритет 2 (сейчас):** Этап 3 — Шаги 4-5 (монетизация)
**Приоритет 3:** Этап 4 — Шаги 6-7 (соцмеханики)
**Приоритет 4:** Этап 5 — Полировка

---

## Проверка

После каждого шага:
1. `pnpm typecheck` — проверка типов
2. `pnpm dev` — запустить локально и проверить в браузере
3. Протестировать в Telegram через ngrok (для WebApp)
