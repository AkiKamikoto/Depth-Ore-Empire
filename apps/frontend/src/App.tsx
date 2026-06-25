import { useEffect, useState } from 'react'
import { useGameStore } from './store/gameStore.js'
import { MineScreen } from './screens/MineScreen.js'
import { WarehouseScreen } from './screens/WarehouseScreen.js'
import { MarketScreen } from './screens/MarketScreen.js'
import { OfflineBonusModal } from './components/OfflineBonusModal.js'
import { theme } from './theme.js'

type Tab = 'mine' | 'warehouse' | 'market'

const TABS = [
  { id: 'mine', label: 'Шахта', emoji: '⛏️' },
  { id: 'warehouse', label: 'Склад', emoji: '🏭' },
  { id: 'market', label: 'Рынок', emoji: '📈' },
] as const

export function App() {
  const [tab, setTab] = useState<Tab>('mine')
  const { init, startSync, loading, error, state } = useGameStore()

  useEffect(() => {
    init()
    const stop = startSync()
    return stop
  }, [init, startSync])

  if (loading) {
    return (
      <Centered>
        <div style={{ textAlign: 'center', animation: 'doe-pulse 1.4s ease infinite' }}>
          <div style={{ fontSize: 44 }}>⛏️</div>
          <div style={{ color: theme.color.textMuted, fontSize: 15, marginTop: 8 }}>Загрузка шахты…</div>
        </div>
      </Centered>
    )
  }

  if (error) {
    return (
      <Centered>
        <div style={{ color: theme.color.red, textAlign: 'center', padding: 24 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>⚠️</div>
          <div>{error}</div>
        </div>
      </Centered>
    )
  }

  const balance = state ? Math.floor(state.balance) : 0
  const prestige = state?.prestigePoints ?? 0

  return (
    <div
      style={{
        height: '100dvh',
        background: `radial-gradient(120% 80% at 50% 0%, ${theme.color.bgElevated}, ${theme.color.bg} 60%)`,
        color: theme.color.text,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: theme.font.family,
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 16px 10px',
          paddingTop: 'max(14px, env(safe-area-inset-top))',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontSize: 20 }}>💰</span>
          <span
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: theme.color.gold,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: '-0.02em',
            }}
          >
            {balance.toLocaleString()}
          </span>
        </div>
        {prestige > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              background: `${theme.color.purpleDeep}22`,
              border: `1px solid ${theme.color.purpleDeep}66`,
              color: theme.color.purple,
              borderRadius: theme.radius.pill,
              padding: '4px 10px',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            ✨ {prestige}
          </div>
        )}
      </header>

      <main key={tab} className="doe-screen" style={{ flex: 1, overflowY: 'auto' }}>
        {tab === 'mine' && <MineScreen />}
        {tab === 'warehouse' && <WarehouseScreen />}
        {tab === 'market' && <MarketScreen />}
      </main>

      <nav
        style={{
          display: 'flex',
          borderTop: `1px solid ${theme.color.border}`,
          background: theme.color.bgElevated,
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {TABS.map((t) => {
          const active = tab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1,
                padding: '10px 8px 12px',
                border: 'none',
                background: 'transparent',
                color: active ? theme.color.gold : theme.color.textFaint,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3,
                transition: 'color 0.15s',
              }}
            >
              <span style={{ fontSize: 22, filter: active ? 'none' : 'grayscale(0.4) opacity(0.8)' }}>{t.emoji}</span>
              <span style={{ fontSize: 11, fontWeight: 700 }}>{t.label}</span>
            </button>
          )
        })}
      </nav>

      <OfflineBonusModal />
    </div>
  )
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        height: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: theme.color.bg,
        fontFamily: theme.font.family,
      }}
    >
      {children}
    </div>
  )
}
