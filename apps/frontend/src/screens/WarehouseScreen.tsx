import { useGameStore } from '../store/gameStore.js'
import { ProgressBar } from '../components/ProgressBar.js'
import { upgradeCost, WAREHOUSE_UPGRADE_COST, TRANSPORT_UPGRADE_COST } from '@depth-ore/shared'

export function WarehouseScreen() {
  const { state, upgradeWarehouse, upgradeTransport } = useGameStore()

  if (!state) return null

  const { warehouse, transport, balance } = state
  const warehouseUpgradeCost = WAREHOUSE_UPGRADE_COST * (Math.floor((warehouse.capacity - 100) / 500) + 1)
  const transportUpgradeCost = upgradeCost(TRANSPORT_UPGRADE_COST, transport.level)

  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ textAlign: 'center', color: '#fbbf24', fontSize: 22, fontWeight: 700 }}>
        💰 {Math.floor(balance).toLocaleString()} монет
      </div>

      {/* Склад */}
      <div style={{ background: '#1f2937', borderRadius: 12, padding: 16 }}>
        <h3 style={{ color: '#fff', margin: '0 0 12px' }}>🏭 Склад</h3>
        <ProgressBar
          label="Заполнение"
          value={warehouse.fill}
          max={warehouse.capacity}
          danger
        />
        {warehouse.fillPercent >= 80 && (
          <div style={{ color: '#ef4444', fontSize: 12, marginTop: 8 }}>
            ⚠️ Склад почти полон — расширьте или продайте руду!
          </div>
        )}
        <button
          onClick={upgradeWarehouse}
          disabled={balance < warehouseUpgradeCost}
          style={{ ...btnStyle(balance >= warehouseUpgradeCost), marginTop: 12 }}
        >
          Расширить +500 ёмкости ({warehouseUpgradeCost.toLocaleString()} монет)
        </button>
      </div>

      {/* Транспорт */}
      <div style={{ background: '#1f2937', borderRadius: 12, padding: 16 }}>
        <h3 style={{ color: '#fff', margin: '0 0 12px' }}>🚂 Транспорт</h3>
        <div style={{ color: '#d1d5db', marginBottom: 8 }}>
          Уровень: <b style={{ color: '#fff' }}>{transport.level}</b>
          <span style={{ color: '#9ca3af', marginLeft: 8, fontSize: 13 }}>
            Скорость: {transport.speed} ед/сек
          </span>
        </div>

        {/* Анимация вагонетки */}
        <div style={{
          background: '#111827',
          borderRadius: 8,
          height: 48,
          overflow: 'hidden',
          position: 'relative',
          marginBottom: 12,
        }}>
          <div style={{
            position: 'absolute',
            fontSize: 28,
            animation: `cart ${Math.max(0.5, 3 / transport.speed)}s linear infinite`,
          }}>
            🚃
          </div>
          <style>{`
            @keyframes cart {
              0% { left: -40px; }
              100% { left: 100%; }
            }
          `}</style>
        </div>

        <button
          onClick={upgradeTransport}
          disabled={balance < transportUpgradeCost}
          style={btnStyle(balance >= transportUpgradeCost)}
        >
          Улучшить транспорт ({transportUpgradeCost.toLocaleString()} монет)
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
