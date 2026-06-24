interface Props {
  value: number
  max: number
  label?: string
  danger?: boolean
}

export function ProgressBar({ value, max, label, danger }: Props) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  const color = danger && pct >= 80 ? '#ef4444' : '#f59e0b'

  return (
    <div style={{ width: '100%' }}>
      {label && (
        <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
          <span>{label}</span>
          <span>{Math.floor(value)} / {max}</span>
        </div>
      )}
      <div style={{ background: '#374151', borderRadius: 8, height: 12, overflow: 'hidden' }}>
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: color,
            borderRadius: 8,
            transition: 'width 0.3s ease',
          }}
        />
      </div>
    </div>
  )
}
