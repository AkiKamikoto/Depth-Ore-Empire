import { useGameStore } from '../store/gameStore.js'
import { Button } from './ui/Button.js'
import { theme } from '../theme.js'

export function OfflineBonusModal() {
  const { offlineBonus, applyOfflineBonus, clearOfflineBonus } = useGameStore()

  if (offlineBonus <= 0) return null
  const amount = Math.floor(offlineBonus)

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.78)',
        backdropFilter: 'blur(2px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: 24,
      }}
    >
      <div
        className="doe-screen"
        style={{
          background: theme.color.surface,
          border: `1px solid ${theme.color.borderStrong}`,
          borderRadius: theme.radius.lg,
          padding: 24,
          maxWidth: 320,
          width: '100%',
          textAlign: 'center',
          boxShadow: theme.shadow.card,
        }}
      >
        <div style={{ fontSize: 52, marginBottom: 8 }}>💤</div>
        <h2 style={{ color: theme.color.text, margin: '0 0 6px', fontSize: 20 }}>Пока вас не было…</h2>
        <p style={{ color: theme.color.textMuted, margin: '0 0 18px', fontSize: 14 }}>
          Рабочие добыли <b style={{ color: theme.color.gold }}>{amount.toLocaleString()} руды</b>
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Button onClick={() => applyOfflineBonus(offlineBonus)}>📺 Реклама → ×2 руды</Button>
          <Button variant="ghost" onClick={clearOfflineBonus}>
            Забрать {amount.toLocaleString()} руды
          </Button>
        </div>
      </div>
    </div>
  )
}
