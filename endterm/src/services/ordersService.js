import { delay, readStorage, writeStorage } from './apiUtils';
import { getPartById, adjustPartStockSync } from './partsService';
import { getVehicleSync, adjustVehicleSpentSync } from './garageService';

const ORDERS_STORAGE_KEY = 'partgrid_orders_v1';

/**
 * @typedef {Object} ServiceOrder
 * @property {number} id
 * @property {number} vehicleId
 * @property {string} vehicleName
 * @property {number} partId
 * @property {string} partName
 * @property {string} partSku
 * @property {'universal'|'specific'} fitmentType
 * @property {number} quantity
 * @property {number} unitPrice
 * @property {number} totalCost
 * @property {number} mileageAtInstall
 * @property {'installed'|'returned'} status
 * @property {string} createdAt
 */

let ordersDb = null;

function ensureOrdersDb() {
    if (!ordersDb) {
        const stored = readStorage(ORDERS_STORAGE_KEY, []);
        ordersDb = Array.isArray(stored) ? stored : [];
    }
    return ordersDb;
}

function persistOrders() {
    writeStorage(ORDERS_STORAGE_KEY, ordersDb);
}

/**
 * Проверка совместимости запчасти и автомобиля.
 */
export function checkCompatibility(part, vehicle) {
    if (!part || !vehicle) {
        return { compatible: false, reason: 'Выберите автомобиль и запчасть' };
    }
    if (part.fitmentType === 'universal') {
        return { compatible: true, reason: 'Универсальная позиция — подходит для любого авто' };
    }
    const sameMake = part.carMake.toLowerCase() === vehicle.make.toLowerCase();
    const sameModel = part.carModel.toLowerCase() === vehicle.model.toLowerCase();

    if (sameMake && sameModel) {
        return { compatible: true, reason: `Точное совпадение для ${vehicle.make} ${vehicle.model}` };
    }
    return {
        compatible: false,
        reason: `Несовместимо: деталь предназначена для ${part.carMake} ${part.carModel}, а выбран ${vehicle.make} ${vehicle.model}`,
    };
}

export async function getOrders(signal) {
    await delay(120, signal);
    return ensureOrdersDb().map((o) => ({ ...o }));
}

/**
 * Бизнес-операция: назначить/установить запчасть на автомобиль из гаража.
 * Меняет сразу 3 ресурса: parts (stock), garage (spent + mileage), orders (новая запись).
 */
export async function installPartOnVehicleApi({ vehicleId, partId, quantity = 1, mileage }) {
    await delay(180);

    const qty = Number(quantity);
    if (!qty || qty < 1) {
        throw new Error('Количество должно быть не меньше 1');
    }

    const vehicle = getVehicleSync(vehicleId);
    if (!vehicle) throw new Error('Автомобиль не найден в гараже');

    const part = await getPartById(partId);
    const compat = checkCompatibility(part, vehicle);
    if (!compat.compatible) {
        throw new Error(compat.reason);
    }

    if (part.stock < qty) {
        throw new Error(`На складе осталось только ${part.stock} шт., нельзя списать ${qty} шт.`);
    }

    const totalCost = part.price * qty;

    // 1. Проверяем и списываем бюджет авто (бросит ошибку, если не хватает)
    const updatedVehicle = adjustVehicleSpentSync(vehicle.id, totalCost, mileage);
    // 2. Списываем остаток со склада
    const updatedPart = adjustPartStockSync(part.id, -qty);

    // 3. Создаём запись заказ-наряда
    const db = ensureOrdersDb();
    const nextId = db.length ? Math.max(...db.map((o) => Number(o.id))) + 1 : 1;

    const order = {
        id: nextId,
        vehicleId: vehicle.id,
        vehicleName: `${vehicle.make} ${vehicle.model} (${vehicle.year})`,
        partId: part.id,
        partName: part.name,
        partSku: part.sku,
        fitmentType: part.fitmentType,
        quantity: qty,
        unitPrice: part.price,
        totalCost,
        mileageAtInstall: Number(mileage) || updatedVehicle.mileage,
        status: 'installed',
        createdAt: new Date().toISOString(),
    };

    ordersDb = [order, ...db];
    persistOrders();

    return { order, updatedPart, updatedVehicle };
}

/**
 * Возврат запчасти на склад: восстанавливает stock и возвращает бюджет машине.
 */
export async function returnOrderApi(orderId) {
    await delay(160);
    const db = ensureOrdersDb();
    const index = db.findIndex((o) => String(o.id) === String(orderId));
    if (index === -1) throw new Error('Заказ-наряд не найден');

    const order = db[index];
    if (order.status === 'returned') {
        throw new Error('Эта деталь уже возвращена на склад');
    }

    let updatedPart = null;
    let updatedVehicle = null;

    try {
        updatedPart = adjustPartStockSync(order.partId, order.quantity);
    } catch {
        // если деталь уже удалена из каталога
    }

    try {
        updatedVehicle = adjustVehicleSpentSync(order.vehicleId, -order.totalCost);
    } catch {
        // если авто уже удалено из гаража
    }

    const updatedOrder = { ...order, status: 'returned' };
    ordersDb = db.map((o, idx) => (idx === index ? updatedOrder : o));
    persistOrders();

    return { order: updatedOrder, updatedPart, updatedVehicle };
}