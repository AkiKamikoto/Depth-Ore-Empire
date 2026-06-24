import { useEffect, useState } from 'react'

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
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {items.map((item) => (
        <FloatNumber key={item.id} item={item} />
      ))}
    </div>
  )
}

function FloatNumber({ item }: { item: FloatItem }) {
  const [opacity, setOpacity] = useState(1)
  const [y, setY] = useState(item.y)

  useEffect(() => {
    const timer = setTimeout(() => {
      setOpacity(0)
      setY(item.y - 60)
    }, 50)
    return () => clearTimeout(timer)
  }, [item.y])

  return (
    <div
      style={{
        position: 'absolute',
        left: item.x,
        top: y,
        color: '#fbbf24',
        fontWeight: 700,
        fontSize: 18,
        opacity,
        transition: 'opacity 0.8s ease, top 0.8s ease',
        pointerEvents: 'none',
        textShadow: '0 1px 4px rgba(0,0,0,0.8)',
      }}
    >
      +{item.value}
    </div>
  )
}

let _id = 0
export function createFloatItem(value: number, x: number, y: number): FloatItem {
  return { id: _id++, value, x, y }
}
