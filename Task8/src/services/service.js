const STORAGE_KEY = 'workspace_items_v2';

const MOCK_ITEMS = [
  {
    id: 1,
    name: 'Ноутбук MacBook Pro 14"',
    category: 'electronics',
    status: 'available',
    price: 1999,
    brand: 'Apple',
    rating: 4.9,
    stock: 7,
    description: 'Рабочая станция с экраном Liquid Retina XDR, автономностью до 18 часов и тихим охлаждением для разработки и 3D-графики.',
  },
  {
    id: 2,
    name: 'Эргономичное кресло Aeron',
    category: 'furniture',
    status: 'available',
    price: 1450,
    brand: 'Herman Miller',
    rating: 4.9,
    stock: 3,
    description: 'Культовое офисное кресло с дышащей сеткой Pellicle и точной поддержкой поясницы для долгих сессий за компьютером.',
  },
  {
    id: 3,
    name: 'Монитор UltraFine 27" 4K',
    category: 'electronics',
    status: 'available',
    price: 549,
    brand: 'LG',
    rating: 4.7,
    stock: 12,
    description: 'IPS-матрица с 99% sRGB, подключением по одному кабелю USB-C и зарядкой ноутбука до 90 Вт.',
  },
  {
    id: 4,
    name: 'Стол с электроприводом E7',
    category: 'furniture',
    status: 'available',
    price: 480,
    brand: 'FlexiSpot',
    rating: 4.8,
    stock: 8,
    description: 'Устойчивый стол с плавной регулировкой высоты для работы сидя и стоя, память на 4 положения и кабель-менеджмент.',
  },
  {
    id: 5,
    name: 'Механическая клавиатура Q1 Pro',
    category: 'electronics',
    status: 'available',
    price: 199,
    brand: 'Keychron',
    rating: 4.8,
    stock: 15,
    description: 'Беспроводная механика в цельном алюминиевом корпусе с поддержкой Hot-Swap и переключением между macOS и Windows.',
  },
  {
    id: 6,
    name: 'Наушники WH-1000XM5',
    category: 'electronics',
    status: 'out_of_stock',
    price: 349,
    brand: 'Sony',
    rating: 4.6,
    stock: 0,
    description: 'Полноразмерные наушники с адаптивным шумоподавлением и 8 микрофонами для чётких созвонов в шумном офисе.',
  },
  {
    id: 7,
    name: 'Мышь MX Master 3S',
    category: 'electronics',
    status: 'available',
    price: 99,
    brand: 'Logitech',
    rating: 4.9,
    stock: 24,
    description: 'Тихие клики, электромагнитное колесо прокрутки MagSpeed и сенсор 8000 DPI, работающий даже на стекле.',
  },
  {
    id: 8,
    name: 'Тумба под стол Alex',
    category: 'furniture',
    status: 'available',
    price: 110,
    brand: 'IKEA',
    rating: 4.4,
    stock: 19,
    description: 'Лаконичная тумба с 5 выдвижными ящиками на стопорах — удобно хранить гаджеты, кабели и документы.',
  },
  {
    id: 9,
    name: 'Видеокарта Dual RTX 4070 Super',
    category: 'electronics',
    status: 'available',
    price: 629,
    brand: 'ASUS',
    rating: 4.9,
    stock: 4,
    description: 'Тихая и холодная видеокарта с 12 ГБ GDDR6X для рендеринга, нейросетей и современных игр в 1440p.',
  },
  {
    id: 10,
    name: 'Стеллаж Loft L-180',
    category: 'furniture',
    status: 'available',
    price: 260,
    brand: 'LoftDesign',
    rating: 4.3,
    stock: 6,
    description: 'Металлический каркас с матовым покрытием и полки из дуба — подходит для зонирования рабочего пространства.',
  },
  {
    id: 11,
    name: 'Лампа на монитор ScreenBar Halo',
    category: 'electronics',
    status: 'available',
    price: 169,
    brand: 'BenQ',
    rating: 4.8,
    stock: 11,
    description: 'Асимметричный свет без бликов на экране, фоновая подсветка стены и беспроводная шайба-регулятор на стол.',
  },
  {
    id: 12,
    name: 'Веб-камера Facecam Mk.2',
    category: 'electronics',
    status: 'available',
    price: 149,
    brand: 'Elgato',
    rating: 3.9,
    stock: 9,
    description: 'Сенсор Sony STARVIS с записью 1080p 60 fps, ручными настройками экспозиции и встроенной шторкой приватности.',
  },
  {
    id: 13,
    name: 'Микрофон MV7+ Podcast',
    category: 'electronics',
    status: 'out_of_stock',
    price: 279,
    brand: 'Shure',
    rating: 4.5,
    stock: 0,
    description: 'Динамический USB-C/XLR микрофон с встроенным шумоподавлением — отсекает гул вентиляторов и клики клавиатуры.',
  },
  {
    id: 14,
    name: 'Диван для переговорной Nordic',
    category: 'furniture',
    status: 'available',
    price: 1190,
    brand: 'BoConcept',
    rating: 4.6,
    stock: 2,
    description: 'Минималистичный трёхместный диван с износостойкой тканью для лаунж-зоны и неформальных встреч команды.',
  },
  {
    id: 15,
    name: 'Кресло-мешок Beads Sofa',
    category: 'furniture',
    status: 'out_of_stock',
    price: 185,
    brand: 'Muji',
    rating: 3.8,
    stock: 0,
    description: 'Мягкое бескаркасное кресло с микрогранулами, которое подстраивается под форму тела во время отдыха.',
  },
  {
    id: 16,
    name: 'Алюминиевая подставка Curve',
    category: 'furniture',
    status: 'available',
    price: 65,
    brand: 'Twelve South',
    rating: 3.9,
    stock: 14,
    description: 'Поднимает ноутбук на уровень глаз, разгружая шею, и освобождает место на столе под внешнюю клавиатуру.',
  },
  {
    id: 17,
    name: 'Монитор Odyssey OLED G8 32" 4K',
    category: 'electronics',
    status: 'available',
    price: 1199,
    brand: 'Samsung',
    rating: 4.9,
    stock: 5,
    description: 'Антибликовая QD-OLED матрица 240 Гц с глубоким чёрным цветом, точной цветопередачей и тонким металлическим корпусом.',
  },
  {
    id: 18,
    name: 'Эргономичное кресло Gesture',
    category: 'furniture',
    status: 'available',
    price: 1290,
    brand: 'Steelcase',
    rating: 4.9,
    stock: 4,
    description: 'Подлокотники с 360-градусной настройкой и адаптивная спинка, повторяющая изгиб позвоночника при любой посадке.',
  },
  {
    id: 19,
    name: 'Док-станция TS4 Thunderbolt 4',
    category: 'electronics',
    status: 'available',
    price: 399,
    brand: 'CalDigit',
    rating: 4.8,
    stock: 10,
    description: '18 портов в одном алюминиевом корпусе: 2.5G Ethernet, кардридер UHS-II, DisplayPort 1.4 и зарядка до 98 Вт.',
  },
  {
    id: 20,
    name: 'Полка под монитор Desk Shelf',
    category: 'furniture',
    status: 'available',
    price: 290,
    brand: 'Grovemade',
    rating: 4.7,
    stock: 6,
    description: 'Двухуровневая полка из американского ореха с пробковыми опорами для порядка на столе и скрытия кабелей.',
  },
  {
    id: 21,
    name: 'Мини-ПК Mac Studio M2 Max',
    category: 'electronics',
    status: 'available',
    price: 1999,
    brand: 'Apple',
    rating: 5.0,
    stock: 3,
    description: 'Компактная настольная станция с 32 ГБ объединённой памяти для сборки проектов, монтажа 4K и тяжёлого 3D.',
  },
  {
    id: 22,
    name: 'Настольная лампа Solarcycle Morph',
    category: 'electronics',
    status: 'out_of_stock',
    price: 649,
    brand: 'Dyson',
    rating: 4.6,
    stock: 0,
    description: 'Интеллектуальная лампа, автоматически подстраивающая цветовую температуру под естественное освещение в течение дня.',
  },
  {
    id: 23,
    name: 'Акустические панели Felt Grid (6 шт.)',
    category: 'furniture',
    status: 'available',
    price: 240,
    brand: 'BuzziSpace',
    rating: 4.5,
    stock: 11,
    description: 'Настенные панели из прессованного войлока убирают эхо в переговорной и улучшают качество голоса на созвонах.',
  },
  {
    id: 24,
    name: 'Студийные колонки A2+ Wireless',
    category: 'electronics',
    status: 'available',
    price: 269,
    brand: 'Audioengine',
    rating: 4.8,
    stock: 9,
    description: 'Компактная активная акустика со встроенным ЦАП по USB и Bluetooth aptX — чистый звук без загромождения стола.',
  },
  {
    id: 25,
    name: 'Перфорированная панель Skadis Set',
    category: 'furniture',
    status: 'available',
    price: 55,
    brand: 'IKEA',
    rating: 4.6,
    stock: 28,
    description: 'Настенный органайзер с комплектом крючков, полочек и контейнеров для наушников, кабелей и мелочей.',
  },
  {
    id: 26,
    name: 'Сенсорный трекпад Magic Trackpad',
    category: 'electronics',
    status: 'available',
    price: 129,
    brand: 'Apple',
    rating: 4.7,
    stock: 16,
    description: 'Стеклянная поверхность с поддержкой жестов Multi-Touch и Force Touch, держит заряд больше месяца.',
  },
  {
    id: 27,
    name: 'Клавиатура HHKB Professional Hybrid',
    category: 'electronics',
    status: 'out_of_stock',
    price: 319,
    brand: 'PFU',
    rating: 4.8,
    stock: 0,
    description: 'Легендарная 60% клавиатура на электростатических переключателях Topre с раскладкой под программистов.',
  },
  {
    id: 28,
    name: 'Стол с электроприводом Magnus Pro XL',
    category: 'furniture',
    status: 'available',
    price: 949,
    brand: 'Secretlab',
    rating: 4.9,
    stock: 5,
    description: 'Стальная столешница с магнитной экосистемой аксессуаров, встроенным кабель-каналом и питанием через ножку.',
  },
  {
    id: 29,
    name: 'Внешний SSD X10 Pro 2 ТБ',
    category: 'electronics',
    status: 'available',
    price: 189,
    brand: 'Crucial',
    rating: 4.8,
    stock: 21,
    description: 'Карманный накопитель со скоростью чтения до 2100 МБ/с и защитой IP55 для хранения ассетов, бэкапов и сцен.',
  },
  {
    id: 30,
    name: 'Кронштейн для монитора LX Desk Arm',
    category: 'furniture',
    status: 'available',
    price: 195,
    brand: 'Ergotron',
    rating: 4.9,
    stock: 12,
    description: 'Плавный газлифт для мониторов до 34 дюймов — освобождает стол и позволяет менять угол экрана одним пальцем.',
  },
];

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [...MOCK_ITEMS];
}

