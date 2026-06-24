import { useRef, useState, useCallback } from 'react'
import { useGameStore } from '../store/gameStore.js'
import { ProgressBar } from '../components/ProgressBar.js'
import { FloatingNumbers, createFloatItem } from '../components/FloatingNumber.js'
import { TOOL_LEVELS, upgradeCost, TOOL_BASE_COST, WORKER_BASE_COST } from '@depth-ore/shared'

interface FloatItem { id: number; value: number; x: number; y: number }

export function MineScreen() {
  const { state, tap, upgradeTool, hireWorker } = useGameStore()
  const [floats, setFloats] = useState<FloatItem[]>([])
  const batchRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleTap = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    batchRef.current += 1

    // Анимация
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left - 10
    const y = e.clientY - rect.top - 10
    const item = createFloatItem(state?.mine.tapPower ?? 1, x, y)
    setFloats((f) => [...f.slice(-10), item])
    setTimeout(() => setFloats((f) => f.filter((i) => i.id !== item.id)), 1000)

    // Батчинг: отправляем раз в 500мс
    if (!timerRef.current) {
      timerRef.current = setTimeout(async () => {
        const count = batchRef.current
        batchRef.current = 0
        timerRef.current = null
        await tap(count)
      }, 500)
    }
  }, [state, tap])

  if (!state) return null

  const { mine, warehouse, balance } = state
  const toolName = TOOL_LEVELS[mine.toolLevel - 1]
  const nextToolCost = mine.toolLevel < TOOL_LEVELS.length ? upgradeCost(TOOL_BASE_COST, mine.toolLevel) : null
  const nextWorkerCost = upgradeCost(WORKER_BASE_COST, mine.workerCount + 1)
  const warehouseFull = warehouse.fill >= warehouse.capacity

  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Баланс */}
      <div style={{ textAlign: 'center', color: '#fbbf24', fontSize: 22, fontWeight: 700 }}>
        💰 {Math.floor(balance).toLocaleString()} монет
      </div>

      {/* Глубина */}
      <ProgressBar
        label={`Глубина: ${Math.floor(mine.depth)}м — ${mine.oreType === 'stone' ? '🪨 Камень' : mine.oreType === 'coal' ? '🖤 Уголь' : mine.oreType === 'copper' ? '🟤 Медь' : mine.oreType === 'iron' ? '⚙️ Железо' : '🥇 Золото'}`}
        value={mine.depth % 50}
        max={50}
      />

      {/* Кнопка тапа */}
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
        <button
          onClick={handleTap}
          disabled={warehouseFull}
          style={{
            width: 160,
            height: 160,
            borderRadius: '50%',
            fontSize: 64,
            border: 'none',
            background: warehouseFull ? '#374151' : 'radial-gradient(circle, #78350f, #451a03)',
            boxShadow: warehouseFull ? 'none' : '0 0 24px #f59e0b88',
            cursor: warehouseFull ? 'not-allowed' : 'pointer',
            transition: 'transform 0.05s',
          }}
        >
          ⛏️
        </button>
        <FloatingNumbers items={floats} />
      </div>

      {warehouseFull && (
        <div style={{ textAlign: 'center', color: '#ef4444', fontSize: 14 }}>
          ⚠️ Склад заполнен! Продайте руду или расширьте склад.
        </div>
      )}

      {/* Инструмент */}
      <div style={{ background: '#1f2937', borderRadius: 12, padding: 12 }}>
        <div style={{ color: '#d1d5db', marginBottom: 8 }}>
          🔨 Инструмент: <b style={{ color: '#fff' }}>{toolName}</b> (ур. {mine.toolLevel})
          <span style={{ color: '#9ca3af', fontSize: 12, marginLeft: 8 }}>+{mine.tapPower} руды/тап</span>
        </div>
        {nextToolCost !== null ? (
          <button
            onClick={upgradeTool}
            disabled={balance < nextToolCost}
            style={btnStyle(balance >= nextToolCost)}
          >
            Улучшить → {TOOL_LEVELS[mine.toolLevel]} ({nextToolCost.toLocaleString()} монет)
          </button>
        ) : (
          <div style={{ color: '#6b7280', fontSize: 12 }}>Максимальный уровень</div>
        )}
      </div>

      {/* Рабочие */}
      <div style={{ background: '#1f2937', borderRadius: 12, padding: 12 }}>
        <div style={{ color: '#d1d5db', marginBottom: 8 }}>
          👷 Рабочих: <b style={{ color: '#fff' }}>{mine.workerCount}</b>
          <span style={{ color: '#9ca3af', fontSize: 12, marginLeft: 8 }}>авто: {mine.autoRate}/сек</span>
        </div>
        <button
          onClick={hireWorker}
          disabled={balance < nextWorkerCost}
          style={btnStyle(balance >= nextWorkerCost)}
        >
          Нанять рабочего ({nextWorkerCost.toLocaleString()} монет)
        </button>
      </div>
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
