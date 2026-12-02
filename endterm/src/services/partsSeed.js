/**
 * @typedef {Object} PartItem
 * @property {number} id
 * @property {string} sku - Артикул детали
 * @property {string} name - Название
 * @property {'fluids'|'brakes'|'engine'|'suspension'|'electrical'|'consumables'} category
 * @property {'universal'|'specific'} fitmentType - Универсальная или под конкретную модель
 * @property {string} carMake - Марка авто или 'Universal'
 * @property {string} carModel - Модель авто или 'Все модели'
 * @property {string} years - Годы выпуска или 'Универсально'
 * @property {string} brand - Производитель
 * @property {'oem'|'aftermarket'} partType - Оригинал или аналог
 * @property {number} price - Цена в USD
 * @property {number} stock - Остаток на складе
 * @property {'available'|'out_of_stock'} status
 * @property {number} rating - Рейтинг 1..5
 * @property {number} warrantyMonths - Гарантия в месяцах
 * @property {string} specs - Краткие технические характеристики
 * @property {string} description
 */

export const PART_CATEGORIES = [
    { id: 'fluids', label: 'Масла и жидкости' },
    { id: 'engine', label: 'Двигатель и ТО' },
    { id: 'brakes', label: 'Тормозная система' },
    { id: 'suspension', label: 'Подвеска и рулевое' },
    { id: 'electrical', label: 'Электрика и оптика' },
    { id: 'consumables', label: 'Расходники и химия' },
];

export const CAR_MODELS = [
    { make: 'Toyota', model: 'Camry XV70', code: 'TYC70', years: '2017–2024', tier: 1.0 },
    { make: 'Toyota', model: 'RAV4 XA50', code: 'TYR50', years: '2019–2025', tier: 1.05 },
    { make: 'Toyota', model: 'Land Cruiser 200', code: 'TYLC2', years: '2015–2021', tier: 1.35 },
    { make: 'Lexus', model: 'NX 300 AGZ15', code: 'LXNX3', years: '2017–2021', tier: 1.25 },
    { make: 'Lexus', model: 'RX 350 AL20', code: 'LXRX3', years: '2016–2022', tier: 1.3 },
    { make: 'Lexus', model: 'ES 250 XZ10', code: 'LXES2', years: '2018–2024', tier: 1.2 },
    { make: 'BMW', model: '3 Series G20', code: 'BM3G2', years: '2019–2025', tier: 1.3 },
    { make: 'BMW', model: '5 Series G30', code: 'BM5G3', years: '2017–2023', tier: 1.4 },
    { make: 'BMW', model: 'X5 G05', code: 'BMX5G', years: '2019–2025', tier: 1.55 },
    { make: 'Mercedes-Benz', model: 'E-Class W213', code: 'MBE21', years: '2016–2023', tier: 1.4 },
    { make: 'Mercedes-Benz', model: 'GLE W167', code: 'MBGLE', years: '2019–2025', tier: 1.55 },
    { make: 'Audi', model: 'A6 C8', code: 'AUA68', years: '2018–2024', tier: 1.38 },
    { make: 'Volkswagen', model: 'Tiguan Mk2', code: 'VWTG2', years: '2017–2024', tier: 1.1 },
    { make: 'Hyundai', model: 'Tucson NX4', code: 'HYTN4', years: '2021–2025', tier: 0.92 },
    { make: 'Hyundai', model: 'Elantra CN7', code: 'HYEL7', years: '2020–2025', tier: 0.85 },
    { make: 'Kia', model: 'K5 DL3', code: 'KIK53', years: '2020–2025', tier: 0.9 },
    { make: 'Subaru', model: 'Forester SK', code: 'SBFSK', years: '2018–2024', tier: 1.08 },
    { make: 'Li Auto', model: 'L6 / L7', code: 'LIL67', years: '2023–2026', tier: 1.28 },
];

