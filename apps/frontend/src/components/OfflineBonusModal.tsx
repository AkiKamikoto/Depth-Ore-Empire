import { useGameStore } from '../store/gameStore.js'

export function OfflineBonusModal() {
  const { offlineBonus, applyOfflineBonus, clearOfflineBonus } = useGameStore()

  if (offlineBonus <= 0) return null

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 100, padding: 24,
    }}>
      <div style={{
        background: '#1f2937', borderRadius: 16, padding: 24,
        maxWidth: 320, width: '100%', textAlign: 'center',
      }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>💤</div>
        <h2 style={{ color: '#fff', margin: '0 0 8px' }}>Пока вас не было...</h2>
        <p style={{ color: '#9ca3af', marginBottom: 16 }}>
          Рабочие добыли <b style={{ color: '#fbbf24' }}>{Math.floor(offlineBonus)} руды</b>!
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            onClick={() => applyOfflineBonus(offlineBonus)}
            style={{
              padding: '12px', borderRadius: 8, border: 'none',
              background: '#d97706', color: '#fff', fontWeight: 700,
              cursor: 'pointer', fontSize: 15,
            }}
          >
            📺 Посмотреть рекламу → ×2 руды
          </button>
          <button
            onClick={clearOfflineBonus}
            style={{
              padding: '12px', borderRadius: 8, border: 'none',
              background: '#374151', color: '#d1d5db', fontWeight: 600,
              cursor: 'pointer', fontSize: 14,
            }}
          >
            Забрать {Math.floor(offlineBonus)} руды
          </button>
        </div>
      </div>
    </div>
  )
}
