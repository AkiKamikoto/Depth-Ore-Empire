import { useEffect, useState } from 'react'
import { useGameStore } from './store/gameStore.js'
import { MineScreen } from './screens/MineScreen.js'
import { WarehouseScreen } from './screens/WarehouseScreen.js'
import { MarketScreen } from './screens/MarketScreen.js'
import { OfflineBonusModal } from './components/OfflineBonusModal.js'

type Tab = 'mine' | 'warehouse' | 'market'

export function App() {
  const [tab, setTab] = useState<Tab>('mine')
  const { init, loading, error } = useGameStore()

  useEffect(() => {
    init()
  }, [init])

  if (loading) {
    return (
      <div style={{ height: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#111827' }}>
        <div style={{ color: '#9ca3af', fontSize: 18 }}>⛏️ Загрузка шахты...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ height: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#111827', padding: 24 }}>
        <div style={{ color: '#ef4444', textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>⚠️</div>
          <div>{error}</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      height: '100dvh',
      background: '#111827',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      {/* Контент */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {tab === 'mine' && <MineScreen />}
        {tab === 'warehouse' && <WarehouseScreen />}
        {tab === 'market' && <MarketScreen />}
      </div>

      {/* Навигация */}
      <nav style={{
        display: 'flex',
        borderTop: '1px solid #374151',
        background: '#1f2937',
      }}>
        {([
          { id: 'mine', label: 'Шахта', emoji: '⛏️' },
          { id: 'warehouse', label: 'Склад', emoji: '🏭' },
          { id: 'market', label: 'Рынок', emoji: '📈' },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              flex: 1,
              padding: '12px 8px',
              border: 'none',
              background: 'transparent',
              color: tab === t.id ? '#f59e0b' : '#6b7280',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              borderTop: tab === t.id ? '2px solid #f59e0b' : '2px solid transparent',
            }}
          >
            <span style={{ fontSize: 22 }}>{t.emoji}</span>
            <span style={{ fontSize: 11, fontWeight: 600 }}>{t.label}</span>
          </button>
        ))}
      </nav>

      <OfflineBonusModal />
    </div>
  )
}
