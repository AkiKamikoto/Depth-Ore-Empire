export type OreType = 'stone' | 'coal' | 'copper' | 'iron' | 'gold' | 'platinum' | 'uranium' | 'mythril' | 'plutonium';
export interface OreConfig {
    depth: number;
    price: number;
    label: string;
    emoji: string;
}
export declare const ORE_CONFIG: Record<OreType, OreConfig>;
export declare function getOreByDepth(depth: number): OreType;
//# sourceMappingURL=ore.d.ts.map