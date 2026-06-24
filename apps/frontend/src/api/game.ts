import { api } from './client.js'
import type { GameState, AuthResponse, SellResponse } from '@depth-ore/shared'

export const gameApi = {
  init: () => api.post<AuthResponse>('/auth/init', {}),
  getState: () => api.get<GameState>('/game/state'),
  tap: (count: number) => api.post<{ added: number }>('/mine/tap', { count }),
  upgradeTool: () => api.post<{ newLevel: number; cost: number }>('/mine/upgrade/tool'),
  hireWorker: () => api.post<{ workerCount: number; cost: number }>('/mine/upgrade/worker'),
  upgradeWarehouse: () => api.post<{ newCapacity: number; cost: number }>('/warehouse/upgrade'),
  upgradeTransport: () => api.post<{ newLevel: number; newSpeed: number; cost: number }>('/transport/upgrade'),
  sellAll: () => api.post<SellResponse>('/market/sell'),
  applyOfflineAdBonus: (originalBonus: number) => api.post<{ ok: boolean }>('/boost/offline-ad', { originalBonus }),
  prestige: () => api.post<{ newPoints: number; totalPoints: number }>('/prestige'),
}
