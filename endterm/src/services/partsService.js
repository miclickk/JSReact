import { delay, readStorage, writeStorage } from './apiUtils';
import { buildInitialParts, CAR_MODELS, PART_CATEGORIES } from './partsSeed';

const PARTS_STORAGE_KEY = 'partgrid_parts_v1';

let partsDb = null;

function ensureDb() {
    if (!partsDb) {
        const stored = readStorage(PARTS_STORAGE_KEY, null);
        if (Array.isArray(stored) && stored.length >= 100) {
            partsDb = stored;
        } else {
            partsDb = buildInitialParts();
            writeStorage(PARTS_STORAGE_KEY, partsDb);
        }
    }
    return partsDb;
}

function persistDb() {
    writeStorage(PARTS_STORAGE_KEY, partsDb);
}

/**
 * Список запчастей с серверной (API-level) фильтрацией, сортировкой и пагинацией.
 * Поддерживает 9 фильтров + поиск + сортировку по 4 полям + настраиваемый pageSize.
 */
export async function getParts(
    {
        search = '',
        category = '',
        fitmentType = '', // 'universal' | 'specific'
        carMake = '',
        carModel = '',
        brand = '',
        partType = '', // 'oem' | 'aftermarket'
        status = '', // 'available' | 'out_of_stock'
        minPrice = '',
        maxPrice = '',
        minRating = '',
        sort = '',
        page = 1,
        pageSize = 12,
    } = {},
    signal
) {
    await delay(140, signal);
    let result = [...ensureDb()];

    if (search.trim()) {
        const q = search.trim().toLowerCase();
        result = result.filter(
            (item) =>
                item.name.toLowerCase().includes(q) ||
                item.sku.toLowerCase().includes(q) ||
                item.brand.toLowerCase().includes(q) ||
                item.carMake.toLowerCase().includes(q) ||
                item.carModel.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q)
        );
    }

    if (category) {
        result = result.filter((i) => i.category === category);
    }
    if (fitmentType) {
        result = result.filter((i) => i.fitmentType === fitmentType);
    }
    if (carMake) {
        result = result.filter((i) => i.carMake === carMake || i.fitmentType === 'universal');
    }
    if (carModel) {
        result = result.filter((i) => i.carModel === carModel || i.fitmentType === 'universal');
    }
    if (brand) {
        result = result.filter((i) => i.brand === brand);
    }
    if (partType) {
        result = result.filter((i) => i.partType === partType);
    }
    if (status) {
        result = result.filter((i) => i.status === status);
    }
    if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
        result = result.filter((i) => i.price >= Number(minPrice));
    }
    if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
        result = result.filter((i) => i.price <= Number(maxPrice));
    }
    if (minRating !== '' && !Number.isNaN(Number(minRating))) {
        result = result.filter((i) => i.rating >= Number(minRating));
    }

    switch (sort) {
        case 'price_asc':
            result.sort((a, b) => a.price - b.price);
            break;
        case 'price_desc':
            result.sort((a, b) => b.price - a.price);
            break;
        case 'rating_desc':
            result.sort((a, b) => b.rating - a.rating);
            break;
        case 'name_asc':
            result.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
            break;
        case 'stock_desc':
            result.sort((a, b) => b.stock - a.stock);
            break;
        default:
            break;
    }

    const total = result.length;
    const safePageSize = Math.max(1, Number(pageSize) || 12);
    const safePage = Math.max(1, Number(page) || 1);
    const start = (safePage - 1) * safePageSize;
    const data = result.slice(start, start + safePageSize);

    return { data, total, page: safePage, pageSize: safePageSize };
}

export async function getPartById(id, signal) {
    await delay(100, signal);
    const item = ensureDb().find((i) => String(i.id) === String(id));
    if (!item) {
        throw new Error(`Запчасть с ID ${id} не найдена`);
    }
    return { ...item };
}

