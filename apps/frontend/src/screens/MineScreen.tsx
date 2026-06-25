import { useRef, useState, useCallback } from 'react'
import { useGameStore } from '../store/gameStore.js'
import { ProgressBar } from '../components/ProgressBar.js'
import { FloatingNumbers, createFloatItem } from '../components/FloatingNumber.js'
import { Card } from '../components/ui/Card.js'
import { Button, Price } from '../components/ui/Button.js'
import { theme, ORE_COLOR } from '../theme.js'
import {
  TOOL_LEVELS,
  MAX_TOOL_LEVEL,
  upgradeCost,
  TOOL_BASE_COST,
  WORKER_BASE_COST,
  BLASTER_BASE_COST,
  ORE_CONFIG,
  getOreByDepth,
  type OreType,
} from '@depth-ore/shared'

interface FloatItem { id: number; value: number; x: number; y: number }

// Биомы по возрастанию глубины
const ORE_TIERS = (Object.entries(ORE_CONFIG) as [OreType, (typeof ORE_CONFIG)[OreType]][])
  .sort((a, b) => a[1].depth - b[1].depth)

function nextOre(depth: number): { ore: OreType; atDepth: number } | null {
  const current = getOreByDepth(depth)
  const idx = ORE_TIERS.findIndex(([t]) => t === current)
  if (idx >= ORE_TIERS.length - 1) return null
  const [ore, cfg] = ORE_TIERS[idx + 1]
  return { ore, atDepth: cfg.depth }
}

export function MineScreen() {
  const { state, tap, upgradeTool, hireWorker, hireBlaster, blast } = useGameStore()
  const [floats, setFloats] = useState<FloatItem[]>([])
  const batchRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleTap = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    batchRef.current += 1

    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left - 10
    const y = e.clientY - rect.top - 10
    const item = createFloatItem(state?.mine.tapPower ?? 1, x, y)
    setFloats((f) => [...f.slice(-10), item])
    setTimeout(() => setFloats((f) => f.filter((i) => i.id !== item.id)), 1000)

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
  const oreType = getOreByDepth(mine.depth)
  const ore = ORE_CONFIG[oreType]
  const accent = ORE_COLOR[oreType]
  const toolName = TOOL_LEVELS[mine.toolLevel - 1]
  const nextToolCost = mine.toolLevel < MAX_TOOL_LEVEL ? upgradeCost(TOOL_BASE_COST, mine.toolLevel) : null
  const nextWorkerCost = upgradeCost(WORKER_BASE_COST, mine.workerCount + 1)
  const nextBlasterCost = upgradeCost(BLASTER_BASE_COST, mine.blasterCount + 1)
  const warehouseFull = warehouse.fill >= warehouse.capacity

  const next = nextOre(mine.depth)
  const segStart = ore.depth
  const segEnd = next ? next.atDepth : ore.depth + 50
  const depthLabel = next
    ? `${next.atDepth - Math.floor(mine.depth)}м до ${ORE_CONFIG[next.ore].emoji} ${ORE_CONFIG[next.ore].label}`
    : 'Максимальная глубина'

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Текущий биом / глубина */}
      <Card accent={accent} style={{ textAlign: 'center', padding: 14 }}>
        <div style={{ fontSize: 13, color: theme.color.textMuted }}>
          Глубина <b style={{ color: theme.color.text }}>{Math.floor(mine.depth)}м</b> · добываем
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, color: accent, margin: '4px 0 12px' }}>
          {ore.emoji} {ore.label}
        </div>
        <ProgressBar value={mine.depth - segStart} max={segEnd - segStart} color={accent} label={depthLabel} showValues={false} />
      </Card>

      {/* Кнопка добычи */}
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
        <button
          onClick={handleTap}
          disabled={warehouseFull}
          className="doe-tap"
          style={{
            width: 176,
            height: 176,
            borderRadius: '50%',
            fontSize: 68,
            border: `3px solid ${warehouseFull ? theme.color.border : `${accent}88`}`,
            background: warehouseFull ? theme.color.bgElevated : 'radial-gradient(circle at 50% 35%, #78350f, #2a1402)',
            boxShadow: warehouseFull ? 'none' : theme.shadow.glow(accent),
            cursor: warehouseFull ? 'not-allowed' : 'pointer',
            transition: 'box-shadow 0.2s',
          }}
        >
          ⛏️
        </button>
        <FloatingNumbers items={floats} />
      </div>

      {warehouseFull && (
        <div
          style={{
            textAlign: 'center',
            color: theme.color.red,
            fontSize: 13,
            background: `${theme.color.red}14`,
            border: `1px solid ${theme.color.red}44`,
            borderRadius: theme.radius.sm,
            padding: '8px 12px',
          }}
        >
          ⚠️ Склад заполнен — продайте руду или расширьте склад
        </div>
      )}

      {/* Инструмент */}
      <Card title={<>🔨 Инструмент</>}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <span style={{ color: theme.color.text, fontWeight: 600 }}>
            {toolName} <span style={{ color: theme.color.textFaint, fontWeight: 400 }}>· ур. {mine.toolLevel}</span>
          </span>
          <span style={{ color: theme.color.amber, fontSize: 13, fontWeight: 700 }}>+{mine.tapPower}/тап</span>
        </div>
        {nextToolCost !== null ? (
          <Button onClick={upgradeTool} disabled={balance < nextToolCost}>
            {TOOL_LEVELS[mine.toolLevel]} · <Price value={nextToolCost} affordable={balance >= nextToolCost} />
          </Button>
        ) : (
          <div style={{ color: theme.color.textFaint, fontSize: 13, textAlign: 'center' }}>Максимальный уровень</div>
        )}
      </Card>

      {/* Рабочие */}
      <Card title={<>👷 Рабочие</>}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <span style={{ color: theme.color.text, fontWeight: 600 }}>{mine.workerCount} в шахте</span>
          <span style={{ color: theme.color.green, fontSize: 13, fontWeight: 700 }}>авто {mine.autoRate.toFixed(1)}/сек</span>
        </div>
        <Button onClick={hireWorker} disabled={balance < nextWorkerCost}>
          Нанять рабочего · <Price value={nextWorkerCost} affordable={balance >= nextWorkerCost} />
        </Button>
      </Card>

      {/* Взрывники */}
      <Card title={<>💥 Взрывники</>}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <span style={{ color: theme.color.text, fontWeight: 600 }}>{mine.blasterCount} в бригаде</span>
          <span style={{ color: theme.color.red, fontSize: 13, fontWeight: 700 }}>
            +{(mine.blasterCount * mine.tapPower * 10).toLocaleString()}/взрыв
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button onClick={hireBlaster} disabled={balance < nextBlasterCost} flex={1}>
            Нанять · <Price value={nextBlasterCost} affordable={balance >= nextBlasterCost} />
          </Button>
          {mine.blasterCount > 0 && (
            <Button variant="danger" onClick={blast} disabled={warehouseFull} flex={1}>
              💥 Взрыв!
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}
