# PartGrid — Auto Parts Inventory, Garage & Service Order Manager

Веб-приложение (PWA) для подбора автозапчастей, управления личным гаражом и учёта установок при техническом обслуживании автомобилей.

**Live Demo:** `<вставь-ссылку-на-Vercel>`

## Основные возможности

- **Каталог из 250+ позиций (`partsService.js`)**: 34 универсальных товара (моторные масла, антифризы, тормозные и трансмиссионные жидкости, АКБ, лампы, щётки, автохимия) и 216 модельных запчастей для 18 моделей авто (Toyota, Lexus, BMW, Mercedes-Benz, Audi, Volkswagen, Hyundai, Kia, Subaru, Li Auto).
- **Поиск, 9 фильтров, сортировка и пагинация**: поиск с debounce (350 мс), фильтрация по применимости (универсальные / под модель), категории, марке, модели, бренду, типу (OEM / Аналог), наличию, диапазону цен и рейтингу; сортировка по 5 критериям; настраиваемый `pageSize` (12 / 24 / 48). Все параметры синхронизированы с URL (`useSearchParams`).
- **Гараж автомобилей — Full CRUD (`garageService.js`)**: добавление, редактирование (пробег, бюджет, статус, заметки) и удаление автомобилей с валидацией и сохранением между перезагрузками.
- **Бизнес-операция — Установка и возврат деталей (`ordersService.js`)**: при оформлении заказ-наряда проверяется совместимость детали с моделью авто, остаток на складе и лимит бюджета авто; автоматически списывается `stock`, обновляется `spent`/пробег и создаётся запись в журнале с возможностью возврата на склад.
- **Авторизация и персонализация**: Firebase Authentication (Email/Password с проверкой сложности пароля ≥ 8 символов, цифра, спецсимвол + Google Sign-In), защищённые маршруты (`/garage`, `/profile`), хранение избранного в Cloud Firestore по `uid` (гости используют локальный кэш).
- **Аналитический дашборд**: 4 KPI-метрики, кликабельная разбивка по 6 категориям, соотношение универсальных/модельных/OEM, ценовые сегменты, SVG-индикатор доступности склада, список критических остатков и сводка гаража.
- **PWA и офлайн-режим**: Web App Manifest, Service Worker (Workbox) с кэшированием App Shell и API, отдельная страница `/offline`, индикатор сети `Online / Offline`.

## Архитектура проекта

```text
src/
├── components/       # RootLayout, Card (с SVG-иконками узлов), PwaStatus
├── hooks/            # useDebounce, useFetch, useGarageWorkflow, useOnlineStatus
├── pages/            # Home, ItemsList, ItemDetails, Garage, Dashboard, Profile, About, Login, Signup, Offline, NotFound
├── services/         # apiUtils, partsSeed, partsService, garageService, ordersService, userPreferencesService
├── store/            # Redux Toolkit: index, itemsSlice, garageSlice, dashboardSlice, favoritesSlice
├── AuthContext.jsx   # Реактивное состояние Firebase Auth
└── firebase.js       # Инициализация Firebase Auth и Cloud Firestore