// Стоимость апгрейда уровня N: baseCost * 1.15^(level-1)
export function upgradeCost(baseCost: number, level: number): number {
  return Math.floor(baseCost * Math.pow(1.15, level - 1))
}

// Мощность тапа в зависимости от уровня инструмента: 1, 2, 4, 8, 16
export function tapPower(toolLevel: number): number {
  return Math.pow(2, toolLevel - 1)
}

// Базовая авто-добыча рабочих (ед/сек) без учёта транспорта
export function workerRate(workerCount: number): number {
  return workerCount * 0.5
}

// Эффективная авто-добыча: рабочие добывают, транспорт вывозит на склад.
// transport.speed выступает множителем пропускной способности.
export function autoMineRate(workerCount: number, transportSpeed: number): number {
  return workerRate(workerCount) * transportSpeed
}

// Очки Престижа: sqrt(totalEarned / 1_000_000)
export function calcPrestigePoints(totalEarned: number): number {
  return Math.floor(Math.sqrt(totalEarned / 1_000_000))
}

// Мультипликатор от престижа: 1 + 0.1 * points
export function prestigeMultiplier(points: number): number {
  return 1 + 0.1 * points
}

export const TOOL_LEVELS = ['Кирка', 'Отбойный молоток', 'Буровая установка', 'Лазерный резак', 'Терраформер']
export const MAX_TOOL_LEVEL = TOOL_LEVELS.length

export const TOOL_BASE_COST = 50
export const WORKER_BASE_COST = 30
export const BLASTER_BASE_COST = 500
export const WAREHOUSE_UPGRADE_CAPACITY = 500
export const WAREHOUSE_UPGRADE_COST = 200
export const TRANSPORT_UPGRADE_COST = 100

// Оффлайн-бонус: максимум 8 часов накопления
export const MAX_OFFLINE_HOURS = 8

// Минимальная глубина для престижа
export const PRESTIGE_MIN_DEPTH = 200
