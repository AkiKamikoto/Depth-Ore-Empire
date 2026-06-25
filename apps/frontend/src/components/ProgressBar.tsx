import { theme } from '../theme.js'

interface Props {
  value: number
  max: number
  label?: string
  rightLabel?: string
  color?: string
  danger?: boolean
  showValues?: boolean
}

export function ProgressBar({ value, max, label, rightLabel, color, danger, showValues = true }: Props) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  const barColor = danger && pct >= 80 ? theme.color.red : color ?? theme.color.amber

  return (
    <div style={{ width: '100%' }}>
      {(label || showValues) && (
        <div
          style={{
            fontSize: 12,
            color: theme.color.textMuted,
            marginBottom: 6,
            display: 'flex',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
          {showValues && (
            <span style={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
              {rightLabel ?? `${Math.floor(value).toLocaleString()} / ${max.toLocaleString()}`}
            </span>
          )}
        </div>
      )}
      <div
        style={{
          background: theme.color.bgElevated,
          borderRadius: theme.radius.pill,
          height: 10,
          overflow: 'hidden',
          border: `1px solid ${theme.color.border}`,
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${barColor}, ${barColor}cc)`,
            borderRadius: theme.radius.pill,
            transition: 'width 0.4s ease',
            boxShadow: `0 0 12px ${barColor}66`,
          }}
        />
      </div>
    </div>
  )
}
