import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useFetch } from '../hooks/useFetch';
import { getParts } from '../services/partsService';
import { selectAllDashboardItems } from '../store/dashboardSlice';
import { selectVehicles, selectOrders } from '../store/garageSlice';

export default function About() {
  const isOnline = useOnlineStatus();
  const allParts = useSelector(selectAllDashboardItems);
  const vehicles = useSelector(selectVehicles);
  const orders = useSelector(selectOrders);

  // Живая демонстрация data-fetching хука useFetch (loading / error / data / refetch + AbortSignal)
  const {
    data: apiProbe,
    loading: probeLoading,
    error: probeError,
    refetch: runProbe,
  } = useFetch((signal) => getParts({ page: 1, pageSize: 1 }, signal), []);

  const swActive =
      typeof navigator !== 'undefined' && 'serviceWorker' in navigator && Boolean(navigator.serviceWorker.controller);

  return (
      <div className="page-stack">
        <section className="about-hero">
          <span className="hero-pill about-pill">PartGrid • React + Redux Toolkit + PWA</span>
          <h1 className="about-title">Архитектура платформы PartGrid</h1>
          <p className="about-lead">
            Веб-приложение для управления складом автозапчастей, личным гаражом и учётом установок ТО.
            Построено на модульном сервисном слое, глобальном состоянии Redux Toolkit, Firebase Auth + Firestore
            и полноценном офлайн-режиме PWA.
          </p>
        </section>

        {/* Живая телеметрия через useFetch */}
        <section className="card">
          <div className="profile-card-head">
            <div>
              <h3>Телеметрия приложения и проверка API (useFetch)</h3>
              <p className="section-sub">Состояние сети, Service Worker и ответ сервисного слоя в реальном времени</p>
            </div>
            <button type="button" className="btn-ghost btn-sm" onClick={runProbe} disabled={probeLoading}>
              {probeLoading ? 'Проверка...' : 'Проверить API'}
            </button>
          </div>

          <div className="telemetry-grid">
            <div className="telemetry-item">
              <span className="telemetry-label">Сеть (useOnlineStatus)</span>
              <strong className="telemetry-value">
                <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
                {isOnline ? 'Online' : 'Offline'}
              </strong>
            </div>

            <div className="telemetry-item">
              <span className="telemetry-label">API Каталога (useFetch)</span>
              <strong className="telemetry-value">
                {probeLoading
                    ? 'Запрос...'
                    : probeError
                        ? `Ошибка: ${probeError}`
                        : `OK • ${apiProbe?.total ?? allParts.length} записей`}
              </strong>
            </div>

            <div className="telemetry-item">
              <span className="telemetry-label">Service Worker (PWA)</span>
              <strong className="telemetry-value">
                {swActive ? 'Активен (кэширует shell)' : 'Dev / регистрация'}
              </strong>
            </div>

            <div className="telemetry-item">
              <span className="telemetry-label">Данные в Redux Store</span>
              <strong className="telemetry-value">
                {vehicles.length} авто • {orders.length} нарядов
              </strong>
            </div>
          </div>
        </section>

        {/* 3 связанных ресурса */}
        <section>
          <div className="section-head">
            <div>
              <h2>Три связанных API-ресурса</h2>
              <p className="section-sub">Изолированы в отдельных сервисных модулях в src/services/</p>
            </div>
          </div>

          <div className="feature-grid">
            <article className="arch-card">
              <div className="arch-header">
                <code>partsService.js</code>
                <span className="tag-pill">250+ записей</span>
              </div>
              <p>
                Первичная сущность: каталог из 34 универсальных (масла, антифризы, АКБ, химия) и 216 модельных
                деталей для 18 авто. Поддерживает поиск, 9 фильтров, 5 сортировок, pageSize и CRUD.
              </p>
              <div className="arch-tags">
                <span>getParts()</span>
                <span>getPartById()</span>
                <span>AbortSignal</span>
              </div>
            </article>

            <article className="arch-card">
              <div className="arch-header">
                <code>garageService.js</code>
                <span className="tag-pill">Full CRUD</span>
              </div>
              <p>
                Вторая сущность: управление автомобилями (марка, модель, год, пробег, госномер, статус и бюджет ТО)
                с валидацией, редактированием, удалением и сохранением между перезагрузками.
              </p>
              <div className="arch-tags">
                <span>createVehicleApi</span>
                <span>updateVehicleApi</span>
                <span>deleteVehicleApi</span>
              </div>
            </article>

            <article className="arch-card">
              <div className="arch-header">
                <code>ordersService.js</code>
                <span className="tag-pill">Бизнес-логика</span>
              </div>
              <p>
                Третья сущность: оформление заказ-наряда на установку или возврат детали. Проверяет совместимость
                с моделью авто и бюджет, автоматически списывает/возвращает остаток на складе.
              </p>
              <div className="arch-tags">
                <span>checkCompatibility</span>
                <span>installPartOnVehicle</span>
                <span>returnOrder</span>
              </div>
            </article>
          </div>
        </section>

        {/* Стек и кастомные хуки */}
        <section>
          <div className="section-head">
            <div>
              <h2>State Management и Custom Hooks</h2>
              <p className="section-sub">4 слайса Redux Toolkit, мемоизированные селекторы и 4 кастомных хука</p>
            </div>
          </div>

          <div className="stack-grid">
            <div className="stack-item">
              <h4>Redux Toolkit (4 слайса)</h4>
              <p>
                <code>itemsSlice</code>, <code>garageSlice</code>, <code>dashboardSlice</code>, <code>favoritesSlice</code> —
                автоматическая кросс-слайсовая синхронизация и защита от stale requests.
              </p>
            </div>
            <div className="stack-item">
              <h4>Custom Hooks</h4>
              <p>
                <code>useDebounce</code> (поиск), <code>useFetch</code> (async + AbortController),{' '}
                <code>useGarageWorkflow</code> (бизнес-логика гаража), <code>useOnlineStatus</code> (сеть).
              </p>
            </div>
            <div className="stack-item">
              <h4>Firebase Auth &amp; Firestore</h4>
              <p>
                Регистрация с проверкой сложности пароля, защищённые маршруты <code>/garage</code> и <code>/profile</code>,
                облачное избранное по <code>uid</code> с офлайн-кэшированием.
              </p>
            </div>
          </div>
        </section>

        <section className="about-cta">
          <div>
            <h3>Готово к демонстрации</h3>
            <p>Протестируйте подбор по марке авто, оформление заказ-наряда и офлайн-режим PWA.</p>
          </div>
          <div className="hero-actions">
            <Link to="/items" className="btn-hero-primary">В каталог</Link>
            <Link to="/garage" className="btn-outline-dark">Открыть гараж</Link>
          </div>
        </section>
      </div>
  );
}