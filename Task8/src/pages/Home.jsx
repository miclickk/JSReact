import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  fetchDashboardStats,
  selectAllDashboardItems,
  selectDashboardMetrics,
} from '../store/dashboardSlice';
import { selectFavoriteIds } from '../store/favoritesSlice';

export default function Home() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const isOnline = useOnlineStatus();

  const allItems = useSelector(selectAllDashboardItems);
  const metrics = useSelector(selectDashboardMetrics);
  const favoriteIds = useSelector(selectFavoriteIds);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const featuredItems = useMemo(() => {
    return allItems
      .filter((item) => item.status === 'available')
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);
  }, [allItems]);

  return (
    <div className="page-stack">
      {/* Hero */}
      <section className="hero-banner">
        <div className="hero-content">
          <div className="hero-pill">
            <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
            {isOnline ? 'StartupHub • Online & PWA Ready' : 'StartupHub • Офлайн-режим (кэш активен)'}
          </div>

          <h1 className="hero-title">
            Комплектуйте идеальное рабочее пространство для команды
          </h1>
          <p className="hero-subtitle">
            Единый каталог техники и эргономичной мебели, аналитика бюджета в реальном времени
            и стабильная работа даже без подключения к интернету.
          </p>

          <div className="hero-actions">
            <Link to="/items" className="btn-hero-primary">
              Открыть каталог
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </Link>
            <Link to={user ? '/dashboard' : '/login'} className="btn-hero-secondary">
              {user ? 'Перейти к дашборду' : 'Войти в аккаунт'}
            </Link>
          </div>
        </div>

        <div className="hero-stats-panel">
          <div className="hero-stat-item">
            <span className="hero-stat-value">{metrics.totalItems || '—'}</span>
            <span className="hero-stat-label">позиций в каталоге</span>
          </div>
          <div className="hero-stat-item">
            <span className="hero-stat-value">${metrics.avgPrice}</span>
            <span className="hero-stat-label">средний чек</span>
          </div>
          <div className="hero-stat-item">
            <span className="hero-stat-value">{metrics.topRated}</span>
            <span className="hero-stat-label">с рейтингом 4.0+</span>
          </div>
          <div className="hero-stat-item">
            <span className="hero-stat-value">{favoriteIds.length}</span>
            <span className="hero-stat-label">в избранном</span>
          </div>
        </div>
      </section>

      {/* Быстрый вход по категориям */}
      <section>
        <div className="section-head">
          <div>
            <h2>Направления каталога</h2>
            <p className="section-sub">Переходите сразу в нужный сегмент с готовым URL-фильтром</p>
          </div>
          <Link to="/items" className="section-link">Смотреть всё →</Link>
        </div>

        <div className="category-showcase">
          <Link to="/items?category=electronics" className="category-card">
            <div className="category-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M8 21h8M12 17v4" />
              </svg>
            </div>
            <div className="category-meta">
              <h3>Электроника и периферия</h3>
              <p>Ноутбуки, 4K-мониторы, GPU, аудио и рабочая периферия для разработки и рендера.</p>
              <span className="category-count">{metrics.electronicsCount} позиций →</span>
            </div>
          </Link>

          <Link to="/items?category=furniture" className="category-card">
            <div className="category-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5" />
                <path d="M3 12h18v5H3zM6 17v3M18 17v3" />
              </svg>
            </div>
            <div className="category-meta">
              <h3>Эргономичная мебель</h3>
              <p>Кресла, столы с электроприводом, системы хранения и мебель для переговорных.</p>
              <span className="category-count">{metrics.furnitureCount} позиций →</span>
            </div>
          </Link>
        </div>
      </section>

      {featuredItems.length > 0 && (
        <section>
          <div className="section-head">
            <div>
              <h2>Выбор команды</h2>
              <p className="section-sub">Топовые позиции в наличии по рейтингу</p>
            </div>
            <Link to="/items?status=available&sort=desc" className="section-link">Все доступные →</Link>
          </div>

          <div className="featured-grid">
            {featuredItems.map((item) => (
              <Link to={`/items/${item.id}`} key={item.id} className="featured-card">
                <div className="featured-top">
                  <span className="tag-pill">
                    {item.category === 'electronics' ? 'Электроника' : 'Мебель'}
                  </span>
                  <span className="rating-pill">★ {item.rating}</span>
                </div>
                <h3 className="featured-title">{item.name}</h3>
                <p className="featured-brand">{item.brand} • В наличии: {item.stock} шт.</p>
                <p className="featured-desc">{item.description}</p>
                <div className="featured-footer">
                  <span className="featured-price">${item.price}</span>
                  <span className="featured-more">Подробнее →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="section-head">
          <div>
            <h2>Почему Modula</h2>
            <p className="section-sub">Ключевые возможности приложения</p>
          </div>
          <Link to="/about" className="section-link">Об архитектуре →</Link>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-badge">01</div>
            <h3>Умный поиск и CRUD</h3>
            <p>
              Мгновенная фильтрация, debounce-поиск с сохранением параметров в URL, пагинация
              и полное управление товарами прямо в интерфейсе.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-badge">02</div>
            <h3>Единый Redux-стор</h3>
            <p>
              Изменения в каталоге автоматически синхронизируются с дашбордом аналитики и списком
              избранного без дублирования данных и лишних запросов.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-badge">03</div>
            <h3>Готовность к офлайну</h3>
            <p>
              Устанавливается как PWA-приложение, кэширует интерфейс и публичные запросы через
              Service Worker и корректно обрабатывает потерю сети.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}