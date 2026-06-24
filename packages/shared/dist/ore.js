"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ORE_CONFIG = void 0;
exports.getOreByDepth = getOreByDepth;
exports.ORE_CONFIG = {
    stone: { depth: 0, price: 1, label: 'Камень', emoji: '🪨' },
    coal: { depth: 50, price: 5, label: 'Уголь', emoji: '🖤' },
    copper: { depth: 100, price: 20, label: 'Медь', emoji: '🟤' },
    iron: { depth: 150, price: 80, label: 'Железо', emoji: '⚙️' },
    gold: { depth: 200, price: 350, label: 'Золото', emoji: '🥇' },
};
function getOreByDepth(depth) {
    if (depth >= 200)
        return 'gold';
    if (depth >= 150)
        return 'iron';
    if (depth >= 100)
        return 'copper';
    if (depth >= 50)
        return 'coal';
    return 'stone';
}
//# sourceMappingURL=ore.js.map