import { delay, readStorage, writeStorage } from './apiUtils';

const GARAGE_STORAGE_KEY = 'partgrid_garage_v1';

/**
 * @typedef {Object} Vehicle
 * @property {number} id
 * @property {string} make - Марка (совпадает с CAR_MODELS)
 * @property {string} model - Модель (совпадает с CAR_MODELS)
 * @property {number} year - Год выпуска
 * @property {number} mileage - Пробег в км
 * @property {string} plate - Госномер / VIN
 * @property {number} budget - Лимит бюджета на ТО ($)
 * @property {number} spent - Уже потрачено ($)
 * @property {'active'|'service'|'repair'} status
 * @property {string} notes
 */

const INITIAL_VEHICLES = [
    {
        id: 1,
        make: 'Toyota',
        model: 'Camry XV70',
        year: 2021,
        mileage: 64500,
        plate: '777 ABC 02',
        budget: 1500,
        spent: 0,
        status: 'active',
        notes: 'Плановое ТО на 70 000 км: масло 5W-30 + фильтры + передние колодки.',
    },
    {
        id: 2,
        make: 'Lexus',
        model: 'NX 300 AGZ15',
        year: 2019,
        mileage: 78200,
        plate: '300 LXA 02',
        budget: 2200,
        spent: 0,
        status: 'service',
        notes: 'Проверка подвески и замена тормозной жидкости перед зимой.',
    },
    {
        id: 3,
        make: 'BMW',
        model: 'X5 G05',
        year: 2022,
        mileage: 41000,
        plate: '005 BWM 02',
        budget: 3500,
        spent: 0,
        status: 'active',
        notes: 'Комплексное ТО: масло, свечи, угольный фильтр салона.',
    },
    {
        id: 4,
        make: 'Li Auto',
        model: 'L6 / L7',
        year: 2024,
        mileage: 18500,
        plate: '888 EVK 02',
        budget: 1800,
        spent: 0,
        status: 'active',
        notes: 'Обслуживание ДВС-генератора и сезонная замена щёток.',
    },
];

let garageDb = null;

function ensureGarageDb() {
    if (!garageDb) {
        const stored = readStorage(GARAGE_STORAGE_KEY, null);
        if (Array.isArray(stored) && stored.length > 0) {
            garageDb = stored;
        } else {
            garageDb = [...INITIAL_VEHICLES];
            writeStorage(GARAGE_STORAGE_KEY, garageDb);
        }
    }
    return garageDb;
}

function persistGarage() {
    writeStorage(GARAGE_STORAGE_KEY, garageDb);
}

function validateVehicle(payload) {
    if (!payload.make?.trim() || !payload.model?.trim()) {
        throw new Error('Укажите марку и модель автомобиля');
    }
    const year = Number(payload.year);
    if (!year || year < 1990 || year > 2027) {
        throw new Error('Год выпуска должен быть в диапазоне 1990–2027');
    }
    const mileage = Number(payload.mileage);
    if (Number.isNaN(mileage) || mileage < 0) {
        throw new Error('Пробег не может быть отрицательным');
    }
    const budget = Number(payload.budget);
    if (Number.isNaN(budget) || budget <= 0) {
        throw new Error('Бюджет на обслуживание должен быть больше $0');
    }
}

export async function getVehicles(signal) {
    await delay(120, signal);
    return ensureGarageDb().map((v) => ({ ...v }));
}

export async function createVehicleApi(payload) {
    await delay(140);
    validateVehicle(payload);
    const db = ensureGarageDb();
    const nextId = db.length ? Math.max(...db.map((v) => Number(v.id))) + 1 : 1;

    const vehicle = {
        id: nextId,
        make: payload.make.trim(),
        model: payload.model.trim(),
        year: Number(payload.year),
        mileage: Number(payload.mileage),
        plate: payload.plate?.trim().toUpperCase() || 'БЕЗ НОМЕРА',
        budget: Number(payload.budget),
        spent: 0,
        status: payload.status || 'active',
        notes: payload.notes?.trim() || '',
    };

    garageDb = [vehicle, ...db];
    persistGarage();
    return vehicle;
}

export async function updateVehicleApi(id, updates) {
    await delay(140);
    const db = ensureGarageDb();
    const index = db.findIndex((v) => String(v.id) === String(id));
    if (index === -1) throw new Error('Автомобиль не найден');

    const merged = { ...db[index], ...updates };
    validateVehicle(merged);

    garageDb = db.map((v, idx) => (idx === index ? merged : v));
    persistGarage();
    return { ...merged };
}

export async function deleteVehicleApi(id) {
    await delay(140);
    const db = ensureGarageDb();
    const exists = db.some((v) => String(v.id) === String(id));
    if (!exists) throw new Error('Автомобиль не найден');

    garageDb = db.filter((v) => String(v.id) !== String(id));
    persistGarage();
    return Number(id);
}

// Внутренний хелпер для ordersService
export function adjustVehicleSpentSync(vehicleId, deltaAmount, newMileage) {
    const db = ensureGarageDb();
    const index = db.findIndex((v) => String(v.id) === String(vehicleId));
    if (index === -1) throw new Error('Автомобиль не найден в гараже');

    const current = db[index];
    const nextSpent = Math.max(0, current.spent + deltaAmount);
    if (deltaAmount > 0 && nextSpent > current.budget) {
        const left = Math.max(0, current.budget - current.spent);
        throw new Error(
            `Превышен бюджет авто! Доступно $${left}, а стоимость работ — $${deltaAmount}.`
        );
    }

    const updated = {
        ...current,
        spent: nextSpent,
        mileage:
            newMileage && Number(newMileage) > current.mileage
                ? Number(newMileage)
                : current.mileage,
    };
    garageDb = db.map((v, idx) => (idx === index ? updated : v));
    persistGarage();
    return updated;
}

export function getVehicleSync(vehicleId) {
    return ensureGarageDb().find((v) => String(v.id) === String(vehicleId)) || null;
}