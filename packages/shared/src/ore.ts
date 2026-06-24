export type OreType = 'stone' | 'coal' | 'copper' | 'iron' | 'gold' | 'platinum' | 'uranium' | 'mythril' | 'plutonium'

export interface OreConfig {
  depth: number   // минимальная глубина для появления руды (метры)
  price: number   // базовая цена за единицу
  label: string
  emoji: string
}

export const ORE_CONFIG: Record<OreType, OreConfig> = {
  stone:    { depth: 0,   price: 1,      label: 'Камень',   emoji: '🪨' },
  coal:     { depth: 50,  price: 5,      label: 'Уголь',    emoji: '🖤' },
  copper:   { depth: 100, price: 20,     label: 'Медь',     emoji: '🟤' },
  iron:     { depth: 150, price: 80,     label: 'Железо',   emoji: '⚙️' },
  gold:     { depth: 200, price: 350,    label: 'Золото',   emoji: '🥇' },
  platinum: { depth: 250, price: 1500,   label: 'Платина',  emoji: '🔘' },
  uranium:  { depth: 300, price: 7000,   label: 'Уран',     emoji: '☢️' },
  mythril:  { depth: 400, price: 35000,  label: 'Мифрил',   emoji: '💎' },
  plutonium:{ depth: 500, price: 180000, label: 'Плутоний', emoji: '🟢' },
}

export function getOreByDepth(depth: number): OreType {
  if (depth >= 500) return 'plutonium'
  if (depth >= 400) return 'mythril'
  if (depth >= 300) return 'uranium'
  if (depth >= 250) return 'platinum'
  if (depth >= 200) return 'gold'
  if (depth >= 150) return 'iron'
  if (depth >= 100) return 'copper'
  if (depth >= 50)  return 'coal'
  return 'stone'
}
