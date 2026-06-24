import type { OreType } from './ore.js';
export interface GameState {
    balance: number;
    totalEarned: number;
    prestigePoints: number;
    prestigeMultiplier: number;
    mine: {
        depth: number;
        oreType: OreType;
        toolLevel: number;
        workerCount: number;
        geologistCount: number;
        blasterCount: number;
        tapPower: number;
        autoRate: number;
    };
    warehouse: {
        fill: number;
        capacity: number;
        fillPercent: number;
    };
    transport: {
        speed: number;
        level: number;
    };
    offlineBonus: number;
}
export interface TapRequest {
    count: number;
}
export interface UpgradeRequest {
    type: 'tool' | 'worker' | 'warehouse' | 'transport';
}
export interface SellResponse {
    sold: number;
    earned: number;
    newBalance: number;
}
export interface MarketState {
    multiplier: number;
    nextChangeAt: number;
    secondsLeft: number;
}
export interface AuthResponse {
    user: {
        telegramId: string;
        username: string | null;
    };
    gameState: GameState;
}
//# sourceMappingURL=types.d.ts.map