const UNIVERSAL_RAW = [
    // Моторные масла
    ['Моторное масло 5W-30 Molygen New Generation 4л', 'fluids', 'Liqui Moly', 'aftermarket', 58, 18, 4.9, 'API SP / ILSAC GF-6A • 4л', 'Синтетическое масло с антифрикционным пакетом MFC для снижения износа и экономии топлива.'],
    ['Моторное масло 0W-20 ESP X2 4л', 'fluids', 'Mobil 1', 'aftermarket', 64, 14, 4.9, 'ACEA C5 / VW 508.00 • 4л', 'Маловязкая полностью синтетическая формула для современных турбированных и гибридных моторов.'],
    ['Моторное масло 5W-40 Helix Ultra 4л', 'fluids', 'Shell', 'aftermarket', 49, 24, 4.8, 'API SP / ACEA A3/B4 • 4л', 'Создано по технологии PurePlus из природного газа, отлично очищает двигатель от отложений.'],
    ['Моторное масло 5W-30 Edge C3 4л', 'fluids', 'Castrol', 'aftermarket', 54, 15, 4.7, 'ACEA C3 / BMW LL-04 • 4л', 'Усиленная масляная плёнка Fluid Titanium для высоконагруженных бензиновых и дизельных ДВС.'],
    ['Моторное масло 0W-30 8100 Eco-Clean 5л', 'fluids', 'Motul', 'aftermarket', 76, 9, 4.9, 'ACEA C2 / API SP • 5л', 'Премиальная синтетика с пониженной зольностью для систем с катализаторами и DPF.'],
    ['Моторное масло 5W-30 Zepro Touring 4л', 'fluids', 'Idemitsu', 'aftermarket', 52, 20, 4.8, 'API SP / ILSAC GF-6A • 4л', 'Японское энергосберегающее масло для атмосферных и турбомоторов азиатских брендов.'],
    ['Моторное масло 5W-30 Long Life 4л', 'fluids', 'Cworks', 'aftermarket', 44, 22, 4.7, 'API SP / ACEA C3 • 4л', 'Стабильная вязкость при зимнем запуске и высокой температуре под нагрузкой.'],
    ['Моторное масло 0W-20 SP GF-6A 4л', 'fluids', 'Toyota Genuine', 'oem', 62, 11, 4.9, 'OEM 08880-13205 • 4л', 'Оригинальное масло с высоким индексом вязкости для моторов Toyota и Lexus.'],
    ['Моторное масло 5W-40 Super Leichtlauf 5л', 'fluids', 'Liqui Moly', 'aftermarket', 66, 0, 4.7, 'API SN / MB 229.5 • 5л', 'Высокая термостабильность для динамичной езды по трассе и в городских пробках.'],
    ['Моторное масло 0W-40 FS 4л', 'fluids', 'Mobil 1', 'aftermarket', 68, 8, 4.9, 'ACEA A3/B4 / Porsche A40 • 4л', 'Универсальная защита для спортивных и премиальных европейских двигателей.'],

    // Антифризы и охлаждающие жидкости
    ['Антифриз G12+ Концентрат розовый 1.5л', 'fluids', 'Hepu', 'aftermarket', 16, 35, 4.8, 'G12+ / TL 774-F • 1.5л', 'Немецкий карбоксилатный концентрат без силикатов, защищает алюминиевые радиаторы от коррозии.'],
    ['Антифриз G12++ Carbox красный 5кг', 'fluids', 'Felix', 'aftermarket', 22, 28, 4.5, 'G12++ до -40°C • 5кг', 'Готовый антифриз с увеличенным ресурсом до 250 000 км и защитой от кавитации помпы.'],
    ['Антифриз Super Long Life Coolant розовый 5л', 'fluids', 'Toyota Genuine', 'oem', 56, 10, 4.9, 'SLLC до -35°C • 5л', 'Оригинальный готовый фосфатно-лобридный антифриз с ресурсом замены 160 000 км.'],
    ['Антифриз KFS 12+ готовый 5л', 'fluids', 'Liqui Moly', 'aftermarket', 39, 13, 4.8, 'G12+ / ASTM D3306 • 5л', 'Надёжная защита системы охлаждения от замерзания и перегрева в суровом климате.'],
    ['Антифриз HJC Protect FL22 зелёный 5л', 'fluids', 'Ravenol', 'aftermarket', 42, 0, 4.7, 'P-OAT до -40°C • 5л', 'Гибридная жидкость для систем охлаждения японских и корейских автомобилей.'],

    // Тормозные и трансмиссионные жидкости
    ['Тормозная жидкость DOT 4 LV 1л', 'fluids', 'Brembo', 'aftermarket', 19, 25, 4.9, 'DOT 4 Class 6 • 1л', 'Пониженная вязкость для мгновенного срабатывания систем ABS и ESP зимой.'],
    ['Тормозная жидкость RBF 660 Factory Line 0.5л', 'fluids', 'Motul', 'aftermarket', 27, 12, 5.0, 'DOT 4 / Точка кипения 328°C', 'Синтетическая высокотемпературная жидкость для активного вождения и тяжёлых кроссоверов.'],
    ['Тормозная жидкость ENV6 1л', 'fluids', 'Bosch', 'aftermarket', 17, 30, 4.8, 'DOT 4 / DOT 5.1 совместимая', 'Увеличенный интервал замены и высокая защита тормозных цилиндров от влаги.'],
    ['Трансмиссионное масло ATF WS 4л', 'fluids', 'Toyota Genuine', 'oem', 72, 9, 4.9, 'World Standard ATF • 4л', 'Оригинальная жидкость для автоматических трансмиссий Aisin.'],
    ['Трансмиссионное масло Lifeguard Fluid 8 1л', 'fluids', 'ZF', 'oem', 34, 16, 4.9, 'ZF 8HP • 1л', 'Фирменное масло для 8-ступенчатых АКПП BMW, Audi и Land Rover.'],
    ['Трансмиссионное масло ATF Multi LF 4л', 'fluids', 'ZIC', 'aftermarket', 41, 19, 4.7, 'Dexron VI / SP-IV • 4л', 'Синтетическая жидкость для плавного переключения современных многоступенчатых АКПП.'],

    // Универсальная электрика (АКБ и лампы)
    ['Аккумулятор EFB 70 Ач 650A обратная полярность', 'electrical', 'Solite', 'aftermarket', 145, 7, 4.8, '70Ah • 650A • D23L EFB', 'Усиленный аккумулятор для автомобилей с системой Start-Stop и частыми короткими поездками.'],
    ['Аккумулятор Silver Dynamic AGM 80 Ач 800A', 'electrical', 'Varta', 'aftermarket', 235, 5, 4.9, '80Ah • 800A • AGM', 'Максимальный пусковой ток в мороз и в 3 раза больший циклический ресурс.'],
    ['Аккумулятор S5A AGM 95 Ач 850A', 'electrical', 'Bosch', 'aftermarket', 265, 0, 4.9, '95Ah • 850A • AGM', 'Разработан для премиальных внедорожников и авто с большим числом энергопотребителей.'],
    ['Лампы светодиодные Ultinon Pro6000 H7 (2 шт.)', 'electrical', 'Philips', 'aftermarket', 115, 14, 4.8, 'H7 • 5800K • +230% света', 'Чёткая светотеневая граница без ослепления встречного потока и ресурс до 3000 часов.'],
    ['Лампы галогенные Night Breaker 200 H11 (2 шт.)', 'electrical', 'Osram', 'aftermarket', 42, 22, 4.7, 'H11 • +200% яркости', 'Дальний световой пучок до 150 метров при стандартной мощности 55 Вт.'],
    ['Пуско-зарядное устройство Boost Plus GB40', 'electrical', 'NOCO', 'aftermarket', 129, 8, 4.9, '1000A • 12V • Li-Ion', 'Компактный джамп-стартер с защитой от переполюсовки — заведёт севший авто за секунды.'],

    // Расходники и автохимия
    ['Комплект бескаркасных щёток Aerotwin 650/450 мм', 'consumables', 'Bosch', 'aftermarket', 36, 26, 4.8, '650 + 450 мм • Multi-Clip', 'Тихая работа без полос на скорости благодаря аэродинамическому спойлеру.'],
    ['Гибридные щётки стеклоочистителя Hybrid 600/450 мм', 'consumables', 'Denso', 'oem', 41, 17, 4.9, '600 + 450 мм • U-Hook', 'Заводское качество очистки и графитовое напыление резинки на круглый год.'],
    ['Присадка антифрикционная Cera Tec 300 мл', 'consumables', 'Liqui Moly', 'aftermarket', 34, 15, 4.8, 'На 5л масла • Микрокерамика', 'Снижает трение и шумность двигателя, эффект сохраняется до 50 000 км.'],
    ['Очиститель топливной системы Injector Cleaner 310 мл', 'consumables', 'Lavr', 'aftermarket', 12, 40, 4.6, 'На 40–60л бензина', 'Мягко удаляет нагар с форсунок и впускных клапанов, выравнивает холостой ход.'],
    ['Очиститель тормозов Brake Cleaner 500 мл', 'consumables', 'Wurth', 'aftermarket', 9, 55, 4.9, 'Аэрозоль 500 мл • Без ацетона', 'Мгновенно обезжиривает тормозные диски, суппорты и детали сцепления при ремонте.'],
    ['Незамерзающая жидкость -30°C без метанола 4л', 'consumables', 'Sonax', 'aftermarket', 14, 32, 4.8, 'До -30°C • Цитрус • 4л', 'Эффективно убирает дорожные реагенты и не сушит резинки стеклоочистителей.'],
    ['Кварцевое покрытие для кузова WetCoat 500 мл', 'consumables', 'Gyeon', 'aftermarket', 26, 12, 4.9, 'SiO2 гидрофоб • 500 мл', 'Наносится на мокрый кузов после мойки и даёт сильный водоотталкивающий эффект до 3 месяцев.'],
];

