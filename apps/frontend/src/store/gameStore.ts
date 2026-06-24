import { create } from 'zustand'
import type { GameState } from '@depth-ore/shared'
import { gameApi } from '../api/game.js'

interface GameStore {
  state: GameState | null
  loading: boolean
  error: string | null
  offlineBonus: number
  marketMultiplier: number
  marketNextChange: number

  init: () => Promise<void>
  tap: (count: number) => Promise<void>
  upgradeTool: () => Promise<void>
  hireWorker: () => Promise<void>
  hireGeologist: () => Promise<void>
  hireBlaster: () => Promise<void>
  blast: () => Promise<void>
  upgradeWarehouse: () => Promise<void>
  upgradeTransport: () => Promise<void>
  sellAll: () => Promise<void>
  applyOfflineBonus: (bonus: number) => Promise<void>
  prestige: () => Promise<void>
  refreshState: () => Promise<void>
  refreshMarketState: () => Promise<void>
  clearOfflineBonus: () => void
}

export const useGameStore = create<GameStore>((set, get) => ({
  state: null,
  loading: true,
  error: null,
  offlineBonus: 0,
  marketMultiplier: 1.0,
  marketNextChange: 0,

  init: async () => {
    set({ loading: true, error: null })
    try {
      const [res, market] = await Promise.all([gameApi.init(), gameApi.getMarketState()])
      set({
        state: res.gameState,
        offlineBonus: res.gameState.offlineBonus,
        marketMultiplier: market.multiplier,
        marketNextChange: market.nextChangeAt,
        loading: false,
      })
    } catch (err) {
      set({ error: (err as Error).message, loading: false })
    }
  },

  tap: async (count: number) => {
    const res = await gameApi.tap(count)
    if (res.added > 0) {
      set((s) => {
        if (!s.state) return s
        const newFill = Math.min(s.state.warehouse.fill + res.added, s.state.warehouse.capacity)
        return {
          state: {
            ...s.state,
            warehouse: {
              ...s.state.warehouse,
              fill: newFill,
              fillPercent: Math.round((newFill / s.state.warehouse.capacity) * 100),
            },
          },
        }
      })
    }
  },

  upgradeTool: async () => {
    await gameApi.upgradeTool()
    await get().refreshState()
  },

  hireWorker: async () => {
    await gameApi.hireWorker()
    await get().refreshState()
  },

  hireGeologist: async () => {
    await gameApi.hireGeologist()
    await get().refreshState()
  },

  hireBlaster: async () => {
    await gameApi.hireBlaster()
    await get().refreshState()
  },

  blast: async () => {
    const res = await gameApi.blast()
    if (res.added > 0) {
      set((s) => {
        if (!s.state) return s
        const newFill = Math.min(s.state.warehouse.fill + res.added, s.state.warehouse.capacity)
        return {
          state: {
            ...s.state,
            warehouse: {
              ...s.state.warehouse,
              fill: newFill,
              fillPercent: Math.round((newFill / s.state.warehouse.capacity) * 100),
            },
          },
        }
      })
    }
  },

  upgradeWarehouse: async () => {
    await gameApi.upgradeWarehouse()
    await get().refreshState()
  },

  upgradeTransport: async () => {
    await gameApi.upgradeTransport()
    await get().refreshState()
  },

  sellAll: async () => {
    const res = await gameApi.sellAll()
    set((s) => {
      if (!s.state) return s
      return {
        state: {
          ...s.state,
          balance: res.newBalance,
          warehouse: { ...s.state.warehouse, fill: 0, fillPercent: 0 },
        },
      }
    })
  },

  applyOfflineBonus: async (bonus: number) => {
    await gameApi.applyOfflineAdBonus(bonus)
    await get().refreshState()
  },

  prestige: async () => {
    await gameApi.prestige()
    await get().refreshState()
  },

  refreshState: async () => {
    const state = await gameApi.getState()
    set({ state })
  },

  refreshMarketState: async () => {
    const market = await gameApi.getMarketState()
    set({ marketMultiplier: market.multiplier, marketNextChange: market.nextChangeAt })
  },

  clearOfflineBonus: () => set({ offlineBonus: 0 }),
}))
