import { useGameStore } from '../store/gameStore.js'
import { ProgressBar } from '../components/ProgressBar.js'
import { Card } from '../components/ui/Card.js'
import { Button, Price } from '../components/ui/Button.js'
import { theme } from '../theme.js'
import { upgradeCost, WAREHOUSE_UPGRADE_COST, WAREHOUSE_UPGRADE_CAPACITY, TRANSPORT_UPGRADE_COST } from '@depth-ore/shared'

export function WarehouseScreen() {
  const { state, upgradeWarehouse, upgradeTransport } = useGameStore()

  if (!state) return null

  const { warehouse, transport, balance } = state
  const whCost = WAREHOUSE_UPGRADE_COST * (Math.floor((warehouse.capacity - 100) / WAREHOUSE_UPGRADE_CAPACITY) + 1)
  const trCost = upgradeCost(TRANSPORT_UPGRADE_COST, transport.level)
  const nearFull = warehouse.fillPercent >= 80

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Склад */}
      <Card title={<>🏭 Склад</>}>
        <ProgressBar value={warehouse.fill} max={warehouse.capacity} danger label="Заполнение" />
        {nearFull && (
          <div style={{ color: theme.color.red, fontSize: 12, marginTop: 8 }}>
            ⚠️ Склад почти полон — расширьте или продайте руду
          </div>
        )}
        <div style={{ marginTop: 12 }}>
          <Button onClick={upgradeWarehouse} disabled={balance < whCost}>
            +{WAREHOUSE_UPGRADE_CAPACITY} ёмкости · <Price value={whCost} affordable={balance >= whCost} />
          </Button>
        </div>
      </Card>

      {/* Транспорт */}
      <Card title={<>🚂 Транспорт</>}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
          <span style={{ color: theme.color.text, fontWeight: 600 }}>Уровень {transport.level}</span>
          <span style={{ color: theme.color.green, fontSize: 13, fontWeight: 700 }}>
            ×{transport.speed.toFixed(1)} к авто-добыче
          </span>
        </div>
        <div style={{ color: theme.color.textFaint, fontSize: 12, marginBottom: 10 }}>
          Чем быстрее вагонетки, тем больше руды рабочие вывозят на склад
        </div>

        <div
          style={{
            background: theme.color.bg,
            borderRadius: theme.radius.sm,
            height: 48,
            overflow: 'hidden',
            position: 'relative',
            marginBottom: 12,
            border: `1px solid ${theme.color.border}`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 8,
              fontSize: 28,
              animation: `doe-cart ${Math.max(0.6, 3 / transport.speed)}s linear infinite`,
            }}
          >
            🚃
          </div>
        </div>

        <Button onClick={upgradeTransport} disabled={balance < trCost}>
          Улучшить транспорт · <Price value={trCost} affordable={balance >= trCost} />
        </Button>
      </Card>
    </div>
  )
}