function saveItems(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

let itemsDb = loadItems();

const delay = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      return reject(new DOMException('Запрос отменён', 'AbortError'));
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Запрос отменён', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });

export async function getItems({ search = '', category = '', status = '', sort = '', page = 1 } = {}, signal) {
  await delay(150, signal);

  let result = [...itemsDb];

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }

  if (category) {
    result = result.filter((item) => item.category === category);
  }

  if (status) {
    result = result.filter((item) => item.status === status);
  }

  if (sort === 'asc') {
    result.sort((a, b) => a.price - b.price);
  } else if (sort === 'desc') {
    result.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    result.sort((a, b) => b.rating - a.rating);
  }

  const total = result.length;
  const perPage = 10;
  const start = (page - 1) * perPage;
  const data = result.slice(start, start + perPage);

  return { data, total };
}

export async function getItemById(id, signal) {
  await delay(100, signal);
  const item = itemsDb.find((i) => String(i.id) === String(id));
  if (!item) {
    throw new Error('Товар не найден');
  }
  return { ...item };
}

export async function getAllItemsForStats(signal) {
  await delay(150, signal);
  return [...itemsDb];
}

export async function createItemApi(payload) {
  await delay(150);
  const nextId = itemsDb.length > 0 ? Math.max(...itemsDb.map((i) => Number(i.id))) + 1 : 1;
  const stock = Number(payload.stock) || 0;
  const newItem = {
    id: nextId,
    name: payload.name.trim(),
    brand: payload.brand.trim() || 'Custom',
    category: payload.category || 'electronics',
    price: Number(payload.price) || 0,
    stock,
    status: stock > 0 ? 'available' : 'out_of_stock',
    rating: Number(payload.rating) || 4.5,
    description: payload.description?.trim() || 'Описание товара добавлено пользователем.',
  };
  itemsDb = [newItem, ...itemsDb];
  saveItems(itemsDb);
  return newItem;
}

