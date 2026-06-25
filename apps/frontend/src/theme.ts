import type { OreType } from '@depth-ore/shared'

// Дизайн-токены Depth: Ore Empire — единый источник правды для UI.
export const theme = {
  color: {
    bg: '#0b0f17',
    bgElevated: '#141b27',
    surface: '#1a2433',
    surfaceHover: '#222e40',
    border: '#26344a',
    borderStrong: '#33445f',

    text: '#f1f5f9',
    textMuted: '#94a3b8',
    textFaint: '#5b6b82',

    gold: '#fbbf24',
    goldDeep: '#d97706',
    amber: '#f59e0b',
    green: '#34d399',
    greenDeep: '#059669',
    red: '#f87171',
    redDeep: '#dc2626',
    purple: '#a78bfa',
    purpleDeep: '#7c3aed',
  },
  radius: { sm: 8, md: 12, lg: 16, pill: 999 },
  space: (n: number) => n * 4,
  shadow: {
    card: '0 1px 0 rgba(255,255,255,0.03) inset, 0 8px 24px rgba(0,0,0,0.35)',
    glow: (c: string) => `0 0 28px ${c}55, 0 6px 18px rgba(0,0,0,0.45)`,
  },
  font: {
    family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
} as const

// Акцентный цвет биома по типу руды (для подсветки шахты/рынка)
export const ORE_COLOR: Record<OreType, string> = {
  stone: '#9ca3af',
  coal: '#4b5563',
  copper: '#c2784f',
  iron: '#94a3b8',
  gold: '#fbbf24',
  platinum: '#cbd5e1',
  uranium: '#84cc16',
  mythril: '#22d3ee',
  plutonium: '#34d399',
}

export type Theme = typeof theme
