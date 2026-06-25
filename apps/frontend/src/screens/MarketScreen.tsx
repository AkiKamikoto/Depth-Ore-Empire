import { useState, useEffect, useCallback } from 'react'
import { useGameStore } from '../store/gameStore.js'
import { Card } from '../components/ui/Card.js'
import { Button } from '../components/ui/Button.js'
import { ProgressBar } from '../components/ProgressBar.js'
import { theme, ORE_COLOR } from '../theme.js'
import { ORE_CONFIG, getOreByDepth, prestigeMultiplier, calcPrestigePoints, PRESTIGE_MIN_DEPTH } from '@depth-ore/shared'

function useMarketCountdown(nextChangeAt: number, onExpire: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(() => Math.max(0, Math.floor((nextChangeAt - Date.now()) / 1000)))

  useEffect(() => {
    setSecondsLeft(Math.max(0, Math.floor((nextChangeAt - Date.now()) / 1000)))
    const id = setInterval(() => {
      const s = Math.max(0, Math.floor((nextChangeAt - Date.now()) / 1000))
      setSecondsLeft(s)
      if (s === 0) onExpire()
    }, 1000)
    return () => clearInterval(id)
  }, [nextChangeAt, onExpire])

  return secondsLeft
}

export function MarketScreen() {
  const { state, sellAll, prestige, marketMultiplier, marketNextChange, refreshMarketState } = useGameStore()
  const [prestigeConfirm, setPrestigeConfirm] = useState(false)

  const handleMarketExpire = useCallback(() => {
    refreshMarketState()
  }, [refreshMarketState])

  const secondsLeft = useMarketCountdown(marketNextChange, handleMarketExpire)

  if (!state) return null

  const { warehouse, mine, balance, totalEarned, prestigePoints } = state
  const oreType = getOreByDepth(mine.depth)
  const ore = ORE_CONFIG[oreType]
  const accent = ORE_COLOR[oreType]
  const multiplier = prestigeMultiplier(prestigePoints)
  const sellPrice = Math.floor(ore.price * multiplier * marketMultiplier)
  const totalSell = Math.floor(warehouse.fill * sellPrice)
  const canPrestige = mine.depth >= PRESTIGE_MIN_DEPTH
  const pendingPoints = calcPrestigePoints(totalEarned)

  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60
  const countdownStr = `${mins}:${String(secs).padStart(2, '0')}`
  const marketColor =
    marketMultiplier >= 2 ? theme.color.green : marketMultiplier >= 1 ? theme.color.gold : theme.color.red

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Рыночный индикатор */}
      <Card style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 14 }} accent={marketColor}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ color: theme.color.textMuted, fontSize: 13 }}>📈 Рынок</span>
          <span style={{ color: marketColor, fontWeight: 800, fontSize: 22 }}>×{marketMultiplier.toFixed(1)}</span>
        </div>
        <div style={{ color: theme.color.textFaint, fontSize: 12 }}>смена через {countdownStr}</div>
      </Card>

      {/* Продажа */}
      <Card title={<>📦 Продажа руды</>} accent={accent}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
          <span style={{ color: theme.color.text, fontWeight: 600 }}>
            {ore.emoji} {ore.label}
          </span>
          <span style={{ color: theme.color.textMuted, fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
            × {Math.floor(warehouse.fill).toLocaleString()}
          </span>
        </div>
        <div style={{ color: theme.color.textFaint, fontSize: 13, marginBottom: 12 }}>
          {sellPrice.toLocaleString()} монет/ед
          {prestigePoints > 0 && <span style={{ color: theme.color.purple, marginLeft: 6 }}>×{multiplier.toFixed(1)} престиж</span>}
          <span style={{ color: marketColor, marginLeft: 6 }}>×{marketMultiplier.toFixed(1)} рынок</span>
        </div>
        <div style={{ color: theme.color.green, fontSize: 22, fontWeight: 800, marginBottom: 12, fontVariantNumeric: 'tabular-nums' }}>
          = {totalSell.toLocaleString()} 💰
        </div>
        <Button variant="success" onClick={sellAll} disabled={warehouse.fill <= 0}>
          Продать всё
        </Button>
      </Card>

      {/* Статистика */}
      <Card title={<>📊 Статистика</>}>
        <StatRow label="Всего заработано" value={`${Math.floor(totalEarned).toLocaleString()} 💰`} />
        <StatRow label="Очки престижа" value={`✨ ${prestigePoints}`} color={theme.color.purple} />
        <StatRow label="Множитель дохода" value={`×${multiplier.toFixed(1)}`} color={theme.color.green} />
      </Card>

      {/* Престиж */}
      <Card title={<span style={{ color: theme.color.purple }}>✨ Реструктуризация</span>} accent={theme.color.purpleDeep}>
        <p style={{ color: theme.color.textMuted, fontSize: 13, margin: '0 0 12px' }}>
          Сброс шахты, склада и баланса в обмен на очки престижа. Множитель дохода растёт навсегда.
        </p>

        {!canPrestige ? (
          <ProgressBar
            value={mine.depth}
            max={PRESTIGE_MIN_DEPTH}
            color={theme.color.purple}
            label={`Нужна глубина ${PRESTIGE_MIN_DEPTH}м`}
            rightLabel={`${Math.floor(mine.depth)} / ${PRESTIGE_MIN_DEPTH}м`}
          />
        ) : (
          <>
            <div style={{ color: theme.color.purple, fontSize: 14, fontWeight: 700, marginBottom: 12 }}>
              Получите {pendingPoints} ✨ (множитель станет ×{prestigeMultiplier(prestigePoints + pendingPoints).toFixed(1)})
            </div>
            {!prestigeConfirm ? (
              <Button variant="prestige" onClick={() => setPrestigeConfirm(true)} disabled={pendingPoints <= 0}>
                {pendingPoints > 0 ? 'Активировать престиж' : 'Недостаточно заработано'}
              </Button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  variant="prestige"
                  flex={1}
                  onClick={async () => {
                    await prestige()
                    setPrestigeConfirm(false)
                  }}
                >
                  Подтвердить сброс
                </Button>
                <Button variant="ghost" flex={1} onClick={() => setPrestigeConfirm(false)}>
                  Отмена
                </Button>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  )
}

function StatRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 14 }}>
      <span style={{ color: theme.color.textMuted }}>{label}</span>
      <span style={{ color: color ?? theme.color.text, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
    </div>
  )
}