const SPECIFIC_TEMPLATES = [
    {
        code: 'BP-F',
        title: 'Колодки тормозные передние',
        category: 'brakes',
        brands: ['Brembo', 'ATE', 'Akebono', 'TRW', 'Sangsin'],
        basePrice: 74,
        warranty: 12,
        specs: 'Передняя ось • Комплект 4 шт. • С датчиком износа',
        desc: 'Стабильное торможение без скрипа и пыли в городском и трассовом режиме.',
    },
    {
        code: 'BP-R',
        title: 'Колодки тормозные задние',
        category: 'brakes',
        brands: ['ATE', 'TRW', 'Brembo', 'Sangsin', 'Textar'],
        basePrice: 56,
        warranty: 12,
        specs: 'Задняя ось • Комплект 4 шт. • Керамическая смесь',
        desc: 'Равномерный износ диска и плавная дозировка усилия на педали тормоза.',
    },
    {
        code: 'BD-F',
        title: 'Диск тормозной передний вентилируемый',
        category: 'brakes',
        brands: ['Zimmermann', 'Brembo', 'ATE', 'TRW'],
        basePrice: 112,
        warranty: 24,
        specs: 'Вентилируемый • Антикоррозийное покрытие Coat Z',
        desc: 'Высокоуглеродистый чугун устойчив к перегреву и короблению при экстренном торможении.',
    },
    {
        code: 'OF',
        title: 'Фильтр масляный двигателя',
        category: 'engine',
        brands: ['Mann-Filter', 'Mahle', 'Denso', 'Bosch'],
        basePrice: 15,
        warranty: 6,
        specs: 'Синтетический фильтроэлемент • С уплотнительным кольцом',
        desc: 'Тонкая очистка масла и надёжная работа обратного клапана при холодном пуске.',
    },
    {
        code: 'AF',
        title: 'Фильтр воздушный двигателя',
        category: 'engine',
        brands: ['Mann-Filter', 'Mahle', 'Bosch', 'Filtron'],
        basePrice: 22,
        warranty: 6,
        specs: 'Многослойная целлюлоза • Высокая пропускная способность',
        desc: 'Задерживает мелкую дорожную пыль и сохраняет паспортную тягу и расход топлива.',
    },
    {
        code: 'CF',
        title: 'Фильтр салона угольный антибактериальный',
        category: 'engine',
        brands: ['Mann-Filter', 'Mahle', 'Denso', 'Corteco'],
        basePrice: 24,
        warranty: 6,
        specs: 'Активированный уголь + полифенольный слой PM2.5',
        desc: 'Блокирует выхлопные газы, аллергены, пыльцу и неприятные запахи в салоне.',
    },
    {
        code: 'SP',
        title: 'Комплект свечей зажигания иридиевых (4 шт.)',
        category: 'engine',
        brands: ['NGK', 'Denso', 'Bosch'],
        basePrice: 68,
        warranty: 12,
        specs: 'Лазерный иридий • Ресурс до 100 000 км',
        desc: 'Уверенный запуск в мороз, ровная работа на холостых и полное сгорание смеси.',
    },
    {
        code: 'IC',
        title: 'Катушка зажигания индивидуальная',
        category: 'electrical',
        brands: ['Denso', 'Bosch', 'NGK', 'Valeo'],
        basePrice: 62,
        warranty: 18,
        specs: '12V • Встроенный коммутатор • Герметичный корпус',
        desc: 'Высоковольтная катушка для стабильной искры под высокой нагрузкой турбомотора.',
    },
    {
        code: 'SH-F',
        title: 'Амортизатор передний газомасляный',
        category: 'suspension',
        brands: ['KYB', 'Sachs', 'Bilstein', 'Monroe'],
        basePrice: 128,
        warranty: 24,
        specs: 'Двухтрубный газомасляный • Передняя ось',
        desc: 'Гасит раскачку кузова, сохраняет собранность на неровностях и чёткую управляемость.',
    },
    {
        code: 'SL',
        title: 'Стойка стабилизатора передняя усиленная',
        category: 'suspension',
        brands: ['Lemforder', 'CTR', 'TRW', 'MOOG'],
        basePrice: 29,
        warranty: 12,
        specs: 'Полимерный вкладыш • Усиленный пыльник',
        desc: 'Устраняет стуки в передней подвеске и уменьшает крены автомобиля в поворотах.',
    },
    {
        code: 'WH',
        title: 'Ступица колеса в сборе с подшипником',
        category: 'suspension',
        brands: ['SKF', 'FAG', 'NSK', 'Koyo'],
        basePrice: 118,
        warranty: 24,
        specs: 'С магнитным кольцом ABS • Двухрядный радиально-упорный',
        desc: 'Тихое вращение без люфта и герметичная защита смазки от воды и реагентов.',
    },
    {
        code: 'CA',
        title: 'Рычаг передней подвески нижний в сборе',
        category: 'suspension',
        brands: ['Lemforder', 'TRW', 'CTR', 'Febi'],
        basePrice: 145,
        warranty: 24,
        specs: 'С сайлентблоками и шаровой опорой • Кованый сплав',
        desc: 'Восстанавливает заводскую геометрию углов установки колёс и точность рулевого отклика.',
    },
];

