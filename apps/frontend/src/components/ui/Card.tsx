import type { CSSProperties, ReactNode } from 'react'
import { theme } from '../../theme.js'

interface Props {
  children: ReactNode
  title?: ReactNode
  accent?: string
  style?: CSSProperties
}

export function Card({ children, title, accent, style }: Props) {
  return (
    <div
      style={{
        background: theme.color.surface,
        border: `1px solid ${accent ? `${accent}55` : theme.color.border}`,
        borderRadius: theme.radius.lg,
        padding: theme.space(4),
        boxShadow: theme.shadow.card,
        ...style,
      }}
    >
      {title && (
        <div
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: theme.color.text,
            marginBottom: theme.space(3),
            display: 'flex',
            alignItems: 'center',
            gap: theme.space(2),
          }}
        >
          {title}
        </div>
      )}
      {children}
    </div>
  )
}
