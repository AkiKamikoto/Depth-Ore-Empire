import type { ReactNode } from 'react'
import { theme } from '../../theme.js'

type Variant = 'primary' | 'success' | 'prestige' | 'danger' | 'ghost'

interface Props {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  variant?: Variant
  fullWidth?: boolean
  flex?: number
}

const palette: Record<Variant, { bg: string; text: string }> = {
  primary: { bg: theme.color.goldDeep, text: '#fff' },
  success: { bg: theme.color.greenDeep, text: '#fff' },
  prestige: { bg: theme.color.purpleDeep, text: '#fff' },
  danger: { bg: theme.color.redDeep, text: '#fff' },
  ghost: { bg: theme.color.surfaceHover, text: theme.color.textMuted },
}

export function Button({ children, onClick, disabled, variant = 'primary', fullWidth = true, flex }: Props) {
  const p = palette[variant]
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="doe-tap"
      style={{
        width: fullWidth && flex === undefined ? '100%' : undefined,
        flex,
        padding: '12px 16px',
        borderRadius: theme.radius.sm,
        border: 'none',
        background: disabled ? theme.color.bgElevated : p.bg,
        color: disabled ? theme.color.textFaint : p.text,
        fontWeight: 700,
        fontSize: 14,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background 0.15s, transform 0.1s, opacity 0.15s',
        boxShadow: disabled ? 'none' : '0 2px 8px rgba(0,0,0,0.25)',
      }}
    >
      {children}
    </button>
  )
}

export function Price({ value, affordable }: { value: number; affordable: boolean }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, opacity: affordable ? 1 : 0.85 }}>
      💰 {value.toLocaleString()}
    </span>
  )
}
