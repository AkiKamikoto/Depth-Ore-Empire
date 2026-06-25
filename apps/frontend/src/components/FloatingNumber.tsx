import { theme } from '../theme.js'

interface FloatItem {
  id: number
  value: number
  x: number
  y: number
}

interface Props {
  items: FloatItem[]
}

export function FloatingNumbers({ items }: Props) {
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}>
      {items.map((item) => (
        <div
          key={item.id}
          style={{
            position: 'absolute',
            left: item.x,
            top: item.y,
            color: theme.color.gold,
            fontWeight: 800,
            fontSize: 20,
            pointerEvents: 'none',
            textShadow: '0 2px 6px rgba(0,0,0,0.85)',
            animation: 'doe-float-up 1s ease-out forwards',
          }}
        >
          +{item.value}
        </div>
      ))}
    </div>
  )
}

let _id = 0
export function createFloatItem(value: number, x: number, y: number): FloatItem {
  return { id: _id++, value, x, y }
}
