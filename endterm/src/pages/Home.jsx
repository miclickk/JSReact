import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchDashboardStats,
  selectAllDashboardItems,
  selectDashboardMetrics,
  selectDashboardStatus,
} from '../store/dashboardSlice';
import { fetchVehicles, selectGarageSummary } from '../store/garageSlice';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { CAR_MODELS, PART_CATEGORIES } from '../services/partsSeed';
import { PartIcon } from '../components/Card';

export default function Home() {
  const dispatch = useDispatch();
  const isOnline = useOnlineStatus();

  const allItems = useSelector(selectAllDashboardItems);
  const metrics = useSelector(selectDashboardMetrics);
  const status = useSelector(selectDashboardStatus);
  const garageSummary = useSelector(selectGarageSummary);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchVehicles());
  }, [dispatch]);

  const featuredParts = useMemo(() => {
    return [...allItems]
        .filter((i) => i.status === 'available')
        .sort((a, b) => b.rating - a.rating || b.price - a.price)
        .slice(0, 6);
  }, [allItems]);

  const categoryCounts = useMemo(() => {
    return metrics.categoryBreakdown.reduce((acc, row) => {
      acc[row.id] = row.count;
      return acc;
    }, {});
  }, [metrics.categoryBreakdown]);

  return (
      <div className="page-stack">
        {/* Hero Banner */}
        <section className="hero-banner">
          <div>
          <span className="hero-pill">
            <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
            {isOnline ? 'PartGrid PWA • База синхронизирована' : 'Офлайн-режим • Данные из кэша'}
          </span>

            <h1 className="hero-title">
              Запчасти, гараж и контроль ТО в одной системе
            </h1>

            <p className="hero-subtitle">
              250+ оригинальных и аналоговых запчастей для {CAR_MODELS.length} моделей авто,
              универсальные масла и жидкости, проверка совместимости и списание со склада прямо на ваш автомобиль.
            </p>

            <div className="hero-actions">
              <Link to="/items" className="btn-hero-primary">
                Открыть каталог →
              </Link>
              <Link to="/garage" className="btn-hero-secondary">
                Мой гараж и ТО
              </Link>
              <Link to="/dashboard" className="btn-hero-secondary">
                Аналитика склада
              </Link>
            </div>
          </div>

          <div className="hero-stats-panel">
            <div className="hero-stat-item">
            <span className="hero-stat-value">
              {status === 'loading' && allItems.length === 0 ? '...' : allItems.length}
            </span>
              <span className="hero-stat-label">позиций на складе</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-value">{CAR_MODELS.length}</span>
              <span className="hero-stat-label">моделей авто в базе</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-value">{metrics.universalCount}</span>
              <span className="hero-stat-label">универсальных (масла, АКБ)</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-value">{garageSummary.totalVehicles}</span>
              <span className="hero-stat-label">авто в гараже</span>
            </div>
          </div>
        </section>

        {/* Два направления подбора */}
        <section>
          <div className="section-head">
            <div>
              <h2>Два формата подбора</h2>
              <p className="section-sub">Отдельно расходники для любого авто и модельные узлы по кузову</p>
            </div>
            <Link to="/items" className="section-link">Весь каталог →</Link>
          </div>

          <div className="category-showcase">
            <Link to="/items?fitmentType=universal" className="category-card">
              <div className="category-icon">
                <PartIcon category="fluids" size={24} />
              </div>
              <div className="category-meta">
                <h3>Универсальные позиции</h3>
                <p>
                  Моторные масла 0W-20 / 5W-30 / 5W-40, антифризы G12+ и SLLC, тормозные жидкости DOT 4,
                  аккумуляторы AGM/EFB, щётки и автохимия.
                </p>
                <span className="category-count">{metrics.universalCount} позиций →</span>
              </div>
            </Link>

            <Link to="/items?fitmentType=specific" className="category-card">
              <div className="category-icon">
                <PartIcon category="brakes" size={24} />
              </div>
              <div className="category-meta">
                <h3>Модельные автозапчасти</h3>
                <p>
                  Тормозные диски и колодки, фильтры, иридиевые свечи, катушки, амортизаторы, рычаги и ступицы
                  под Toyota, Lexus, BMW, Mercedes, Audi, VW, Hyundai, Kia, Subaru и Li Auto.
                </p>
                <span className="category-count">{metrics.specificCount} позиций →</span>
              </div>
            </Link>
          </div>
        </section>

        {/* 6 категорий */}
        <section>
          <div className="section-head">
            <div>
              <h2>Категории каталога</h2>
              <p className="section-sub">Быстрый переход с фильтрацией по узлам автомобиля</p>
            </div>
          </div>

          <div className="feature-grid">
            {PART_CATEGORIES.map((cat) => (
                <Link
                    key={cat.id}
                    to={`/items?category=${cat.id}`}
                    className="category-card"
                    style={{ alignItems: 'center', padding: '1.15rem 1.25rem' }}
                >
                  <div className="category-icon">
                    <PartIcon category={cat.id} size={22} />
                  </div>
                  <div className="category-meta">
                    <h3 style={{ marginBottom: '0.15rem', fontSize: '1.02rem' }}>{cat.label}</h3>
                    <span className="category-count">{categoryCounts[cat.id] || 0} товаров</span>
                  </div>
                </Link>
            ))}
          </div>
        </section>

        {/* Лучшие позиции */}
        <section>
          <div className="section-head">
            <div>
              <h2>Высокий рейтинг в наличии</h2>
              <p className="section-sub">Проверенные OEM и премиальные аналоги, готовые к установке</p>
            </div>
            <Link to="/items?sort=rating_desc&status=available" className="section-link">
              Смотреть все →
            </Link>
          </div>

          <div className="featured-grid">
            {featuredParts.map((item) => (
                <Link key={item.id} to={`/items/${item.id}`} className="featured-card">
                  <div className="featured-top">
                <span className={`fitment-badge ${item.fitmentType === 'universal' ? 'is-uni' : 'is-spec'}`}>
                  {item.fitmentType === 'universal' ? 'Универсальное' : `${item.carMake} ${item.carModel}`}
                </span>
                    <span className="rating-pill">★ {item.rating}</span>
                  </div>
                  <h3 className="featured-title">{item.name}</h3>
                  <p className="featured-brand">{item.brand} • {item.sku}</p>
                  <p className="featured-desc">{item.specs}</p>
                  <div className="featured-footer">
                    <span className="featured-price">${item.price.toLocaleString()}</span>
                    <span className="featured-more">Подробнее →</span>
                  </div>
                </Link>
            ))}
          </div>
        </section>
      </div>
  );
}