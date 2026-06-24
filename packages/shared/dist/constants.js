"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PRESTIGE_MIN_DEPTH = exports.MAX_OFFLINE_HOURS = exports.TRANSPORT_UPGRADE_COST = exports.WAREHOUSE_UPGRADE_COST = exports.WAREHOUSE_UPGRADE_CAPACITY = exports.WORKER_BASE_COST = exports.TOOL_BASE_COST = exports.MAX_TOOL_LEVEL = exports.TOOL_LEVELS = void 0;
exports.upgradeCost = upgradeCost;
exports.tapPower = tapPower;
exports.workerRate = workerRate;
exports.calcPrestigePoints = calcPrestigePoints;
exports.prestigeMultiplier = prestigeMultiplier;
// Стоимость апгрейда уровня N: baseCost * 1.15^(level-1)
function upgradeCost(baseCost, level) {
    return Math.floor(baseCost * Math.pow(1.15, level - 1));
}
// Мощность тапа в зависимости от уровня инструмента: 1, 2, 4, 8, 16
function tapPower(toolLevel) {
    return Math.pow(2, toolLevel - 1);
}
// Авто-добыча рабочих (ед/сек)
function workerRate(workerCount) {
    return workerCount * 0.5;
}
// Очки Престижа: sqrt(totalEarned / 1_000_000)
function calcPrestigePoints(totalEarned) {
    return Math.floor(Math.sqrt(totalEarned / 1_000_000));
}
// Мультипликатор от престижа: 1 + 0.1 * points
function prestigeMultiplier(points) {
    return 1 + 0.1 * points;
}
exports.TOOL_LEVELS = ['Кирка', 'Отбойный молоток', 'Буровая установка', 'Лазерный резак', 'Терраформер'];
exports.MAX_TOOL_LEVEL = exports.TOOL_LEVELS.length;
exports.TOOL_BASE_COST = 50;
exports.WORKER_BASE_COST = 30;
exports.WAREHOUSE_UPGRADE_CAPACITY = 500;
exports.WAREHOUSE_UPGRADE_COST = 200;
exports.TRANSPORT_UPGRADE_COST = 100;
// Оффлайн-бонус: максимум 8 часов накопления
exports.MAX_OFFLINE_HOURS = 8;
// Минимальная глубина для престижа
exports.PRESTIGE_MIN_DEPTH = 200;
//# sourceMappingURL=constants.js.map