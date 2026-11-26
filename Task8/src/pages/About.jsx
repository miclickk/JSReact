import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  fetchDashboardStats,
  selectAllDashboardItems,
} from '../store/dashboardSlice';
import { selectFavoriteIds } from '../store/favoritesSlice';

export default function About() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const isOnline = useOnlineStatus();

  const allItems = useSelector(selectAllDashboardItems);
  const favoriteIds = useSelector(selectFavoriteIds);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true);

  return (
    <div className="page-stack">
      <section className="about-hero">
        <div className="hero-pill about-pill">React • Redux Toolkit • PWA • Firebase</div>
        <h1 className="about-title">О проекте Modula</h1>
        <p className="about-lead">
          Учебное веб-приложение полного цикла для управления каталогом офисного оборудования,
          аналитикой и персонализированными подборками. Спроектировано с акцентом на чистую
          архитектуру состояния, отзывчивый UX и офлайн-устойчивость.
        </p>
      </section>

      <section className="card">
        <div className="section-head" style={{ marginBottom: '1rem' }}>
          <h2 style={{ margin: 0 }}>Живой статус системы</h2>
          <span className="tag-pill">Runtime Telemetry</span>
        </div>

        <div className="telemetry-grid">
          <div className="telemetry-item">
            <span className="telemetry-label">Сетевое соединение</span>
            <strong className="telemetry-value">
              <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
              {isOnline ? 'Online' : 'Offline'}
            </strong>
          </div>

          <div className="telemetry-item">
            <span className="telemetry-label">Режим запуска</span>
            <strong className="telemetry-value">
              {isStandalone ? 'Standalone (PWA)' : 'Вкладка браузера'}
            </strong>
          </div>

          <div className="telemetry-item">
            <span className="telemetry-label">Авторизация</span>
            <strong className="telemetry-value">
              {user ? user.email : 'Гостевой режим'}
            </strong>
          </div>

          <div className="telemetry-item">
            <span className="telemetry-label">Redux Store</span>
            <strong className="telemetry-value">
              {allItems.length} товаров • {favoriteIds.length} в избр.
            </strong>
          </div>
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <h2>Архитектура Redux Toolkit</h2>
            <p className="section-sub">
              Глобальное состояние разделено на 3 независимых feature-слайса с асинхронными операциями и мемоизацией
            </p>
          </div>
        </div>

        <div className="feature-grid">
          <div className="arch-card">
            <div className="arch-header">
              <code>itemsSlice</code>
              <span className="tag-pill">CRUD + List</span>
            </div>
            <p>
              Управляет каталогом, страницей деталей и мутациями (создание, редактирование, удаление).
              Защищён от устаревших запросов через <code>AbortSignal</code> и проверку <code>requestId</code>.
            </p>
            <div className="arch-tags">
              <span>fetchItems</span>
              <span>fetchItemById</span>
              <span>create / update / delete</span>
            </div>
          </div>

          <div className="arch-card">
            <div className="arch-header">
              <code>dashboardSlice</code>
              <span className="tag-pill">Analytics</span>
            </div>
            <p>
              Хранит данные для аналитики и автоматически синхронизируется при мутациях в каталоге.
              Использует <code>condition</code> против повторных запросов и мемоизированные селекторы KPI.
            </p>
            <div className="arch-tags">
              <span>fetchDashboardStats</span>
              <span>createSelector</span>
              <span>condition guard</span>
            </div>
          </div>

          <div className="arch-card">
            <div className="arch-header">
              <code>favoritesSlice</code>
              <span className="tag-pill">Personalization</span>
            </div>
            <p>
              Отвечает за список избранных товаров с сохранением в <code>localStorage</code> и
              синхронизацию внешних данных профиля. Очищает удалённые позиции через <code>extraReducers</code>.
            </p>
            <div className="arch-tags">
              <span>fetchProfileUser</span>
              <span>toggleFavorite</span>
              <span>selectFavoriteItems</span>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <h2>Технологический стек</h2>
            <p className="section-sub">Инструменты, на которых собрано приложение</p>
          </div>
        </div>

        <div className="stack-grid">
          <div className="stack-item">
            <h4>React + Vite</h4>
            <p>Компонентная архитектура, кастомные хуки (<code>useDebounce</code>, <code>useOnlineStatus</code>) и быстрая сборка.</p>
          </div>
          <div className="stack-item">
            <h4>Redux Toolkit</h4>
            <p><code>configureStore</code>, <code>createAsyncThunk</code>, <code>extraReducers</code> и мемоизированные селекторы <code>createSelector</code>.</p>
          </div>
          <div className="stack-item">
            <h4>React Router</h4>
            <p>Защищённые маршруты, вложенный <code>RootLayout</code> с <code>Outlet</code> и синхронизация фильтров с URL-параметрами.</p>
          </div>
          <div className="stack-item">
            <h4>Firebase Auth</h4>
            <p>Вход по Email/Password и Google OAuth через изолированный <code>AuthContext</code>.</p>
          </div>
          <div className="stack-item">
            <h4>PWA & Workbox</h4>
            <p>Манифест <code>standalone</code>, precaching App Shell, <code>CacheFirst</code> для статики, <code>NetworkFirst</code> для API и офлайн-заглушка.</p>
          </div>
          <div className="stack-item">
            <h4>Чистое разделение слоёв</h4>
            <p>UI-страницы, API-сервисы (<code>services/</code>), хуки (<code>hooks/</code>) и стор (<code>store/</code>) изолированы друг от друга.</p>
          </div>
        </div>
      </section>
    </div>
  );
}