export async function getAllPartsForStats(signal) {
    await delay(120, signal);
    return ensureDb().map((item) => ({ ...item }));
}

export function getCatalogFiltersMeta() {
    const db = ensureDb();
    const brands = [...new Set(db.map((i) => i.brand))].sort((a, b) => a.localeCompare(b));
    const makes = [...new Set(CAR_MODELS.map((c) => c.make))].sort((a, b) => a.localeCompare(b));

    const modelsByMake = CAR_MODELS.reduce((acc, car) => {
        if (!acc[car.make]) acc[car.make] = [];
        acc[car.make].push(car.model);
        return acc;
    }, {});

    return {
        categories: PART_CATEGORIES,
        brands,
        makes,
        modelsByMake,
        carModels: CAR_MODELS,
    };
}

export async function createPartApi(payload) {
    await delay(140);
    const db = ensureDb();
    const nextId = db.length ? Math.max(...db.map((i) => Number(i.id))) + 1 : 1;
    const stock = Math.max(0, Number(payload.stock) || 0);
    const isUniversal = payload.fitmentType === 'universal';

    const newPart = {
        id: nextId,
        sku: payload.sku?.trim() || `USR-${Date.now().toString().slice(-5)}`,
        name: payload.name.trim(),
        category: payload.category || 'engine',
        fitmentType: isUniversal ? 'universal' : 'specific',
        carMake: isUniversal ? 'Universal' : (payload.carMake || 'Toyota'),
        carModel: isUniversal ? 'Все модели' : (payload.carModel || 'Camry XV70'),
        years: isUniversal ? 'Универсально' : (payload.years || '2018–2025'),
        brand: payload.brand?.trim() || 'OEM',
        partType: payload.partType === 'oem' ? 'oem' : 'aftermarket',
        price: Math.max(1, Number(payload.price) || 0),
        stock,
        status: stock > 0 ? 'available' : 'out_of_stock',
        rating: Number(payload.rating) || 4.7,
        warrantyMonths: Number(payload.warrantyMonths) || 12,
        specs: payload.specs?.trim() || 'Стандартная спецификация',
        description: payload.description?.trim() || 'Позиция добавлена вручную в каталог.',
    };

    partsDb = [newPart, ...db];
    persistDb();
    return newPart;
}

export async function updatePartApi(id, updates) {
    await delay(120);
    const db = ensureDb();
    const index = db.findIndex((i) => String(i.id) === String(id));
    if (index === -1) throw new Error('Деталь для обновления не найдена');

    const updated = { ...db[index], ...updates };
    if (updates.stock !== undefined) {
        updated.stock = Math.max(0, Number(updates.stock));
        updated.status = updated.stock > 0 ? 'available' : 'out_of_stock';
    }
    if (updates.price !== undefined) {
        updated.price = Math.max(1, Number(updates.price));
    }

    partsDb = db.map((item, idx) => (idx === index ? updated : item));
    persistDb();
    return { ...updated };
}

export async function deletePartApi(id) {
    await delay(120);
    const db = ensureDb();
    const exists = db.some((i) => String(i.id) === String(id));
    if (!exists) throw new Error('Деталь для удаления не найдена');

    partsDb = db.filter((i) => String(i.id) !== String(id));
    persistDb();
    return Number(id);
}

export function adjustPartStockSync(partId, delta) {
    const db = ensureDb();
    const index = db.findIndex((i) => String(i.id) === String(partId));
    if (index === -1) throw new Error('Запчасть не найдена на складе');

    const current = db[index];
    const nextStock = current.stock + delta;
    if (nextStock < 0) {
        throw new Error(`Недостаточно на складе: доступно ${current.stock} шт.`);
    }

    const updated = {
        ...current,
        stock: nextStock,
        status: nextStock > 0 ? 'available' : 'out_of_stock',
    };
    partsDb = db.map((item, idx) => (idx === index ? updated : item));
    persistDb();
    return updated;
}