// Детерминированный хеш (чтобы цены, остатки и рейтинги не прыгали при каждом перезапуске)
function seeded(n) {
    const x = Math.sin(n * 9301 + 49297) * 233280;
    return x - Math.floor(x);
}

export function buildInitialParts() {
    const parts = [];
    let id = 1;

    // 1. Универсальные товары (34 позиции)
    UNIVERSAL_RAW.forEach((row, idx) => {
        const [name, category, brand, partType, price, stock, rating, specs, description] = row;
        parts.push({
            id,
            sku: `UNI-${category.slice(0, 3).toUpperCase()}-${String(101 + idx)}`,
            name,
            category,
            fitmentType: 'universal',
            carMake: 'Universal',
            carModel: 'Все модели',
            years: 'Универсально',
            brand,
            partType,
            price,
            stock,
            status: stock > 0 ? 'available' : 'out_of_stock',
            rating,
            warrantyMonths: category === 'electrical' ? 24 : 12,
            specs,
            description,
        });
        id += 1;
    });

    // 2. Модельные запчасти (18 авто × 12 деталей = 216 позиций)
    CAR_MODELS.forEach((car, carIdx) => {
        SPECIFIC_TEMPLATES.forEach((tpl, tplIdx) => {
            const seedIdx = carIdx * 31 + tplIdx * 17 + 7;
            const r1 = seeded(seedIdx);
            const r2 = seeded(seedIdx + 101);
            const r3 = seeded(seedIdx + 211);

            const isOem = (carIdx + tplIdx) % 4 === 0;
            const brand = isOem
                ? `${car.make} Genuine`
                : tpl.brands[(carIdx + tplIdx) % tpl.brands.length];

            const priceMultiplier = car.tier * (isOem ? 1.28 : 0.92 + r1 * 0.24);
            const price = Math.max(12, Math.round(tpl.basePrice * priceMultiplier));

            // ~12% позиций временно нет в наличии — полезно для фильтра и дашборда
            const stock = r2 < 0.12 ? 0 : Math.floor(2 + r2 * 22);
            const rating = Number((4.1 + r3 * 0.9).toFixed(1));

            parts.push({
                id,
                sku: `${car.code}-${tpl.code}-${String(100 + ((carIdx * 13 + tplIdx * 7) % 899))}`,
                name: `${tpl.title} ${car.make} ${car.model}`,
                category: tpl.category,
                fitmentType: 'specific',
                carMake: car.make,
                carModel: car.model,
                years: car.years,
                brand,
                partType: isOem ? 'oem' : 'aftermarket',
                price,
                stock,
                status: stock > 0 ? 'available' : 'out_of_stock',
                rating,
                warrantyMonths: isOem ? Math.max(tpl.warranty, 24) : tpl.warranty,
                specs: `${tpl.specs} • ${car.make} ${car.model} (${car.years})`,
                description: `${tpl.desc} Совместимость: ${car.make} ${car.model} (${car.years}).`,
            });
            id += 1;
        });
    });

    return parts;
}