export async function updateItemApi(id, updates) {
  await delay(150);
  const index = itemsDb.findIndex((i) => String(i.id) === String(id));
  if (index === -1) {
    throw new Error('Товар для обновления не найден');
  }
  const updated = {
    ...itemsDb[index],
    ...updates,
  };
  if (updates.stock !== undefined) {
    updated.stock = Number(updates.stock);
    updated.status = updated.stock > 0 ? 'available' : 'out_of_stock';
  }
  itemsDb = itemsDb.map((item, idx) => (idx === index ? updated : item));
  saveItems(itemsDb);
  return updated;
}

export async function deleteItemApi(id) {
  await delay(150);
  const exists = itemsDb.some((i) => String(i.id) === String(id));
  if (!exists) {
    throw new Error('Товар для удаления не найден');
  }
  itemsDb = itemsDb.filter((i) => String(i.id) !== String(id));
  saveItems(itemsDb);
  return Number(id);
}

export async function resetItemsApi() {
  await delay(100);
  itemsDb = [...MOCK_ITEMS];
  saveItems(itemsDb);
  return [...itemsDb];
}

export async function getProfileUserApi(signal) {
  const res = await fetch('https://jsonplaceholder.typicode.com/users/1', { signal });
  if (!res.ok) throw new Error('Ошибка загрузки данных профиля');
  return res.json();
}