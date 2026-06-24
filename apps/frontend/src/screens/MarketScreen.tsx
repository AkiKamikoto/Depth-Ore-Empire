import { useState, useEffect, useCallback } from 'react'
import { useGameStore } from '../store/gameStore.js'
import { ORE_CONFIG, prestigeMultiplier, PRESTIGE_MIN_DEPTH } from '@depth-ore/shared'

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
  const oreConfig = ORE_CONFIG[mine.oreType]
  const multiplier = prestigeMultiplier(prestigePoints)
  const sellPrice = Math.floor(oreConfig.price * multiplier * marketMultiplier)
  const totalSell = Math.floor(warehouse.fill * sellPrice)
  const canPrestige = mine.depth >= PRESTIGE_MIN_DEPTH

  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60
  const countdownStr = `${mins}:${String(secs).padStart(2, '0')}`
  const multiplierColor = marketMultiplier >= 2 ? '#34d399' : marketMultiplier >= 1 ? '#fbbf24' : '#f87171'

  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ textAlign: 'center', color: '#fbbf24', fontSize: 22, fontWeight: 700 }}>
        💰 {Math.floor(balance).toLocaleString()} монет
      </div>

      {/* Рыночный индикатор */}
      <div style={{ background: '#1f2937', borderRadius: 12, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ color: '#9ca3af', fontSize: 12 }}>📈 Рынок</span>
          <span style={{ color: multiplierColor, fontWeight: 700, fontSize: 20, marginLeft: 8 }}>
            ×{marketMultiplier.toFixed(1)}
          </span>
        </div>
        <div style={{ color: '#6b7280', fontSize: 12 }}>
          Смена через {countdownStr}
        </div>
      </div>

      {/* Текущая руда */}
      <div style={{ background: '#1f2937', borderRadius: 12, padding: 16 }}>
        <h3 style={{ color: '#fff', margin: '0 0 12px' }}>📦 Склад</h3>
        <div style={{ color: '#d1d5db', marginBottom: 4 }}>
          {oreConfig.emoji} {oreConfig.label} × {Math.floor(warehouse.fill)}
        </div>
        <div style={{ color: '#9ca3af', fontSize: 13, marginBottom: 12 }}>
          Цена: {sellPrice} монет/ед
          {prestigePoints > 0 && (
            <span style={{ color: '#a78bfa', marginLeft: 8 }}>
              (×{multiplier.toFixed(1)} престиж)
            </span>
          )}
          <span style={{ color: multiplierColor, marginLeft: 8 }}>
            (×{marketMultiplier.toFixed(1)} рынок)
          </span>
        </div>
        <div style={{ color: '#34d399', fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
          = {totalSell.toLocaleString()} монет
        </div>
        <button
          onClick={sellAll}
          disabled={warehouse.fill <= 0}
          style={{
            width: '100%',
            padding: '12px 16px',
            borderRadius: 8,
            border: 'none',
            background: warehouse.fill > 0 ? '#059669' : '#374151',
            color: warehouse.fill > 0 ? '#fff' : '#6b7280',
            fontWeight: 700,
            cursor: warehouse.fill > 0 ? 'pointer' : 'not-allowed',
            fontSize: 16,
          }}
        >
          Продать всё
        </button>
      </div>

      {/* Статистика */}
      <div style={{ background: '#1f2937', borderRadius: 12, padding: 16 }}>
        <h3 style={{ color: '#fff', margin: '0 0 8px' }}>📊 Статистика</h3>
        <div style={{ color: '#9ca3af', fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>Всего заработано: <b style={{ color: '#d1d5db' }}>{Math.floor(totalEarned).toLocaleString()}</b></span>
          <span>Очки Престижа: <b style={{ color: '#a78bfa' }}>{prestigePoints}</b></span>
          <span>Множитель: <b style={{ color: '#34d399' }}>×{multiplier.toFixed(1)}</b></span>
        </div>
      </div>

      {/* Престиж */}
      {canPrestige && (
        <div style={{ background: '#1e1b4b', border: '1px solid #7c3aed', borderRadius: 12, padding: 16 }}>
          <h3 style={{ color: '#a78bfa', margin: '0 0 8px' }}>✨ Реструктуризация (Престиж)</h3>
          <p style={{ color: '#c4b5fd', fontSize: 13, margin: '0 0 12px' }}>
            Сброс шахты и баланса за очки Престижа. Множитель дохода растёт навсегда.
          </p>
          {!prestigeConfirm ? (
            <button
              onClick={() => setPrestigeConfirm(true)}
              style={{ ...btnStyle(true), background: '#7c3aed' }}
            >
              Активировать Престиж
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={async () => { await prestige(); setPrestigeConfirm(false) }}
                style={{ ...btnStyle(true), background: '#7c3aed', flex: 1 }}
              >
                Подтвердить
              </button>
              <button
                onClick={() => setPrestigeConfirm(false)}
                style={{ ...btnStyle(false), flex: 1 }}
              >
                Отмена
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function btnStyle(enabled: boolean): React.CSSProperties {
  return {
    width: '100%',
    padding: '10px 16px',
    borderRadius: 8,
    border: 'none',
    background: enabled ? '#d97706' : '#374151',
    color: enabled ? '#fff' : '#6b7280',
    fontWeight: 600,
    cursor: enabled ? 'pointer' : 'not-allowed',
    fontSize: 14,
  }
}
