export type OreType = 'stone' | 'coal' | 'copper' | 'iron' | 'gold'

export interface OreConfig {
  depth: number   // минимальная глубина для появления руды (метры)
  price: number   // базовая цена за единицу
  label: string
  emoji: string
}

export const ORE_CONFIG: Record<OreType, OreConfig> = {
  stone:  { depth: 0,   price: 1,   label: 'Камень',  emoji: '🪨' },
  coal:   { depth: 50,  price: 5,   label: 'Уголь',   emoji: '🖤' },
  copper: { depth: 100, price: 20,  label: 'Медь',    emoji: '🟤' },
  iron:   { depth: 150, price: 80,  label: 'Железо',  emoji: '⚙️' },
  gold:   { depth: 200, price: 350, label: 'Золото',  emoji: '🥇' },
}

export function getOreByDepth(depth: number): OreType {
  if (depth >= 200) return 'gold'
  if (depth >= 150) return 'iron'
  if (depth >= 100) return 'copper'
  if (depth >= 50)  return 'coal'
  return 'stone'
}
